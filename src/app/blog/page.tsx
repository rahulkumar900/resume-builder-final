import React from 'react';
import { Metadata } from 'next';
import { Navbar } from '@/components/dashboard/Navbar';
import { Footer } from '@/components/dashboard/Footer';
import { BlogIndexClient } from '@/components/blog/BlogIndexClient';
import { BLOG_POSTS } from '@/data/blog';
import { BookOpen } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Career & Resume Strategy Blog | Ivy League & ATS Standards',
  description:
    'Actionable career advice, Harvard FAS resume frameworks, ATS technical audits, fresher strategies, and Google XYZ formulas written by veteran recruiters.',
  keywords: [
    'resume blog',
    'career advice',
    'harvard resume guide',
    'harvard career services resume',
    'how to beat ats',
    'resume bullet formulas',
    'fresher resume tips',
    'resume vs cv',
    'ats resume guide',
    'job search advice',
  ],
  openGraph: {
    title: 'Career & Resume Strategy Blog | ResumeBabu',
    description:
      'Learn how to beat ATS filters, tailor resumes to job descriptions, write Harvard-standard metric bullets, and land more interviews.',
    type: 'website',
    url: 'https://resumebabu.com/blog',
    images: [
      {
        url: 'https://resumebabu.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Career & Resume Strategy Blog - ResumeBabu',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Career & Resume Strategy Blog',
    description:
      'Learn how to beat ATS filters, tailor resumes to job descriptions, write Harvard-standard metric bullets, and land more interviews.',
    images: ['https://resumebabu.com/og-image.png'],
  },
  alternates: {
    canonical: 'https://resumebabu.com/blog',
  },
};

export default function BlogIndexPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://resumebabu.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: 'https://resumebabu.com/blog',
      },
    ],
  };

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'ResumeBabu Career & Resume Strategy Blog',
    description:
      'In-depth guides on ATS algorithms, resume optimization, Google XYZ bullet formulas, and career progression.',
    url: 'https://resumebabu.com/blog',
    blogPost: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      url: `https://resumebabu.com/blog/${post.slug}`,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: {
        '@type': 'Person',
        name: post.author.name,
      },
    })),
  };

  return (
    <div className="min-w-[320px] bg-background min-h-screen flex flex-col font-sans text-slate-900 dark:text-slate-100 pt-16 transition-colors duration-300 selection:bg-emerald-100 selection:text-emerald-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Blog Header Hero */}
        <section className="relative overflow-hidden bg-transparent border-b border-border pt-14 pb-16 sm:pt-20 sm:pb-20">
          <div className="max-w-[1160px] mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary border border-ring/25 text-accent-foreground text-xs font-semibold mb-6 shadow-2xs">
              <BookOpen className="w-4 h-4" />
              <span>Resume &amp; Career Guides</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight leading-[1.1] max-w-4xl mx-auto">
              Practical resume{' '}
              <mark className="mark-gold">
                advice &amp; guides
              </mark>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Straightforward guides on writing stronger bullets, passing ATS checks, and tailoring your resume for the job you want.
            </p>
          </div>
        </section>

        {/* Interactive Blog Directory */}
        <BlogIndexClient posts={BLOG_POSTS} />
      </main>

      <Footer />
    </div>
  );
}
