import { ResumeData } from '@/types/resume';

export const CANVAS_PLACEHOLDER_STRINGS = new Set([
  'Your Full Name',
  'Target Job Title',
  'email@example.com',
  '+1 (555) 000-0000',
  'yourwebsite.com',
  'linkedin.com/in/yourname',
  'github.com/yourname',
  'Write a brief 2-3 sentence summary of your experience and strengths.',
  'Role Title',
  'Company Name',
  'City, Country',
  'Jan 2024',
  'Present',
  'Delivered measurable impact by leading key initiatives and collaborating across teams.',
  'Delivered measurable impact by...',
  'Bachelor of Science in Computer Science',
  'University Name',
  'City',
  '2024',
  '3.8 / 4.0',
  'Relevant coursework, honors, or GPA highlights.',
  'New Project Title',
  'New Project',
  'github.com/username/project',
  'Tech 1',
  'Tech 2',
  'Built and shipped an end-to-end feature improving user workflows.',
  'Built feature using...',
  'Core Skills',
  'Skill 1',
  'Skill 2',
  'Skill 3',
  'New Skill',
  'Tag 1',
  'Tag 2',
  'Tag 3',
  'New Tag',
  'Certification Name',
  'Issuing Organization',
  '2025',
  'Intern Role',
  'Internship Company',
  'May 2024',
  'Aug 2024',
  'Supported engineering/product delivery and documented outcomes.',
  'Language (e.g. English)',
  'Fluent / Native',
  'Award Title',
  'Achievement Title',
  'Course Name',
  'Publication Title',
  'Publisher / Journal',
  'Research Title',
  'Volunteer Role',
  'Organization Name',
  'Reference Name',
  'Position / Title',
  'Client Name',
  'Institution Name',
  'Military Branch',
  'Rank',
  'Conference Name',
  'Talk / Session Topic',
  'Patent Title',
  'Patent Number',
  'Open Source Project',
  'github.com/org/repo',
  'Speaking Topic',
  'Event Name',
  'License Name',
  'Issuing Authority',
  'License Number',
  'Interest / Hobby',
  'Test Name',
  'Score',
  'Link Label',
  'https://example.com',
  'Portfolio Item',
  'Add summary or achievement details here.',
  'Custom Section',
  'Role / Milestone',
  'Featured Project',
  'Lead Builder',
  'https://github.com/username/project',
  'Certification / Award Title',
  'Recognized for excellence and measurable contribution.',
  'Research Paper / Article Title',
  'Journal or Conference',
  'https://doi.org/10.0000/example',
  'Brief abstract or summary of findings.',
  'Core Competencies',
  'Expert',
  'Revenue / Efficiency Impact',
  '+35%',
  'Context behind this key metric.',
  'Role at Company',
  'reference@company.com',
  '+1 (555) 010-9999',
  'I hereby declare that the information provided above is true and accurate.',
  'Your Name',
]);

export function isPlaceholderText(text: string): boolean {
  const norm = (text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[•\-*]\s*/, '');
  if (!norm) return false;
  if (CANVAS_PLACEHOLDER_STRINGS.has(norm)) return true;
  if (/^(Skill|Tag|Tech)\s+\d+$/i.test(norm)) return true;

  // Match prefixed placeholders (e.g. "GPA: 3.8 / 4.0", "CGPA: 8.6 / 10", "Percentage: 88%", "Patent #Patent Number", "License #License Number")
  const prefixMatch = norm.match(/^(?:(?:GPA(?:\s*\/\s*Honors)?|CGPA|SGPA|CPI|Percentage|Percent|Grade|Score|Marks|Honors):\s*|Patent\s*#|License\s*#)(.+)$/i);
  if (prefixMatch && CANVAS_PLACEHOLDER_STRINGS.has(prefixMatch[1].trim())) return true;

  // Match combined date ranges or strong-separator pairs first (keeps "City, Country" intact)
  const strongParts = norm.split(/\s*(?:•|\||–|—|·|\bat\b|\s-\s)\s*/i).filter(Boolean);
  if (strongParts.length >= 2 && strongParts.every((part) => CANVAS_PLACEHOLDER_STRINGS.has(part.trim()))) {
    return true;
  }

  // Match comma-separated placeholder pairs (e.g. "Role Title, Company Name")
  const commaParts = norm.split(/,\s+/).filter(Boolean);
  if (commaParts.length >= 2 && commaParts.every((part) => CANVAS_PLACEHOLDER_STRINGS.has(part.trim()))) {
    return true;
  }

  return false;
}

const hasVisibleContent = (val: string | undefined): boolean => {
  if (!val) return false;
  const plain = val
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 0;
};

const orPh = (val: string | undefined, fallback: string): string =>
  hasVisibleContent(val) ? val! : fallback;

const orOptPh = (val: string | undefined, fallback: string): string | undefined =>
  val !== undefined ? (hasVisibleContent(val) ? val : fallback) : undefined;

const fillHighlights = (list: string[] | undefined, fallback: string): string[] =>
  list && list.length > 0 ? list.map((h) => (hasVisibleContent(h) ? h : fallback)) : [fallback];

/**
 * Fills empty fields in ALL active sections with helpful placeholder text for Canvas Mode preview.
 * Never mutates the source ResumeData; intended only for interactive canvas display (never print).
 */
export function applyCanvasPlaceholders(resume: ResumeData): ResumeData {
  const hidden = new Set(resume.hiddenSections || []);
  const activeSections = new Set<string>([
    ...(resume.sectionOrder?.singleColumn || []),
    ...(resume.sectionOrder?.mainColumn || []),
    ...(resume.sectionOrder?.sidebarColumn || []),
  ]);
  const shouldSeed = (secId: string, arr?: unknown[]): boolean =>
    !hidden.has(secId as any) && activeSections.has(secId) && (!arr || arr.length === 0);
  const p = resume.personalInfo || ({} as ResumeData['personalInfo']);

  const filledPersonal = {
    ...p,
    fullName: orPh(p.fullName, 'Your Full Name'),
    jobTitle: orPh(p.jobTitle, 'Target Job Title'),
    email: orPh(p.email, 'email@example.com'),
    phone: orPh(p.phone, '+1 (555) 000-0000'),
    location: orPh(p.location, 'City, Country'),
    website: orPh(p.website, 'yourwebsite.com'),
    linkedin: orPh(p.linkedin, 'linkedin.com/in/yourname'),
    github: orPh(p.github, 'github.com/yourname'),
    summary: hidden.has('summary')
      ? p.summary || ''
      : hasVisibleContent(p.summary)
      ? p.summary!
      : 'Write a brief 2-3 sentence summary of your experience and strengths.',
  };

  const filledExperience =
    hidden.has('experience')
      ? resume.experience
      : (resume.experience || []).length > 0
      ? resume.experience.map((item) => ({
          ...item,
          role: orPh(item.role, 'Role Title'),
          company: orPh(item.company, 'Company Name'),
          location: orPh(item.location, 'City, Country'),
          startDate: orPh(item.startDate, 'Jan 2024'),
          endDate: item.current ? 'Present' : orPh(item.endDate, 'Present'),
          highlights: fillHighlights(
            item.highlights,
            'Delivered measurable impact by leading key initiatives and collaborating across teams.'
          ),
        }))
      : [
          {
            id: 'placeholder-exp-0',
            role: 'Role Title',
            company: 'Company Name',
            location: 'City, Country',
            startDate: 'Jan 2024',
            endDate: 'Present',
            current: true,
            highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
          },
        ];

  const filledEducation =
    hidden.has('education')
      ? resume.education
      : (resume.education || []).length > 0
      ? resume.education.map((item) => ({
          ...item,
          degree: orPh(item.degree, 'Bachelor of Science in Computer Science'),
          school: orPh(item.school, 'University Name'),
          location: orPh(item.location, 'City'),
          graduationDate: orPh(item.graduationDate, '2024'),
          gpa: orPh(item.gpa, '3.8 / 4.0'),
          highlights: fillHighlights(item.highlights, 'Relevant coursework, honors, or GPA highlights.'),
        }))
      : [
          {
            id: 'placeholder-edu-0',
            degree: 'Bachelor of Science in Computer Science',
            school: 'University Name',
            location: 'City',
            graduationDate: '2024',
            gpa: '3.8 / 4.0',
            highlights: ['Relevant coursework, honors, or GPA highlights.'],
          },
        ];

  const filledSkills =
    hidden.has('skills')
      ? resume.skills
      : (resume.skills || []).length > 0
      ? resume.skills.map((cat) => ({
          ...cat,
          category: orPh(cat.category, 'Core Skills'),
          items:
            cat.items && cat.items.length > 0
              ? cat.items.map((s, idx) => (s.trim() ? s : `Skill ${idx + 1}`))
              : ['Skill 1', 'Skill 2', 'Skill 3'],
        }))
      : [
          {
            id: 'placeholder-skill-0',
            category: 'Core Skills',
            items: ['Skill 1', 'Skill 2', 'Skill 3'],
            enabled: true,
          },
        ];

  const filledProjects =
    hidden.has('projects')
      ? resume.projects
      : (resume.projects || []).length > 0
      ? resume.projects.map((proj) => ({
          ...proj,
          title: orPh(proj.title, 'New Project Title'),
          link: orPh(proj.link, 'github.com/username/project'),
          technologies:
            proj.technologies && proj.technologies.length > 0
              ? proj.technologies.map((t) => (t.trim() ? t : 'Tech 1'))
              : ['Tech 1', 'Tech 2'],
          highlights: fillHighlights(
            proj.highlights,
            'Built and shipped an end-to-end feature improving user workflows.'
          ),
        }))
      : [
          {
            id: 'placeholder-proj-0',
            title: 'New Project Title',
            link: 'github.com/username/project',
            technologies: ['Tech 1', 'Tech 2'],
            highlights: ['Built and shipped an end-to-end feature improving user workflows.'],
          },
        ];

  const filledCertifications =
    hidden.has('certifications')
      ? resume.certifications
      : (resume.certifications || []).length > 0
      ? resume.certifications.map((c) => ({
          ...c,
          name: orPh(c.name, 'Certification Name'),
          issuer: orPh(c.issuer, 'Issuing Organization'),
          date: orPh(c.date, '2025'),
          url: orOptPh(c.url, 'https://example.com'),
        }))
      : [
          {
            id: 'placeholder-cert-0',
            name: 'Certification Name',
            issuer: 'Issuing Organization',
            date: '2025',
          },
        ];

  const filledLanguages =
    hidden.has('languages')
      ? resume.languages
      : (resume.languages || []).length > 0
      ? resume.languages.map((l) => ({
          ...l,
          language: orPh(l.language, 'Language (e.g. English)'),
          proficiency: orPh(l.proficiency, 'Fluent / Native'),
        }))
      : [
          {
            id: 'placeholder-lang-0',
            language: 'Language (e.g. English)',
            proficiency: 'Fluent / Native',
          },
        ];

  const filledInternships =
    hidden.has('internships')
      ? resume.internships
      : (resume.internships || []).length > 0
      ? resume.internships!.map((item) => ({
          ...item,
          role: orPh(item.role, 'Intern Role'),
          company: orPh(item.company, 'Internship Company'),
          location: orPh(item.location, 'City'),
          startDate: orPh(item.startDate, 'May 2024'),
          endDate: orPh(item.endDate, 'Aug 2024'),
          highlights: fillHighlights(
            item.highlights,
            'Supported engineering/product delivery and documented outcomes.'
          ),
        }))
      : activeSections.has('internships')
      ? [
          {
            id: 'placeholder-intern-0',
            role: 'Intern Role',
            company: 'Internship Company',
            location: 'City',
            startDate: 'May 2024',
            endDate: 'Aug 2024',
            current: false,
            highlights: ['Supported engineering/product delivery and documented outcomes.'],
          },
        ]
      : resume.internships;

  const filledCustomSections = (resume.customSections || []).map((cs) => ({
    ...cs,
    title: orPh(cs.title, 'Custom Section'),
    content:
      cs.type === 'custom_statement' && !cs.content?.trim()
        ? 'Add summary or achievement details here.'
        : cs.content,
    items: (cs.items || []).map((item) => ({
      ...item,
      title: orPh(item.title, 'Role Title'),
      subtitle: orOptPh(item.subtitle, 'Organization Name'),
      location: orOptPh(item.location, 'City, Country'),
      date: orOptPh(item.date, '2025'),
      issuer: orOptPh(item.issuer, 'Issuing Organization'),
      score: orOptPh(item.score, '3.8 / 4.0'),
      level: orOptPh(item.level, 'Fluent / Native'),
      link: orOptPh(item.link, 'github.com/username/project'),
      email: orOptPh(item.email, 'email@example.com'),
      phone: orOptPh(item.phone, '+1 (555) 000-0000'),
      description: orOptPh(item.description, 'Add summary or achievement details here.'),
      highlights: item.highlights
        ? fillHighlights(item.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.')
        : item.highlights,
      items: item.items
        ? item.items.map((t, idx) => (t.trim() ? t : `Skill ${idx + 1}`))
        : item.items,
    })),
  }));

  return {
    ...resume,
    personalInfo: filledPersonal,
    experience: filledExperience,
    education: filledEducation,
    skills: filledSkills,
    projects: filledProjects,
    certifications: filledCertifications,
    languages: filledLanguages,
    ...(filledInternships ? { internships: filledInternships } : {}),
    ...(resume.customSections ? { customSections: filledCustomSections } : {}),
    ...((resume.achievements && resume.achievements.length > 0) || shouldSeed('achievements', resume.achievements)
      ? {
          achievements:
            resume.achievements && resume.achievements.length > 0
              ? resume.achievements.map((a) => ({
                  ...a,
                  title: orPh(a.title, 'Achievement Title'),
                  date: orOptPh(a.date, '2025'),
                  description: orPh(a.description, 'Add summary or achievement details here.'),
                }))
              : [
                  {
                    id: 'placeholder-achievement-0',
                    title: 'Achievement Title',
                    date: '2025',
                    description: 'Add summary or achievement details here.',
                  },
                ],
        }
      : {}),
    ...((resume.awards && resume.awards.length > 0) || shouldSeed('awards', resume.awards)
      ? {
          awards:
            resume.awards && resume.awards.length > 0
              ? resume.awards.map((a) => ({
                  ...a,
                  title: orPh(a.title, 'Award Title'),
                  issuer: orPh(a.issuer, 'Issuing Organization'),
                  date: orPh(a.date, '2025'),
                  summary: orOptPh(a.summary, 'Add summary or achievement details here.'),
                }))
              : [
                  {
                    id: 'placeholder-award-0',
                    title: 'Award Title',
                    issuer: 'Issuing Organization',
                    date: '2025',
                    summary: 'Add summary or achievement details here.',
                  },
                ],
        }
      : {}),
    ...((resume.volunteer && resume.volunteer.length > 0) || shouldSeed('volunteer', resume.volunteer)
      ? {
          volunteer:
            resume.volunteer && resume.volunteer.length > 0
              ? resume.volunteer.map((v) => ({
                  ...v,
                  role: orPh(v.role, 'Volunteer Role'),
                  organization: orPh(v.organization, 'Organization Name'),
                  location: orOptPh(v.location, 'City, Country'),
                  startDate: orPh(v.startDate, 'Jan 2024'),
                  endDate: v.current ? 'Present' : orPh(v.endDate, 'Present'),
                  highlights: fillHighlights(v.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-volunteer-0',
                    role: 'Volunteer Role',
                    organization: 'Organization Name',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...((resume.publications && resume.publications.length > 0) || shouldSeed('publications', resume.publications)
      ? {
          publications:
            resume.publications && resume.publications.length > 0
              ? resume.publications.map((pub) => ({
                  ...pub,
                  title: orPh(pub.title, 'Publication Title'),
                  publisher: orPh(pub.publisher, 'Publisher / Journal'),
                  date: orPh(pub.date, '2025'),
                  url: orOptPh(pub.url, 'https://example.com'),
                  authors: orOptPh(pub.authors, 'Your Name'),
                  summary: orOptPh(pub.summary, 'Add summary or achievement details here.'),
                }))
              : [
                  {
                    id: 'placeholder-publication-0',
                    title: 'Publication Title',
                    publisher: 'Publisher / Journal',
                    date: '2025',
                    url: 'https://example.com',
                    authors: 'Your Name',
                    summary: 'Add summary or achievement details here.',
                  },
                ],
        }
      : {}),
    ...((resume.research && resume.research.length > 0) || shouldSeed('research', resume.research)
      ? {
          research:
            resume.research && resume.research.length > 0
              ? resume.research.map((r) => ({
                  ...r,
                  title: orPh(r.title, 'Research Title'),
                  institution: orPh(r.institution, 'Institution Name'),
                  location: orOptPh(r.location, 'City, Country'),
                  startDate: orPh(r.startDate, 'Jan 2024'),
                  endDate: r.current ? 'Present' : orPh(r.endDate, 'Present'),
                  highlights: fillHighlights(r.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-research-0',
                    title: 'Research Title',
                    institution: 'Institution Name',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...((resume.courses && resume.courses.length > 0) || shouldSeed('courses', resume.courses)
      ? {
          courses:
            resume.courses && resume.courses.length > 0
              ? resume.courses.map((c) => ({
                  ...c,
                  name: orPh(c.name, 'Course Name'),
                  institution: orPh(c.institution, 'Institution Name'),
                  completionDate: orPh(c.completionDate, '2025'),
                  url: orOptPh(c.url, 'https://example.com'),
                }))
              : [
                  {
                    id: 'placeholder-course-0',
                    name: 'Course Name',
                    institution: 'Institution Name',
                    completionDate: '2025',
                    url: 'https://example.com',
                  },
                ],
        }
      : {}),
    ...((resume.organizations && resume.organizations.length > 0) || shouldSeed('organizations', resume.organizations)
      ? {
          organizations:
            resume.organizations && resume.organizations.length > 0
              ? resume.organizations.map((o) => ({
                  ...o,
                  name: orPh(o.name, 'Organization Name'),
                  role: orPh(o.role, 'Role Title'),
                  startDate: orPh(o.startDate, 'Jan 2024'),
                  endDate: o.current ? 'Present' : orOptPh(o.endDate, 'Present'),
                }))
              : [
                  {
                    id: 'placeholder-organization-0',
                    name: 'Organization Name',
                    role: 'Role Title',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                  },
                ],
        }
      : {}),
    ...((resume.conferences && resume.conferences.length > 0) || shouldSeed('conferences', resume.conferences)
      ? {
          conferences:
            resume.conferences && resume.conferences.length > 0
              ? resume.conferences.map((c) => ({
                  ...c,
                  name: orPh(c.name, 'Conference Name'),
                  topic: orOptPh(c.topic, 'Talk / Session Topic'),
                  location: orOptPh(c.location, 'City, Country'),
                  date: orPh(c.date, '2025'),
                }))
              : [
                  {
                    id: 'placeholder-conference-0',
                    name: 'Conference Name',
                    topic: 'Talk / Session Topic',
                    location: 'City, Country',
                    date: '2025',
                  },
                ],
        }
      : {}),
    ...((resume.patents && resume.patents.length > 0) || shouldSeed('patents', resume.patents)
      ? {
          patents:
            resume.patents && resume.patents.length > 0
              ? resume.patents.map((pt) => ({
                  ...pt,
                  title: orPh(pt.title, 'Patent Title'),
                  patentNumber: orPh(pt.patentNumber, 'Patent Number'),
                  issuer: orPh(pt.issuer, 'Issuing Organization'),
                  date: orPh(pt.date, '2025'),
                  summary: orOptPh(pt.summary, 'Add summary or achievement details here.'),
                }))
              : [
                  {
                    id: 'placeholder-patent-0',
                    title: 'Patent Title',
                    patentNumber: 'Patent Number',
                    issuer: 'Issuing Organization',
                    date: '2025',
                    summary: 'Add summary or achievement details here.',
                  },
                ],
        }
      : {}),
    ...((resume.licenses && resume.licenses.length > 0) || shouldSeed('licenses', resume.licenses)
      ? {
          licenses:
            resume.licenses && resume.licenses.length > 0
              ? resume.licenses.map((l) => ({
                  ...l,
                  name: orPh(l.name, 'License Name'),
                  issuingAuthority: orPh(l.issuingAuthority, 'Issuing Authority'),
                  licenseNumber: orOptPh(l.licenseNumber, 'License Number'),
                  date: orPh(l.date, '2025'),
                }))
              : [
                  {
                    id: 'placeholder-license-0',
                    name: 'License Name',
                    issuingAuthority: 'Issuing Authority',
                    licenseNumber: 'License Number',
                    date: '2025',
                  },
                ],
        }
      : {}),
    ...((resume.interests && resume.interests.length > 0) || shouldSeed('interests', resume.interests)
      ? {
          interests:
            resume.interests && resume.interests.length > 0
              ? resume.interests.map((i) => ({
                  ...i,
                  name: orPh(i.name, 'Interest / Hobby'),
                }))
              : [
                  {
                    id: 'placeholder-interest-0',
                    name: 'Interest / Hobby',
                  },
                ],
        }
      : {}),
    ...((resume.testScores && resume.testScores.length > 0) || shouldSeed('testScores', resume.testScores)
      ? {
          testScores:
            resume.testScores && resume.testScores.length > 0
              ? resume.testScores.map((t) => ({
                  ...t,
                  testName: orPh(t.testName, 'Test Name'),
                  score: orPh(t.score, 'Score'),
                  date: orOptPh(t.date, '2025'),
                }))
              : [
                  {
                    id: 'placeholder-testscore-0',
                    testName: 'Test Name',
                    score: 'Score',
                    date: '2025',
                  },
                ],
        }
      : {}),
    ...((resume.references && resume.references.length > 0) || shouldSeed('references', resume.references)
      ? {
          references:
            resume.references && resume.references.length > 0
              ? resume.references.map((r) => ({
                  ...r,
                  name: orPh(r.name, 'Reference Name'),
                  position: orPh(r.position, 'Position / Title'),
                  company: orPh(r.company, 'Company Name'),
                  email: orOptPh(r.email, 'email@example.com'),
                  phone: orOptPh(r.phone, '+1 (555) 000-0000'),
                }))
              : [
                  {
                    id: 'placeholder-reference-0',
                    name: 'Reference Name',
                    position: 'Position / Title',
                    company: 'Company Name',
                    email: 'email@example.com',
                    phone: '+1 (555) 000-0000',
                  },
                ],
        }
      : {}),
    ...((resume.professionalLinks && resume.professionalLinks.length > 0) || shouldSeed('professionalLinks', resume.professionalLinks)
      ? {
          professionalLinks:
            resume.professionalLinks && resume.professionalLinks.length > 0
              ? resume.professionalLinks.map((l) => ({
                  ...l,
                  label: orPh(l.label, 'Link Label'),
                  url: orPh(l.url, 'https://example.com'),
                }))
              : [
                  {
                    id: 'placeholder-prolink-0',
                    label: 'Link Label',
                    url: 'https://example.com',
                  },
                ],
        }
      : {}),
    ...((resume.socialLinks && resume.socialLinks.length > 0) || shouldSeed('socialLinks', resume.socialLinks)
      ? {
          socialLinks:
            resume.socialLinks && resume.socialLinks.length > 0
              ? resume.socialLinks.map((l) => ({
                  ...l,
                  label: orPh(l.label, 'Link Label'),
                  url: orPh(l.url, 'https://example.com'),
                }))
              : [
                  {
                    id: 'placeholder-sociallink-0',
                    label: 'Link Label',
                    url: 'https://example.com',
                  },
                ],
        }
      : {}),
    ...((resume.portfolio && resume.portfolio.length > 0) || shouldSeed('portfolio', resume.portfolio)
      ? {
          portfolio:
            resume.portfolio && resume.portfolio.length > 0
              ? resume.portfolio.map((pf) => ({
                  ...pf,
                  title: orPh(pf.title, 'Portfolio Item'),
                  url: orPh(pf.url, 'https://example.com'),
                  description: orOptPh(pf.description, 'Add summary or achievement details here.'),
                }))
              : [
                  {
                    id: 'placeholder-portfolio-0',
                    title: 'Portfolio Item',
                    url: 'https://example.com',
                    description: 'Add summary or achievement details here.',
                  },
                ],
        }
      : {}),
    ...((resume.openSource && resume.openSource.length > 0) || shouldSeed('openSource', resume.openSource)
      ? {
          openSource:
            resume.openSource && resume.openSource.length > 0
              ? resume.openSource.map((os) => ({
                  ...os,
                  projectName: orPh(os.projectName, 'Open Source Project'),
                  repoUrl: orPh(os.repoUrl, 'github.com/org/repo'),
                  role: orOptPh(os.role, 'Role Title'),
                  description: orOptPh(os.description, 'Add summary or achievement details here.'),
                }))
              : [
                  {
                    id: 'placeholder-opensource-0',
                    projectName: 'Open Source Project',
                    repoUrl: 'github.com/org/repo',
                    role: 'Role Title',
                    description: 'Add summary or achievement details here.',
                  },
                ],
        }
      : {}),
    ...((resume.speaking && resume.speaking.length > 0) || shouldSeed('speaking', resume.speaking)
      ? {
          speaking:
            resume.speaking && resume.speaking.length > 0
              ? resume.speaking.map((sp) => ({
                  ...sp,
                  topic: orPh(sp.topic, 'Speaking Topic'),
                  eventName: orPh(sp.eventName, 'Event Name'),
                  date: orPh(sp.date, '2025'),
                  location: orOptPh(sp.location, 'City, Country'),
                }))
              : [
                  {
                    id: 'placeholder-speaking-0',
                    topic: 'Speaking Topic',
                    eventName: 'Event Name',
                    date: '2025',
                    location: 'City, Country',
                  },
                ],
        }
      : {}),
    ...((resume.freelance && resume.freelance.length > 0) || shouldSeed('freelance', resume.freelance)
      ? {
          freelance:
            resume.freelance && resume.freelance.length > 0
              ? resume.freelance.map((f) => ({
                  ...f,
                  role: orPh(f.role, 'Role Title'),
                  client: orPh(f.client, 'Client Name'),
                  location: orOptPh(f.location, 'City, Country'),
                  startDate: orPh(f.startDate, 'Jan 2024'),
                  endDate: f.current ? 'Present' : orPh(f.endDate, 'Present'),
                  highlights: fillHighlights(f.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-freelance-0',
                    role: 'Role Title',
                    client: 'Client Name',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...((resume.leadership && resume.leadership.length > 0) || shouldSeed('leadership', resume.leadership)
      ? {
          leadership:
            resume.leadership && resume.leadership.length > 0
              ? resume.leadership.map((ld) => ({
                  ...ld,
                  role: orPh(ld.role, 'Role Title'),
                  organization: orPh(ld.organization, 'Organization Name'),
                  location: orOptPh(ld.location, 'City, Country'),
                  startDate: orPh(ld.startDate, 'Jan 2024'),
                  endDate: ld.current ? 'Present' : orPh(ld.endDate, 'Present'),
                  highlights: fillHighlights(ld.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-leadership-0',
                    role: 'Role Title',
                    organization: 'Organization Name',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...((resume.teaching && resume.teaching.length > 0) || shouldSeed('teaching', resume.teaching)
      ? {
          teaching:
            resume.teaching && resume.teaching.length > 0
              ? resume.teaching.map((tc) => ({
                  ...tc,
                  role: orPh(tc.role, 'Role Title'),
                  institution: orPh(tc.institution, 'Institution Name'),
                  location: orOptPh(tc.location, 'City, Country'),
                  startDate: orPh(tc.startDate, 'Jan 2024'),
                  endDate: tc.current ? 'Present' : orPh(tc.endDate, 'Present'),
                  highlights: fillHighlights(tc.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-teaching-0',
                    role: 'Role Title',
                    institution: 'Institution Name',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...((resume.extracurricular && resume.extracurricular.length > 0) || shouldSeed('extracurricular', resume.extracurricular)
      ? {
          extracurricular:
            resume.extracurricular && resume.extracurricular.length > 0
              ? resume.extracurricular.map((ec) => ({
                  ...ec,
                  role: orPh(ec.role, 'Role Title'),
                  organization: orPh(ec.organization, 'Organization Name'),
                  location: orOptPh(ec.location, 'City, Country'),
                  startDate: orPh(ec.startDate, 'Jan 2024'),
                  endDate: ec.current ? 'Present' : orPh(ec.endDate, 'Present'),
                  highlights: fillHighlights(ec.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-extracurricular-0',
                    role: 'Role Title',
                    organization: 'Organization Name',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...((resume.militaryService && resume.militaryService.length > 0) || shouldSeed('militaryService', resume.militaryService)
      ? {
          militaryService:
            resume.militaryService && resume.militaryService.length > 0
              ? resume.militaryService.map((ms) => ({
                  ...ms,
                  role: orPh(ms.role, 'Role Title'),
                  branch: orPh(ms.branch, 'Military Branch'),
                  rank: orOptPh(ms.rank, 'Rank'),
                  location: orOptPh(ms.location, 'City, Country'),
                  startDate: orPh(ms.startDate, 'Jan 2024'),
                  endDate: ms.current ? 'Present' : orPh(ms.endDate, 'Present'),
                  highlights: fillHighlights(ms.highlights, 'Delivered measurable impact by leading key initiatives and collaborating across teams.'),
                }))
              : [
                  {
                    id: 'placeholder-military-0',
                    role: 'Role Title',
                    branch: 'Military Branch',
                    rank: 'Rank',
                    location: 'City, Country',
                    startDate: 'Jan 2024',
                    endDate: 'Present',
                    current: true,
                    highlights: ['Delivered measurable impact by leading key initiatives and collaborating across teams.'],
                  },
                ],
        }
      : {}),
    ...(resume.declaration || (!hidden.has('declaration') && activeSections.has('declaration'))
      ? {
          declaration: {
            ...(resume.declaration || {}),
            text: orPh(resume.declaration?.text, 'I hereby declare that the information provided above is true and accurate.'),
            place: orPh(resume.declaration?.place, 'City, Country'),
            date: orPh(resume.declaration?.date, '2025'),
            signatureName: orPh(resume.declaration?.signatureName, 'Your Name'),
          },
        }
      : {}),
  };
}
