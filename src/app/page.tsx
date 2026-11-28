import React from 'react';
import type { Metadata } from 'next';
import { TechStudioLanding } from '@/components/home/TechStudioLanding';

export const metadata: Metadata = {
  title: {
    absolute: 'Free Resume Builder & ATS Checker | ResumeBabu',
  },
  description:
    'Build an ATS-friendly resume free: pick a single or dual-column template, tailor it to target job keywords, and export a 1200 DPI vector PDF. Zero watermarks, zero paywalls.',
  alternates: {
    canonical: 'https://resumebabu.com',
  },
  openGraph: {
    title: 'Free Resume Builder & ATS Checker | ResumeBabu',
    description:
      'Build an ATS-friendly resume free: pick a single or dual-column template, tailor it to target job keywords, and export a 1200 DPI vector PDF. Zero watermarks, zero paywalls.',
    url: 'https://resumebabu.com',
    siteName: 'ResumeBabu',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://resumebabu.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Free Resume Builder & ATS Checker - ResumeBabu',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Resume Builder & ATS Checker | ResumeBabu',
    description:
      'Build an ATS-friendly resume free: pick a single or dual-column template, tailor it to target job keywords, and export a 1200 DPI vector PDF. Zero watermarks, zero paywalls.',
    images: ['https://resumebabu.com/og-image.png'],
  },
};

const softwareApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'ResumeBabu Resume Builder',
  operatingSystem: 'All Modern Web Browsers',
  applicationCategory: 'BusinessApplication',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
  },
  description:
    'Free online resume builder with real-time A4 pagination, 30+ ATS templates, and instant 1200 DPI vector PDF downloads with zero watermarks.',
};

const faqStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What makes ResumeBabu 100% free with no watermarks or paywalls?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'ResumeBabu is a 100% free resume builder. Unlike competitors that demand a $19–$34/month subscription at the final download screen, ResumeBabu generates clean, 1200 DPI vector PDFs with zero watermarks, zero paywalls, and no credit card required.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why do popular resume builders charge at the download screen?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Many legacy resume sites use a "freemium paywall trap": they let job seekers spend 45 minutes entering work history, then hold the PDF download hostage behind a $2.70–$2.95 trial that auto-renews into an expensive monthly subscription. ResumeBabu was built with a strict ₹0 ransom policy.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does an ATS resume builder ensure resumes pass enterprise filters?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Applicant Tracking Systems like Workday, Taleo, Greenhouse, and Lever fail when parsing unanchored textboxes, graphics, and tables. ResumeBabu generates single-layer semantic vector trees with tested typography that parse cleanly across major ATS platforms.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why does Canva fail Applicant Tracking Systems (ATS)?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Graphic tools like Canva compile text into floating coordinate layers or flattened image elements that ATS parsers read as blank or scrambled text. Specialized builders like ResumeBabu use semantic HTML5 structures, dynamic A4 page fitting, and embedded vector fonts.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does ResumeBabu store or sell personal career data?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Never. Your resume drafts are saved locally in your browser storage by default. If you choose to log in, data sync is protected via Supabase row-level security. We never sell candidate data or train public AI models on your resumes.',
      },
    },
  ],
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      <TechStudioLanding />
    </>
  );
}
