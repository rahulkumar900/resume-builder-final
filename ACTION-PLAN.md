# ResumeBabu SEO Action Plan

Generated from [FULL-AUDIT-REPORT.md](./FULL-AUDIT-REPORT.md) on **2026-12-29**.

## Priority 1 — Quick Wins (High Clarity, Low Effort)

1. **Add `public/llms.txt` (GEO / AI Search)**
   - **Effort:** Low (10 min) | **Impact:** Medium
   - Add a clean, factual `public/llms.txt` listing ResumeBabu's core pages (`/`, `/templates`, `/ai-resume-builder`, `/free-resume-builder`, `/resume-examples`, `/blog`, `/privacy`, `/terms`) and key capabilities (26 templates, ATS check, PDF/DOCX export, privacy-first workflow).

2. **Trim 4 long blog meta descriptions in `src/data/blog.ts` (On-Page)**
   - **Effort:** Low (10 min) | **Impact:** Low–Medium
   - Shorten to **140–158 chars**:
     - `/blog/how-to-write-resume-with-no-experience` (`177` → `<=158`)
     - `/blog/how-to-beat-applicant-tracking-systems-2026` (`170` → `<=158`)
     - `/blog/top-10-resume-mistakes-costing-interviews` (`168` → `<=158`)
     - `/blog/how-to-tailor-resume-to-job-description` (`167` → `<=158`)

3. **Remove deprecated `HowTo` JSON-LD block (Schema)**
   - **Effort:** Low (5 min) | **Impact:** Low
   - In `src/app/ai-resume-builder/page.tsx:90`, remove the retired `HowTo` structured data block (keep supported `SoftwareApplication` / `BreadcrumbList` / `FAQPage`).

## Priority 2 — Optional Polish

4. **Slightly enrich `/contact` (Info)**
   - Add expected response time and quick links to `/resume-advice-guide`, `/privacy`, and `/terms` if you want it above 250 words.

## Priority 3 — Post-Deploy Verification

5. **Run live production checks on `https://resumebabu.com`**
   - Check PageSpeed Insights (mobile & desktop) for LCP, INP, CLS.
   - Verify HTTP security headers (`HSTS`, `CSP`, `X-Content-Type-Options`, `Referrer-Policy`).
   - Monitor Google Search Console for indexing of the 58 canonical URLs and proper de-indexing of the 5 `308`-redirected doorway pages.
