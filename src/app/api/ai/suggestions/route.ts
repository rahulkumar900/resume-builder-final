/**
 * @file route.ts
 * @description Next.js Route Handler for generating section-specific AI suggestions
 * and rewriting already-written content using Google Gemini.
 *
 * SOLID Principles Alignment:
 * - Single Responsibility Principle (SRP): Orchestrates request validation, cache isolation,
 *   LLM generation, and output validation without embedding per-section prompt prose.
 * - Open/Closed Principle (OCP): Section prompt rules live in `prompt-registry.ts`.
 * - Dependency Inversion: Exposes a standardized HTTP contract consumed by client services.
 */

import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AiSuggestionRequest } from '@/lib/ai/types';
import { isValidJobRole } from '@/lib/ai/context-builder';
import { buildSectionPrompt } from '@/lib/ai/prompt-registry';
import { validateAndCleanSuggestions } from '@/lib/ai/output-validator';
import {
  fetchRoleSuggestionsFromDb,
  saveRoleSuggestionsToDb,
} from '@/lib/services/aiSuggestionDbService';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';

export const dynamic = 'force-dynamic';

/** Only cache/reuse DB entries for generic, fresh generation with no user-specific text. */
function isCacheableGenericRequest(body: AiSuggestionRequest): boolean {
  const mode = body.mode ?? (body.existingContent?.trim() ? 'rewrite' : 'generate');
  return (
    mode === 'generate' &&
    !body.forceFresh &&
    !body.userFocusPrompt?.trim() &&
    !body.existingContent?.trim() &&
    !body.siblingBullets?.length &&
    ['summary', 'experience', 'project', 'skills'].includes(body.section)
  );
}

export async function POST(req: Request) {
  try {
    const body: AiSuggestionRequest = await req.json();
    const {
      section,
      targetRole,
      seniorityLevel = 'mid',
      tone = 'metrics',
      existingContent,
      siblingBullets,
    } = body;

    // Hard gate: never generate without a real, non-placeholder job role
    if (!isValidJobRole(targetRole)) {
      return NextResponse.json(
        {
          error: 'Please enter your target job role before generating AI suggestions.',
          code: 'JOB_ROLE_REQUIRED',
        },
        { status: 400 }
      );
    }

    const canUseDbCache = isCacheableGenericRequest(body);

    // Step 1: Check Supabase DB cache for generic fresh generation only
    if (canUseDbCache) {
      try {
        const dbResult = await fetchRoleSuggestionsFromDb({
          role: targetRole,
          section: section as 'summary' | 'experience' | 'project' | 'skills',
          tone: tone === 'grammar' ? 'concise' : tone,
          seniority: seniorityLevel,
          limit: section === 'summary' ? 3 : 4,
        });

        const hasEnoughSuggestions =
          section === 'skills'
            ? dbResult.skillGroups && dbResult.skillGroups.length > 0
            : dbResult.suggestions && dbResult.suggestions.length >= 3;

        if (hasEnoughSuggestions) {
          const cleaned =
            section === 'skills'
              ? dbResult.suggestions
              : validateAndCleanSuggestions(dbResult.suggestions, {
                  section,
                  existingContent,
                  siblingBullets,
                });

          if (section === 'skills' || cleaned.length >= 2) {
            return NextResponse.json({
              success: true,
              suggestions: cleaned,
              skillGroups: dbResult.skillGroups,
              items: dbResult.items,
              provider: 'database',
            });
          }
        }
      } catch (dbErr) {
        console.warn('DB lookup failed, proceeding to Gemini generation:', dbErr);
      }
    }

    // Step 2: Generate with Gemini using the section-specific grounded prompt
    if (!genAI || !apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured on the server.', provider: 'fallback' },
        { status: 503 }
      );
    }

    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: body.mode === 'rewrite' ? 0.4 : 0.65,
        maxOutputTokens: 2048,
      },
    });

    const prompt = buildSectionPrompt(body);
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const cleanJson = responseText.replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, '$1').trim();
    const parsed = JSON.parse(cleanJson);

    const rawSuggestions: string[] =
      parsed.suggestions ||
      (parsed.skillGroups ? parsed.skillGroups.flatMap((g: { items: string[] }) => g.items) : []);
    const freshSkillGroups = parsed.skillGroups;

    const freshSuggestions =
      section === 'skills'
        ? rawSuggestions.map((s) => String(s).trim()).filter(Boolean)
        : validateAndCleanSuggestions(rawSuggestions, {
            section,
            existingContent,
            siblingBullets,
          });

    // Step 3: Save to global DB cache ONLY for generic fresh generation (never pollute with user rewrites)
    if (canUseDbCache && freshSuggestions.length > 0) {
      try {
        await saveRoleSuggestionsToDb({
          role: targetRole,
          section: section as 'summary' | 'experience' | 'project' | 'skills',
          suggestions: freshSuggestions,
          skillGroups: freshSkillGroups,
          tone: tone === 'grammar' ? 'concise' : tone,
          seniority: seniorityLevel,
          source: 'gemini',
        });
      } catch (saveErr) {
        console.warn('AI suggestion save failed:', saveErr);
      }
    }

    return NextResponse.json({
      success: true,
      suggestions: freshSuggestions,
      skillGroups: freshSkillGroups,
      provider: 'gemini',
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'AI generation error';
    console.warn('Gemini Suggestion API call failed, client will fall back to heuristics:', errMessage);
    return NextResponse.json(
      { error: errMessage, provider: 'fallback' },
      { status: 500 }
    );
  }
}
