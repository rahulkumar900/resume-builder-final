import { MetadataRoute } from 'next';
import { RESUME_EXAMPLES } from '@/data/examples';
import { COMPETITORS } from '@/data/competitors';
import { BLOG_POSTS } from '@/data/blog';

const BASE_URL = 'https://resumebabu.com';
// Stable material-change dates so <lastmod> only shifts when content actually changes.
const LAST_CONTENT_UPDATE = new Date('2026-12-25');
const LAST_STATIC_UPDATE = new Date('2026-12-01');

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/free-resume-builder`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/ats-resume-builder`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/simple-resume-builder`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/resume-maker`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/resume-builder-for-freshers`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/btech-resume-builder`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/student-resume-builder`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/resume-for-teacher-job`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/resume-for-teacher-job/freshers`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/resume-for-teacher-job/experienced`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/resume-for-teacher-job/primary-teacher`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/resume-for-teacher-job/pgt-teacher`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/resume-for-teacher-job/tgt-teacher`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/download-resume-free-pdf`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/resume-format-download`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/ai-resume-builder`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/cv-maker`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/curriculum-vitae-maker`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/resume-editor`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/generate-resume`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/templates`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/templates/ats-friendly`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/ats-checker`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/examples`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/alternatives`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: LAST_STATIC_UPDATE,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'yearly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: 'yearly',
      priority: 0.7,
    },
  ];

  const competitorRoutes: MetadataRoute.Sitemap = COMPETITORS.map((c) => ({
    url: `${BASE_URL}/alternatives/${c.slug}`,
    lastModified: LAST_CONTENT_UPDATE,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const exampleRoutes: MetadataRoute.Sitemap = RESUME_EXAMPLES.map((example) => ({
    url: `${BASE_URL}/examples/${example.slug}`,
    lastModified: LAST_CONTENT_UPDATE,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => {
    const parsedDate = post.updatedAt ? new Date(post.updatedAt) : LAST_CONTENT_UPDATE;
    return {
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: isNaN(parsedDate.getTime()) ? LAST_CONTENT_UPDATE : parsedDate,
      changeFrequency: 'weekly',
      priority: 0.85,
    };
  });

  return [...staticRoutes, ...competitorRoutes, ...exampleRoutes, ...blogRoutes];
}
