import { ResumeData, ResumeSectionId } from '@/types/resume';

/**
 * Returns a clean starter item patch for any standard Forms-mode section
 * so activating it in Canvas mode immediately renders an editable section on the sheet.
 */
export function buildDefaultSectionItemPatch(
  sectionId: ResumeSectionId,
  resume: ResumeData
): Partial<ResumeData> {
  const id = `item-${Date.now()}`;

  switch (sectionId) {
    case 'summary':
      return {
        personalInfo: {
          ...resume.personalInfo,
          summary:
            resume.personalInfo?.summary ||
            'Results-driven professional with experience delivering measurable outcomes.',
        },
      };
    case 'volunteer':
      return {
        volunteer: [
          ...(resume.volunteer || []),
          {
            id,
            role: 'Volunteer Role',
            organization: 'Organization Name',
            location: 'City',
            startDate: '2023',
            endDate: 'Present',
            current: true,
            highlights: ['Supported community programs and mentored new volunteers.'],
          },
        ],
      };
    case 'freelance':
      return {
        freelance: [
          ...(resume.freelance || []),
          {
            id,
            role: 'Independent Consultant',
            client: 'Client Name',
            location: 'Remote',
            startDate: '2023',
            endDate: 'Present',
            current: true,
            highlights: ['Delivered end-to-end client solutions on schedule.'],
          },
        ],
      };
    case 'leadership':
      return {
        leadership: [
          ...(resume.leadership || []),
          {
            id,
            role: 'Team Lead / Chapter Lead',
            organization: 'Organization Name',
            location: 'City',
            startDate: '2022',
            endDate: 'Present',
            current: true,
            highlights: ['Led cross-functional initiatives and mentored team members.'],
          },
        ],
      };
    case 'teaching':
      return {
        teaching: [
          ...(resume.teaching || []),
          {
            id,
            role: 'Teaching Assistant / Mentor',
            institution: 'Institution Name',
            location: 'City',
            startDate: '2022',
            endDate: '2024',
            current: false,
            highlights: ['Guided students through weekly labs and project reviews.'],
          },
        ],
      };
    case 'militaryService':
      return {
        militaryService: [
          ...(resume.militaryService || []),
          {
            id,
            role: 'Specialist / Officer',
            branch: 'Service Branch',
            rank: 'Rank',
            location: 'Base / Region',
            startDate: '2019',
            endDate: '2023',
            current: false,
            highlights: ['Managed operations and team readiness in high-stakes environments.'],
          },
        ],
      };
    case 'extracurricular':
      return {
        extracurricular: [
          ...(resume.extracurricular || []),
          {
            id,
            role: 'Member / Coordinator',
            organization: 'Club or Society',
            location: 'Campus',
            startDate: '2021',
            endDate: '2024',
            current: false,
            highlights: ['Organized events and collaborated with student leadership.'],
          },
        ],
      };
    case 'research':
      return {
        research: [
          ...(resume.research || []),
          {
            id,
            title: 'Research Project Title',
            institution: 'University / Lab',
            location: 'City',
            startDate: '2022',
            endDate: '2024',
            current: false,
            highlights: ['Conducted experiments and documented reproducible findings.'],
          },
        ],
      };
    case 'publications':
      return {
        publications: [
          ...(resume.publications || []),
          {
            id,
            title: 'Publication Title',
            publisher: 'Journal / Platform',
            date: '2024',
            authors: resume.personalInfo?.fullName || 'Author Name',
            summary: 'Concise overview of the published research or article.',
          },
        ],
      };
    case 'conferences':
      return {
        conferences: [
          ...(resume.conferences || []),
          {
            id,
            name: 'Conference Name',
            topic: 'Session or Workshop Topic',
            location: 'City',
            date: '2024',
          },
        ],
      };
    case 'patents':
      return {
        patents: [
          ...(resume.patents || []),
          {
            id,
            title: 'Patent Title',
            patentNumber: 'US0000000',
            issuer: 'Patent Office',
            date: '2024',
            summary: 'Brief summary of the patented innovation.',
          },
        ],
      };
    case 'achievements':
      return {
        achievements: [
          ...(resume.achievements || []),
          {
            id,
            title: 'Notable Achievement',
            date: '2024',
            description: 'Measurable outcome or recognition received.',
          },
        ],
      };
    case 'awards':
      return {
        awards: [
          ...(resume.awards || []),
          {
            id,
            title: 'Award Title',
            issuer: 'Issuing Organization',
            date: '2024',
            summary: 'Brief context for the honor or award.',
          },
        ],
      };
    case 'courses':
      return {
        courses: [
          ...(resume.courses || []),
          {
            id,
            name: 'Course Title',
            institution: 'Provider / University',
            completionDate: '2024',
          },
        ],
      };
    case 'licenses':
      return {
        licenses: [
          ...(resume.licenses || []),
          {
            id,
            name: 'License Name',
            issuingAuthority: 'Issuing Authority',
            licenseNumber: 'LIC-0000',
            date: '2024',
          },
        ],
      };
    case 'organizations':
      return {
        organizations: [
          ...(resume.organizations || []),
          {
            id,
            name: 'Organization Name',
            role: 'Member',
            startDate: '2022',
            endDate: 'Present',
            current: true,
          },
        ],
      };
    case 'testScores':
      return {
        testScores: [
          ...(resume.testScores || []),
          {
            id,
            testName: 'Exam Name',
            score: '95',
            maxScore: '100',
            date: '2024',
          },
        ],
      };
    case 'professionalLinks':
      return {
        professionalLinks: [
          ...(resume.professionalLinks || []),
          {
            id,
            label: 'Portfolio',
            url: 'https://yourwebsite.com',
          },
        ],
      };
    case 'socialLinks':
      return {
        socialLinks: [
          ...(resume.socialLinks || []),
          {
            id,
            label: 'LinkedIn',
            url: 'https://linkedin.com/in/yourprofile',
          },
        ],
      };
    case 'portfolio':
      return {
        portfolio: [
          ...(resume.portfolio || []),
          {
            id,
            title: 'Portfolio Project',
            url: 'https://example.com',
            description: 'Short description of the showcased work.',
          },
        ],
      };
    case 'openSource':
      return {
        openSource: [
          ...(resume.openSource || []),
          {
            id,
            projectName: 'Open Source Repo',
            repoUrl: 'https://github.com/username/repo',
            role: 'Contributor',
            description: 'Implemented features and resolved community issues.',
          },
        ],
      };
    case 'speaking':
      return {
        speaking: [
          ...(resume.speaking || []),
          {
            id,
            topic: 'Talk Title',
            eventName: 'Event or Meetup Name',
            location: 'City',
            date: '2024',
          },
        ],
      };
    case 'interests':
      return {
        interests: [
          ...(resume.interests || []),
          { id: `${id}-1`, name: 'Photography' },
          { id: `${id}-2`, name: 'Open Source' },
          { id: `${id}-3`, name: 'Trail Running' },
        ],
      };
    case 'references':
      return {
        references: [
          ...(resume.references || []),
          {
            id,
            name: 'Reference Name',
            position: 'Title',
            company: 'Company Name',
            email: 'reference@example.com',
            phone: '+1 555 010 0200',
          },
        ],
      };
    case 'declaration':
      return {
        declaration: {
          text:
            resume.declaration?.text ||
            'I hereby declare that the information provided above is true and correct to the best of my knowledge.',
          place: resume.declaration?.place || 'City',
          date: resume.declaration?.date || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        },
      };
    default:
      return {};
  }
}
