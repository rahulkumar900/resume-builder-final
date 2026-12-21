'use client';

import React from 'react';
import {
  ResumeData,
  ResumeSectionId,
  CustomSectionItem,
} from '@/types/resume';
import { SECTION_TITLES, normalizeCustomSectionType } from '@/lib/templates';
import { ResumeHighlights } from '@/components/common/ResumeHighlights';
import { RichText } from '@/components/common/RichText';

export interface UniversalSectionRendererProps {
  secId: ResumeSectionId;
  data: ResumeData;
  renderHeader: (title: string, secId: ResumeSectionId) => React.ReactNode;
  itemSpacingClass?: string;
  isSidebar?: boolean;
  isMeter?: boolean;
  omitGhostSection?: boolean;
}

function getLevelPercent(level?: string): number {
  switch (level) {
    case 'Expert':
      return 95;
    case 'Advanced':
      return 82;
    case 'Intermediate':
      return 65;
    case 'Elementary':
      return 45;
    case 'Beginner':
      return 30;
    default:
      return 85;
  }
}

export const UniversalSectionRenderer: React.FC<UniversalSectionRendererProps> = ({
  secId,
  data,
  renderHeader,
  isSidebar = false,
  isMeter = false,
  omitGhostSection = false,
}) => {
  const ghostSec = (id: string) => (omitGhostSection ? undefined : id);
  const sectionTitle = SECTION_TITLES[secId] || secId;

  const renderExperienceLikeList = (
    items: Array<{
      id: string;
      role: string;
      companyOrOrg: string;
      location?: string;
      startDate: string;
      endDate?: string;
      current?: boolean;
      highlights?: string[];
    }>,
    ghostSection: string
  ) => {
    if (!items || items.length === 0) return null;
    return (
      <div key={ghostSection} data-ghost-section={ghostSec(ghostSection)}>
        {renderHeader(sectionTitle, secId)}
        <div>
          {items.map((item) => (
            <div key={item.id} data-ghost-item={item.id} className="rb-it break-inside-avoid">
              <div data-ghost-item-header="true">
                <div className={isSidebar ? 'font-bold' : 'rb-row'}>
                  <span>{item.role}</span>
                  {(item.startDate || item.endDate || item.current) && (
                    <span className="rb-dt">
                      {item.startDate} &ndash; {item.current ? 'Present' : item.endDate}
                    </span>
                  )}
                </div>
                {(item.companyOrOrg || item.location) && (
                  <div className="rb-sub">
                    {item.companyOrOrg && <span>{item.companyOrOrg}</span>}
                    {item.companyOrOrg && item.location ? ', ' : ''}
                    {item.location && <span>{item.location}</span>}
                  </div>
                )}
              </div>
              {item.highlights && item.highlights.length > 0 && (
                <ResumeHighlights highlights={item.highlights} className="mt-1" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  switch (secId) {
    case 'volunteer':
      return renderExperienceLikeList(
        (data.volunteer || []).map((v) => ({
          id: v.id,
          role: v.role,
          companyOrOrg: v.organization,
          location: v.location,
          startDate: v.startDate,
          endDate: v.endDate,
          current: v.current,
          highlights: v.highlights,
        })),
        'volunteer'
      );

    case 'internships':
      return renderExperienceLikeList(
        (data.internships || []).map((i) => ({
          id: i.id,
          role: i.role || (i as any).title || '',
          companyOrOrg: i.company || (i as any).organization || '',
          location: i.location,
          startDate: i.startDate,
          endDate: i.endDate,
          current: i.current,
          highlights:
            i.highlights && i.highlights.length > 0
              ? i.highlights
              : (i as any).description
              ? [(i as any).description]
              : [],
        })),
        'internships'
      );

    case 'freelance':
      return renderExperienceLikeList(
        (data.freelance || []).map((f) => ({
          id: f.id,
          role: f.role,
          companyOrOrg: f.client,
          location: f.location,
          startDate: f.startDate,
          endDate: f.endDate,
          current: f.current,
          highlights: f.highlights,
        })),
        'freelance'
      );

    case 'leadership':
      return renderExperienceLikeList(
        (data.leadership || []).map((l) => ({
          id: l.id,
          role: l.role,
          companyOrOrg: l.organization,
          location: l.location,
          startDate: l.startDate,
          endDate: l.endDate,
          current: l.current,
          highlights: l.highlights,
        })),
        'leadership'
      );

    case 'teaching':
      return renderExperienceLikeList(
        (data.teaching || []).map((t) => ({
          id: t.id,
          role: t.role,
          companyOrOrg: t.institution,
          location: t.location,
          startDate: t.startDate,
          endDate: t.endDate,
          current: t.current,
          highlights: t.highlights,
        })),
        'teaching'
      );

    case 'militaryService':
      return renderExperienceLikeList(
        (data.militaryService || []).map((m) => ({
          id: m.id,
          role: m.rank ? `${m.rank} - ${m.role}` : m.role,
          companyOrOrg: m.branch,
          location: m.location,
          startDate: m.startDate,
          endDate: m.endDate,
          current: m.current,
          highlights: m.highlights,
        })),
        'militaryService'
      );

    case 'extracurricular':
      return renderExperienceLikeList(
        (data.extracurricular || []).map((e) => ({
          id: e.id,
          role: e.role,
          companyOrOrg: e.organization,
          location: e.location,
          startDate: e.startDate,
          endDate: e.endDate,
          current: e.current,
          highlights: e.highlights,
        })),
        'extracurricular'
      );

    case 'research':
      return renderExperienceLikeList(
        (data.research || []).map((r) => ({
          id: r.id,
          role: r.title,
          companyOrOrg: r.institution,
          location: r.location,
          startDate: r.startDate,
          endDate: r.endDate,
          current: r.current,
          highlights: r.highlights,
        })),
        'research'
      );

    case 'publications': {
      const pubs = data.publications || [];
      if (pubs.length === 0) return null;
      return (
        <div key="publications" data-ghost-section={ghostSec('publications')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {pubs.map((p) => (
              <div key={p.id} data-ghost-item={p.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{p.title}</span>
                  {p.date && <span className="rb-dt">{p.date}</span>}
                </div>
                {(p.publisher || p.authors) && (
                  <div className="rb-sub">
                    {p.publisher && <span>{p.publisher}</span>}
                    {p.publisher && p.authors ? ' · ' : ''}
                    {p.authors && <span>{p.authors}</span>}
                  </div>
                )}
                {p.summary && <RichText content={p.summary} />}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'conferences': {
      const confs = data.conferences || [];
      if (confs.length === 0) return null;
      return (
        <div key="conferences" data-ghost-section={ghostSec('conferences')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {confs.map((c) => (
              <div key={c.id} data-ghost-item={c.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{c.name}</span>
                  {c.date && <span className="rb-dt">{c.date}</span>}
                </div>
                {c.topic && (
                  <div className="rb-sub">
                    <span>{c.topic}</span>
                    {c.location && <> · <span>{c.location}</span></>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'patents': {
      const patents = data.patents || [];
      if (patents.length === 0) return null;
      return (
        <div key="patents" data-ghost-section={ghostSec('patents')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {patents.map((p) => (
              <div key={p.id} data-ghost-item={p.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{p.title}</span>
                  {p.date && <span className="rb-dt">{p.date}</span>}
                </div>
                <div className="rb-sub">
                  {p.issuer && <span>{p.issuer}</span>}
                  {p.issuer && p.patentNumber ? ' · ' : ''}
                  {p.patentNumber && <>Patent #<span>{p.patentNumber}</span></>}
                </div>
                {p.summary && <RichText content={p.summary} />}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'achievements': {
      const achs = data.achievements || [];
      if (achs.length === 0) return null;
      return (
        <div key="achievements" data-ghost-section={ghostSec('achievements')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {achs.map((a) => (
              <div key={a.id} data-ghost-item={a.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{a.title}</span>
                  {a.date && <span className="rb-dt">{a.date}</span>}
                </div>
                {a.description && <RichText content={a.description} className="rb-sub" />}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'awards': {
      const awards = data.awards || [];
      if (awards.length === 0) return null;
      return (
        <div key="awards" data-ghost-section={ghostSec('awards')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {awards.map((a) => (
              <div key={a.id} data-ghost-item={a.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{a.title}</span>
                  {a.date && <span className="rb-dt">{a.date}</span>}
                </div>
                {a.issuer && <div className="rb-sub">{a.issuer}</div>}
                {a.summary && <RichText content={a.summary} />}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'courses': {
      const courses = data.courses || [];
      if (courses.length === 0) return null;
      return (
        <div key="courses" data-ghost-section={ghostSec('courses')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {courses.map((c) => (
              <div key={c.id} data-ghost-item={c.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{c.name}</span>
                  {c.completionDate && <span className="rb-dt">{c.completionDate}</span>}
                </div>
                {c.institution && <div className="rb-sub">{c.institution}</div>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'licenses': {
      const lics = data.licenses || [];
      if (lics.length === 0) return null;
      return (
        <div key="licenses" data-ghost-section={ghostSec('licenses')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {lics.map((l) => (
              <div key={l.id} data-ghost-item={l.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{l.name}</span>
                  {l.date && <span className="rb-dt">{l.date}</span>}
                </div>
                <div className="rb-sub">
                  {l.issuingAuthority && <span>{l.issuingAuthority}</span>}
                  {l.issuingAuthority && l.licenseNumber ? ' · ' : ''}
                  {l.licenseNumber && <>License #<span>{l.licenseNumber}</span></>}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'organizations': {
      const orgs = data.organizations || [];
      if (orgs.length === 0) return null;
      return (
        <div key="organizations" data-ghost-section={ghostSec('organizations')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {orgs.map((o) => (
              <div key={o.id} data-ghost-item={o.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{o.name}</span>
                  <span className="rb-dt">
                    {o.startDate} &ndash; {o.current ? 'Present' : o.endDate}
                  </span>
                </div>
                {o.role && <div className="rb-sub">{o.role}</div>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'interests': {
      const interests = data.interests || [];
      if (interests.length === 0) return null;
      return (
        <div key="interests" data-ghost-section={ghostSec('interests')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {interests.map((i) => (
              <span key={i.id} data-ghost-item={i.id} className="rb-tg">
                {i.name}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case 'testScores': {
      const tests = data.testScores || [];
      if (tests.length === 0) return null;
      return (
        <div key="testScores" data-ghost-section={ghostSec('testScores')}>
          {renderHeader(sectionTitle, secId)}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
            {tests.map((t) => (
              <div
                key={t.id}
                data-ghost-item={t.id}
                className="rb-row pb-1"
                style={{ borderBottom: '1px solid color-mix(in srgb, var(--ac) 20%, transparent)' }}
              >
                <span className="font-semibold">{t.testName}</span>
                <span style={{ color: 'var(--ac)' }}>
                  {t.score}
                  {t.maxScore ? ` / ${t.maxScore}` : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'professionalLinks':
    case 'socialLinks': {
      const links = (secId === 'professionalLinks' ? data.professionalLinks : data.socialLinks) || [];
      if (links.length === 0) return null;
      return (
        <div key={secId} data-ghost-section={ghostSec(secId)}>
          {renderHeader(sectionTitle, secId)}
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {links.map((l) => (
              <div key={l.id} data-ghost-item={l.id}>
                <span className="font-semibold">{l.label}: </span>
                <span className="underline" style={{ color: 'var(--ac)' }}>
                  {l.url.replace(/^https?:\/\//, '')}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'portfolio': {
      const port = data.portfolio || [];
      if (port.length === 0) return null;
      return (
        <div key="portfolio" data-ghost-section={ghostSec('portfolio')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {port.map((p) => (
              <div key={p.id} data-ghost-item={p.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{p.title}</span>
                  {p.url && (
                    <span className="rb-dt underline" style={{ color: 'var(--ac)' }}>
                      {p.url.replace(/^https?:\/\//, '')}
                    </span>
                  )}
                </div>
                {p.description && <RichText content={p.description} className="rb-sub" />}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'openSource': {
      const os = data.openSource || [];
      if (os.length === 0) return null;
      return (
        <div key="openSource" data-ghost-section={ghostSec('openSource')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {os.map((o) => (
              <div key={o.id} data-ghost-item={o.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{o.projectName}</span>
                  <span className="rb-dt">{o.role || 'Contributor'}</span>
                </div>
                {o.description && <RichText content={o.description} className="rb-sub" />}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'speaking': {
      const talks = data.speaking || [];
      if (talks.length === 0) return null;
      return (
        <div key="speaking" data-ghost-section={ghostSec('speaking')}>
          {renderHeader(sectionTitle, secId)}
          <div>
            {talks.map((s) => (
              <div key={s.id} data-ghost-item={s.id} className="rb-it break-inside-avoid">
                <div data-ghost-item-header="true" className="rb-row">
                  <span>{s.topic}</span>
                  {s.date && <span className="rb-dt">{s.date}</span>}
                </div>
                <div className="rb-sub">
                  <span>{s.eventName}</span>
                  {s.location && <> · <span>{s.location}</span></>}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'references': {
      const refs = data.references || [];
      if (refs.length === 0) return null;
      return (
        <div key="references" data-ghost-section={ghostSec('references')}>
          {renderHeader(sectionTitle, secId)}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {refs.map((r) => (
              <div
                key={r.id}
                data-ghost-item={r.id}
                className="break-inside-avoid pl-2.5"
                style={{ borderLeft: '2px solid var(--ac)' }}
              >
                <div data-ghost-item-header="true" className="font-bold">
                  {r.name}
                </div>
                <div className="rb-sub">
                  {r.position && <span>{r.position}</span>}
                  {r.position && r.company ? ', ' : ''}
                  {r.company && <span>{r.company}</span>}
                </div>
                {(r.email || r.phone) && (
                  <div className="rb-dt mt-0.5" style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
                    {r.email && <span>{r.email}</span>}
                    {r.email && r.phone ? ' · ' : ''}
                    {r.phone && <span>{r.phone}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'customSections': {
      const customSections = data.customSections || [];
      if (customSections.length === 0) return null;
      return (
        <>
          {customSections.map((sec) => {
            const normType = normalizeCustomSectionType(sec.type);

            return (
              <div key={sec.id} data-ghost-section={ghostSec('customSections')}>
                {renderHeader(sec.title || 'Additional Information', secId)}

                {/* 1. Statement / Text Block Type */}
                {normType === 'statement' && (
                  <div data-ghost-item={`${sec.id}-content`} className="whitespace-pre-line">
                    <RichText content={sec.content || sec.items?.[0]?.description || ''} />
                  </div>
                )}

                {/* 2. Tags / List Type */}
                {normType === 'tags' && (
                  <div>
                    {(sec.items || []).map((item, idx) => {
                      const tags =
                        item.items && item.items.length > 0
                          ? item.items
                          : item.description
                          ? item.description.split(',').map((s) => s.trim()).filter(Boolean)
                          : [];

                      return (
                        <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-it">
                          {item.title && <div className="font-semibold mb-1">{item.title}</div>}
                          <div>
                            {tags.map((tag, tIdx) => (
                              <span key={tIdx} className="rb-tg">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 3. Contacts / Reference Type */}
                {normType === 'contacts' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(sec.items || []).map((item, idx) => (
                      <div
                        key={item.id || idx}
                        data-ghost-item={item.id || `${sec.id}-${idx}`}
                        className="rb-card p-2.5 rounded-lg min-w-0 break-words"
                        style={{
                          border: '1px solid color-mix(in srgb, var(--ac) 20%, transparent)',
                          background: 'color-mix(in srgb, var(--ac) 4%, transparent)',
                        }}
                      >
                        <div className="font-bold">{item.title}</div>
                        {item.subtitle && <div className="rb-sub">{item.subtitle}</div>}
                        {item.description && <RichText content={item.description} className="rb-sub" />}
                        {(item.email || item.phone) && (
                          <div className="rb-dt mt-1" style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
                            {item.email && <span>{item.email}</span>}
                            {item.email && item.phone ? ' · ' : ''}
                            {item.phone && <span>{item.phone}</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. Awards / Credential Type */}
                {normType === 'awards' && (
                  <div>
                    {(sec.items || []).map((item, idx) => (
                      <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-it break-inside-avoid">
                        <div className="rb-row">
                          <span>{item.title}</span>
                          {item.date && <span className="rb-dt">{item.date}</span>}
                        </div>
                        {(item.subtitle || item.issuer || item.score) && (
                          <div className="rb-sub">
                            {(item.subtitle || item.issuer) && <span>{item.subtitle || item.issuer}</span>}
                            {(item.subtitle || item.issuer) && item.score ? ' · ' : ''}
                            {item.score && <span>{item.score}</span>}
                          </div>
                        )}
                        {item.description && (
                          /<(?:ul|ol|li)\b/i.test(item.description) ? (
                            <RichText content={item.description} />
                          ) : (
                            <ResumeHighlights
                              highlights={item.description
                                .split(/\r?\n+/)
                                .map((l) => l.trim())
                                .filter(Boolean)
                                .map((l) => (/^[•\-*]\s+/.test(l) ? l : `- ${l}`))}
                              className="mt-1"
                            />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 5. Showcase / Project Type */}
                {normType === 'showcase' && (
                  <div>
                    {(sec.items || []).map((item, idx) => (
                      <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-it break-inside-avoid">
                        <div className="rb-row">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{item.title}</span>
                            {item.link && (
                              <a
                                href={item.link.startsWith('http') ? item.link : `https://${item.link}`}
                                target="_blank"
                                rel="noreferrer"
                                className="underline"
                                style={{ color: 'var(--ac)', fontWeight: 500 }}
                              >
                                ↗
                              </a>
                            )}
                          </span>
                          {item.date && <span className="rb-dt">{item.date}</span>}
                        </div>
                        {item.subtitle && <div className="rb-sub">{item.subtitle}</div>}
                        {item.description && (
                          /<(?:ul|ol|li)\b/i.test(item.description) ? (
                            <RichText content={item.description} />
                          ) : (
                            <ResumeHighlights
                              highlights={item.description
                                .split(/\r?\n+/)
                                .map((l) => l.trim())
                                .filter(Boolean)
                                .map((l) => (/^[•\-*]\s+/.test(l) ? l : `- ${l}`))}
                              className="mt-1"
                            />
                          )
                        )}
                        {item.highlights && item.highlights.length > 0 && (
                          <ResumeHighlights
                            highlights={item.highlights.map((h) =>
                              /<[a-z][\s\S]*>/i.test(h) || /^[•\-*]\s+/.test(h.trim()) ? h : `- ${h}`
                            )}
                            className="mt-1"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 6. Academic / Extended Education Type */}
                {normType === 'academic' && (
                  <div>
                    {(sec.items || []).map((item, idx) => (
                      <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-it break-inside-avoid">
                        <div className="rb-row">
                          <span>{item.title}</span>
                          {item.date && <span className="rb-dt">{item.date}</span>}
                        </div>
                        {(item.subtitle || item.location || item.score) && (
                          <div className="rb-sub">
                            {item.subtitle && <span>{item.subtitle}</span>}
                            {item.subtitle && item.location ? ' · ' : ''}
                            {item.location && <span>{item.location}</span>}
                            {(item.subtitle || item.location) && item.score ? ' · ' : ''}
                            {item.score && <>GPA / Honors: <span>{item.score}</span></>}
                          </div>
                        )}
                        {item.description && (
                          /<(?:ul|ol|li)\b/i.test(item.description) ? (
                            <RichText content={item.description} />
                          ) : (
                            <ResumeHighlights
                              highlights={item.description
                                .split(/\r?\n+/)
                                .map((l) => l.trim())
                                .filter(Boolean)
                                .map((l) => (/^[•\-*]\s+/.test(l) ? l : `- ${l}`))}
                              className="mt-1"
                            />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 7. Publication / Research Type */}
                {normType === 'publication' && (
                  <div>
                    {(sec.items || []).map((item, idx) => (
                      <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-it break-inside-avoid">
                        <div className="rb-row">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{item.title}</span>
                            {item.link && (
                              <a
                                href={item.link.startsWith('http') ? item.link : `https://${item.link}`}
                                target="_blank"
                                rel="noreferrer"
                                className="underline"
                                style={{ color: 'var(--ac)', fontWeight: 500 }}
                              >
                                ↗
                              </a>
                            )}
                          </span>
                          {item.date && <span className="rb-dt">{item.date}</span>}
                        </div>
                        {item.subtitle && <div className="rb-sub">{item.subtitle}</div>}
                        {item.description && (
                          /<(?:ul|ol|li)\b/i.test(item.description) ? (
                            <RichText content={item.description} />
                          ) : (
                            <ResumeHighlights
                              highlights={item.description
                                .split(/\r?\n+/)
                                .map((l) => l.trim())
                                .filter(Boolean)
                                .map((l) => (/^[•\-*]\s+/.test(l) ? l : `- ${l}`))}
                              className="mt-1"
                            />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 8. Levels / Ranked Skills Type */}
                {normType === 'levels' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(sec.items || []).map((item, idx) => {
                      const lvl = item.level || item.subtitle || 'Intermediate';
                      const score =
                        lvl === 'Expert' ? 5 : lvl === 'Advanced' ? 4 : lvl === 'Intermediate' ? 3 : lvl === 'Elementary' ? 2 : 1;
                      if (isMeter) {
                        return (
                          <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-mt">
                            <span>{item.title}</span>
                            <i style={{ '--l': `${getLevelPercent(lvl)}%` } as React.CSSProperties} />
                          </div>
                        );
                      }
                      return (
                        <div
                          key={item.id || idx}
                          data-ghost-item={item.id || `${sec.id}-${idx}`}
                          className="rb-card flex items-center justify-between px-2.5 py-1.5 rounded-lg"
                          style={{
                            border: '1px solid color-mix(in srgb, var(--ac) 20%, transparent)',
                            background: 'color-mix(in srgb, var(--ac) 5%, transparent)',
                          }}
                        >
                          <span className="font-semibold">{item.title}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="rb-dt">{lvl}</span>
                            <div className="rb-dots flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <div
                                  key={s}
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{
                                    background:
                                      s <= score ? 'var(--ac)' : 'color-mix(in srgb, var(--ac) 20%, transparent)',
                                  }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 9. Metrics / Key Impact Stats Type */}
                {normType === 'metrics' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {(sec.items || []).map((item, idx) => (
                      <div
                        key={item.id || idx}
                        data-ghost-item={item.id || `${sec.id}-${idx}`}
                        className="rb-card p-2.5 rounded-xl text-center sm:text-left min-w-0 break-words"
                        style={{
                          border: '1px solid color-mix(in srgb, var(--ac) 22%, transparent)',
                          background: 'color-mix(in srgb, var(--ac) 5%, transparent)',
                        }}
                      >
                        <div className="rb-stat-val" style={{ font: '700 1.35em var(--hf)', color: 'var(--ac)' }}>{item.title}</div>
                        {item.subtitle && <div className="font-bold">{item.subtitle}</div>}
                        {item.description && <RichText content={item.description} className="rb-sub" />}
                      </div>
                    ))}
                  </div>
                )}

                {/* 10. Timeline / Experience Type (Default) */}
                {normType === 'timeline' && (
                  <div>
                    {(sec.items || []).map((item, idx) => (
                      <div key={item.id || idx} data-ghost-item={item.id || `${sec.id}-${idx}`} className="rb-it break-inside-avoid">
                        <div data-ghost-item-header="true">
                          <div className="rb-row">
                            <span>{item.title}</span>
                            {item.date && <span className="rb-dt">{item.date}</span>}
                          </div>
                          {item.subtitle && <div className="rb-sub">{item.subtitle}</div>}
                        </div>
                        {item.description && (
                          /<(?:ul|ol|li)\b/i.test(item.description) ? (
                            <RichText content={item.description} />
                          ) : (
                            <ResumeHighlights
                              highlights={item.description
                                .split(/\r?\n+/)
                                .map((l) => l.trim())
                                .filter(Boolean)
                                .map((l) => (/^[•\-*]\s+/.test(l) ? l : `- ${l}`))}
                              className="mt-1"
                            />
                          )
                        )}
                        {item.highlights && item.highlights.length > 0 && (
                          <ResumeHighlights
                            highlights={item.highlights.map((h) =>
                              /<[a-z][\s\S]*>/i.test(h) || /^[•\-*]\s+/.test(h.trim()) ? h : `- ${h}`
                            )}
                            className="mt-1"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </>
      );
    }

    default:
      return null;
  }
};
