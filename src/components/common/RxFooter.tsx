'use client';

import React from 'react';
import Link from 'next/link';

export function RxFooter() {
  return (
    <footer className="site-footer ft">
      <div className="w">
        <div className="fcols">
          <div>
            <Link className="logo" href="/">
              <i>R</i>esumeBabu
            </Link>
            <p>
              Online resume builder with ATS-friendly templates, a live ATS score and job description
              matching.
            </p>
            <div className="soc">
              <a
                href="https://www.facebook.com/resumebabu"
                aria-label="ResumeBabu on Facebook"
                rel="noopener me noreferrer"
                target="_blank"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://x.com/resumebabu"
                aria-label="ResumeBabu on X"
                rel="noopener me noreferrer"
                target="_blank"
              >
                <svg className="f" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/resumebabu"
                aria-label="ResumeBabu on Instagram"
                rel="noopener me noreferrer"
                target="_blank"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/resumebabu"
                aria-label="ResumeBabu on LinkedIn"
                rel="noopener me noreferrer"
                target="_blank"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@resumebabu"
                aria-label="ResumeBabu on YouTube"
                rel="noopener me noreferrer"
                target="_blank"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3>Product</h3>
            <ul>
              <li>
                <Link href="/create">Resume builder</Link>
              </li>
              <li>
                <Link href="/ats-checker">ATS resume checker</Link>
              </li>
              <li>
                <Link href="/ai-resume-builder">AI resume builder</Link>
              </li>
              <li>
                <Link href="/free-resume-builder">Free resume builder</Link>
              </li>
              <li>
                <Link href="/cv-maker">CV maker</Link>
              </li>
              <li>
                <Link href="/download-resume-free-pdf">Free PDF download</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>Templates</h3>
            <ul>
              <li>
                <Link href="/templates">All 50+ templates</Link>
              </li>
              <li>
                <Link href="/templates/ats-friendly">ATS-friendly templates</Link>
              </li>
              <li>
                <Link href="/resume-builder-for-freshers">Fresher resume format</Link>
              </li>
              <li>
                <Link href="/btech-resume-builder">B.Tech resume builder</Link>
              </li>
              <li>
                <Link href="/student-resume-builder">Student resume builder</Link>
              </li>
              <li>
                <Link href="/teacher-resume-builder">Teacher resume builder</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>Examples</h3>
            <ul>
              <li>
                <Link href="/examples">All resume examples</Link>
              </li>
              <li>
                <Link href="/resume-for-teacher-job">Teacher resume</Link>
              </li>
              <li>
                <Link href="/examples/software-engineer-resume">Software engineer</Link>
              </li>
              <li>
                <Link href="/examples/data-analyst-resume">Data analyst</Link>
              </li>
              <li>
                <Link href="/examples/btech-fresher-resume">B.Tech fresher</Link>
              </li>
              <li>
                <Link href="/examples/naukri-resume-format">Naukri IT format</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>Company</h3>
            <ul>
              <li>
                <Link href="/about">About ResumeBabu</Link>
              </li>
              <li>
                <Link href="/blog">Career guides</Link>
              </li>
              <li>
                <Link href="/alternatives">Builder comparisons</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of service</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="fb">
          <span>© 2026 ResumeBabu. All rights reserved.</span>
          <span>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href="/sitemap.xml">Sitemap</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
