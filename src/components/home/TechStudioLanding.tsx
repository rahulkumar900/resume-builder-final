'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { RxNavbar } from '@/components/home/RxNavbar';
import { RxFooter } from '@/components/common/RxFooter';

type ExampleTabId = 'teacher' | 'full-stack-engineer' | 'data-analyst' | 'fresher';

const EXAMPLE_TABS: { id: ExampleTabId; label: string }[] = [
  { id: 'teacher', label: 'Teacher' },
  { id: 'full-stack-engineer', label: 'Full Stack Engineer' },
  { id: 'data-analyst', label: 'Data Analyst' },
  { id: 'fresher', label: 'Fresher' },
];

interface StoryItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  pill: string;
}

const STORIES: StoryItem[] = [
  {
    id: 'ats-check',
    quote: 'The ATS check told me my summary never named the role I was applying for. One fix and my score jumped.',
    name: 'Elena Vance',
    role: 'Software engineer',
    pill: 'ATS check',
  },
  {
    id: 'jd-match',
    quote: 'Pasting the job description and seeing the missing keywords saved me an evening of guessing.',
    name: 'Marcus Sterling',
    role: 'Data analyst',
    pill: 'Job match',
  },
  {
    id: 'templates-word',
    quote: 'I switched templates three times and nothing broke. The Word download opened cleanly.',
    name: 'Priya Nair',
    role: 'Marketing specialist',
    pill: 'Templates and Word',
  },
  {
    id: 'examples',
    quote: 'The teacher example showed me how to turn duties into results with real numbers.',
    name: 'Julian Mercer',
    role: 'Teacher',
    pill: 'Resume examples',
  },
  {
    id: 'guided',
    quote: 'I had no work history, so the steps put my projects and education first.',
    name: 'Clara Chen',
    role: 'Fresher',
    pill: 'Guided builder',
  },
  {
    id: 'design',
    quote: 'Changing colors and spacing took seconds and my text stayed exactly where it was.',
    name: 'David Alvarez',
    role: 'Product manager',
    pill: 'Design Studio',
  },
];

export function TechStudioLanding() {
  // Example Tabs state & keyboard support
  const [activeExample, setActiveExample] = useState<ExampleTabId>('teacher');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleExampleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const nextIdx = (idx + dir + EXAMPLE_TABS.length) % EXAMPLE_TABS.length;
    setActiveExample(EXAMPLE_TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  // Testimonials Carousel state
  const [storyOrder, setStoryOrder] = useState<number[]>([0, 1, 2, 3, 4, 5]);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [animCounter, setAnimCounter] = useState<number>(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const activeStory = STORIES[storyOrder[0]];

  const advanceStory = () => {
    if (isTransitioning || !trackRef.current) return;
    const children = trackRef.current.children;
    if (children.length < 2) return;
    const first = children[0] as HTMLElement;
    const second = children[1] as HTMLElement;
    const offset = second.offsetTop - first.offsetTop;

    setIsTransitioning(true);
    trackRef.current.style.transition = 'transform .6s cubic-bezier(.3,.7,.2,1)';
    trackRef.current.style.transform = `translateY(-${offset}px)`;

    setTimeout(() => {
      if (trackRef.current) {
        trackRef.current.style.transition = 'none';
        trackRef.current.style.transform = 'none';
      }
      setStoryOrder((prev) => [...prev.slice(1), prev[0]]);
      setAnimCounter((c) => c + 1);
      setIsTransitioning(false);
    }, 620);
  };

  const selectStory = (storyIndex: number) => {
    if (isTransitioning) return;
    setStoryOrder((prev) => {
      const pos = prev.indexOf(storyIndex);
      if (pos <= 0) return prev;
      return [...prev.slice(pos), ...prev.slice(0, pos)];
    });
    setAnimCounter((c) => c + 1);
  };

  // End banner parallax & icon pop
  const endRef = useRef<HTMLDivElement>(null);
  const [poppedIcon, setPoppedIcon] = useState<string | null>(null);

  const handleEndMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!endRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const b = endRef.current.getBoundingClientRect();
    endRef.current.style.setProperty('--mx', ((e.clientX - b.left) / b.width - 0.5).toFixed(3));
    endRef.current.style.setProperty('--my', ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
  };

  const triggerIconPop = (id: string) => {
    setPoppedIcon(null);
    requestAnimationFrame(() => {
      setPoppedIcon(id);
    });
  };

  return (
    <div className="landing-page">
      <a className="skip" href="#main">
        Skip to content
      </a>

      {/* Header */}
      <RxNavbar fixed={false} />

      <main id="main">
        {/* Hero */}
        <div className="w">
          <div className="hero">
            <div>
              <h1>
                The resume builder that shows <mark>what the ATS sees.</mark>
              </h1>
              <p className="l">
                An online resume builder with 26 templates, a live ATS score and a job description match.
                Seven guided steps take you from blank page to finished resume. Download as PDF or Word when
                it’s ready.
              </p>
              <div className="cta">
                <Link className="btn" href="/create">
                  Build my resume
                </Link>
                <a className="btn g" href="#how">
                  See how it works
                </a>
              </div>
              <ul className="hl">
                <li>50 ATS-friendly templates</li>
                <li>PDF and Word downloads</li>
                <li>Live ATS score and job match</li>
              </ul>
            </div>

            <div className="hstage">
              <img
                decoding="async"
                className="rs"
                src="/images/landing/img_01.webp"
                alt="Sample resume made with the ResumeBabu online resume builder"
                width={971}
                height={1350}
                fetchPriority="high"
              />
              <div className="fc fc3">
                <svg
                  viewBox="0 0 24 24"
                  width="26"
                  height="26"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
                </svg>
                <div>
                  <strong>Download</strong>
                  <span>PDF or Word</span>
                </div>
              </div>
              <div className="fc fc2">
                <strong>Missing keywords</strong>
                <div className="kw">
                  <span>+ typescript</span>
                  <span>+ react</span>
                  <span>+ next.js</span>
                </div>
              </div>
              <div className="fc fc1">
                <div className="ring" style={{ '--p': 95 } as React.CSSProperties}>
                  <b>95</b>
                </div>
                <div>
                  <strong>ATS check</strong>
                  <span>Grade A+, 2 fixes</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Facts Bar */}
        <div className="facts">
          <ul>
            <li>26 templates</li>
            <li>PDF and Word downloads</li>
            <li>Live ATS score</li>
            <li>Job description match</li>
            <li>Share by link or QR code</li>
          </ul>
        </div>

        {/* How It Works (4 Steps) */}
        <section id="how">
          <div className="w">
            <h2>Build a resume online in four steps</h2>
            <p className="sub">
              Tell ResumeBabu where you’re starting and what job you want. It sets up the sections, skills and
              templates to suit.
            </p>
            <div className="steps">
              <div className="step">
                <h3>Pick a starting point</h3>
                <p>
                  Start a fresh resume with AI suggestions, or paste your old resume text and have it rebuilt.
                </p>
                <div className="fig">
                  <img
                    decoding="async"
                    src="/images/landing/img_02.webp"
                    alt="Creation method screen with Create New Resume selected"
                    loading="lazy"
                    width={900}
                    height={641}
                  />
                </div>
              </div>
              <div className="step">
                <h3>Name your target role</h3>
                <p>
                  Choose a popular role or type your own. Paste a job description if you want match scoring
                  from the start.
                </p>
                <div className="fig">
                  <img
                    decoding="async"
                    src="/images/landing/img_03.webp"
                    alt="Target job title screen with popular roles"
                    loading="lazy"
                    width={900}
                    height={641}
                  />
                </div>
              </div>
              <div className="step">
                <h3>Set your experience level</h3>
                <p>
                  Freshers lead with projects and education. Experienced professionals lead with impact.
                  Sections are ordered to match.
                </p>
                <div className="fig">
                  <img
                    decoding="async"
                    src="/images/landing/img_04.webp"
                    alt="Experience level screen: fresher or experienced"
                    loading="lazy"
                    width={900}
                    height={641}
                  />
                </div>
              </div>
              <div className="step">
                <h3>Choose a template</h3>
                <p>
                  See templates recommended for your role, and filter to ATS-friendly or creative layouts.
                </p>
                <div className="fig">
                  <img
                    decoding="async"
                    src="/images/landing/img_05.webp"
                    alt="Template picker showing Ribbon, Meridian and Ledger"
                    loading="lazy"
                    width={1400}
                    height={998}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Templates */}
        <section id="templates">
          <div className="w">
            <h2>ATS-friendly resume templates for every role</h2>
            <p className="sub">
              Choose from 26 resume templates in single-column, two-column and creative layouts. Every one
              downloads as PDF or Word.
            </p>
            <div className="tg">
              <Link className="tc" href="/create?template=ribbon">
                <img
                  decoding="async"
                  src="/images/landing/img_06.webp"
                  alt="Ribbon resume template preview"
                  loading="lazy"
                  width={420}
                  height={594}
                />
                <h3>Ribbon</h3>
                <p>
                  <b>Single column.</b> Editorial bookmark and side header.
                </p>
              </Link>
              <Link className="tc" href="/create?template=accentbar">
                <img
                  decoding="async"
                  src="/images/landing/img_07.webp"
                  alt="Meridian resume template preview"
                  loading="lazy"
                  width={420}
                  height={594}
                />
                <h3>Meridian</h3>
                <p>
                  <b>Single column.</b> Refined layout, clean headings and body text.
                </p>
              </Link>
              <Link className="tc" href="/create?template=numbered">
                <img
                  decoding="async"
                  src="/images/landing/img_08.webp"
                  alt="Ledger resume template preview"
                  loading="lazy"
                  width={420}
                  height={594}
                />
                <h3>Ledger</h3>
                <p>
                  <b>Creative.</b> Dark header banner with gold section markers.
                </p>
              </Link>
              <Link className="tc" href="/create?template=stamp">
                <img
                  decoding="async"
                  src="/images/landing/img_09.webp"
                  alt="Stamp resume template preview"
                  loading="lazy"
                  width={420}
                  height={594}
                />
                <h3>Stamp</h3>
                <p>
                  <b>Two column.</b> Perforated postage badge and tech grid.
                </p>
              </Link>
            </div>
            <div className="pills">
              <Link href="/templates">All 26 templates</Link>
              <Link href="/templates/ats-friendly">ATS-friendly</Link>
              <Link href="/templates">Single column</Link>
              <Link href="/templates">Two column</Link>
              <Link href="/templates">Creative</Link>
            </div>
          </div>
        </section>

        {/* Design Studio */}
        <section className="band" id="design">
          <div className="w split">
            <div>
              <h2>Customize any resume template: colors, fonts and spacing</h2>
              <p className="t">
                Switch layout in one tap and the canvas updates instantly. Nothing you wrote is lost.
              </p>
              <ul className="ticks">
                <li>Single-column, two-column and creative layouts</li>
                <li>Change colors, typography and spacing in the Design Studio</li>
                <li>A4 or Letter, with a page-by-page preview</li>
                <li>Optional photo, with a note on which ATS tools ignore it</li>
              </ul>
            </div>
            <div className="fig m">
              <img
                decoding="async"
                src="/images/landing/img_10.webp"
                alt="Design Studio showing the Ribbon and Stamp templates"
                loading="lazy"
                width={640}
                height={874}
              />
            </div>
          </div>
        </section>

        {/* ATS Checker Split */}
        <section>
          <div className="w split r">
            <div>
              <h2>ATS resume checker that finds what scanners miss</h2>
              <p className="t">
                The Check tab grades your resume out of 100 and sorts every problem into critical or
                recommended, each with a plain-language fix.
              </p>
              <ul className="ticks">
                <li>An overall score and letter grade</li>
                <li>Issues like a summary that doesn’t name your target role</li>
                <li>Layout advice for strict enterprise parsers</li>
                <li>Copy ATS Text to see your resume as plain text</li>
              </ul>
            </div>
            <div className="fig m">
              <img
                decoding="async"
                src="/images/landing/img_11.webp"
                alt="Resume Check showing 95 out of 100 with two recommended fixes"
                loading="lazy"
                width={640}
                height={874}
              />
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features">
          <div className="w">
            <h2>Resume builder features, from first draft to download</h2>
            <div className="fg">
              <div>
                <h3>Guided 7-step editor</h3>
                <p>
                  Fill in Basics, Experience and more, with a progress score per step and a live preview
                  beside you.
                </p>
              </div>
              <div>
                <h3>Live ATS score</h3>
                <p>
                  A grade out of 100 with critical and recommended fixes, and a plain-text view of what a
                  parser reads.
                </p>
              </div>
              <div>
                <h3>Job description match</h3>
                <p>
                  Paste a posting. See your fit score and the exact keywords your resume is missing.
                </p>
              </div>
              <div>
                <h3>AI Studio</h3>
                <p>
                  Generate a summary and accomplishment bullets that include the keywords from the job you
                  want.
                </p>
              </div>
              <div>
                <h3>Design Studio</h3>
                <p>
                  Change template, colors, typography and spacing, and watch the page update instantly.
                </p>
              </div>
              <div>
                <h3>Export and share</h3>
                <p>PDF, Word, fast print, a public link and a mobile QR code for your resume.</p>
              </div>
            </div>
          </div>
        </section>

        {/* JD Match Trio */}
        <section className="band">
          <div className="w">
            <h2>Match your resume to the job description</h2>
            <p className="sub">
              Paste a job description and get a fit score, the exact keywords you’re missing, and one-click
              ways to add them.
            </p>
            <div className="trio">
              <figure>
                <img
                  decoding="async"
                  src="/images/landing/img_12.webp"
                  alt="Target JD tab with a pasted job description"
                  loading="lazy"
                  width={640}
                  height={874}
                />
                <figcaption>
                  <b>Paste the posting</b>Use a sample role or your own job description.
                </figcaption>
              </figure>
              <figure>
                <img
                  decoding="async"
                  src="/images/landing/img_13.webp"
                  alt="Fit score of 66 percent with keyword, section, experience and education breakdown"
                  loading="lazy"
                  width={508}
                  height={817}
                />
                <figcaption>
                  <b>Read your fit score</b>Keywords, sections, experience and education, scored separately.
                </figcaption>
              </figure>
              <figure>
                <img
                  decoding="async"
                  src="/images/landing/img_14.webp"
                  alt="Missing keywords list with add buttons"
                  loading="lazy"
                  width={640}
                  height={874}
                />
                <figcaption>
                  <b>Add missing keywords</b>Click a term to append it to your skills list.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Examples by Job Role */}
        <section id="examples" className="band">
          <div className="w">
            <h2>Resume examples by job role</h2>
            <p className="sub">
              See what a finished resume looks like for your role, why it works, then open it in the builder
              and swap in your details.
            </p>

            <div className="exs" role="tablist" aria-label="Resume examples">
              {EXAMPLE_TABS.map((tab, idx) => {
                const isSelected = activeExample === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`t-${tab.id}`}
                    aria-controls={`p-${tab.id}`}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveExample(tab.id)}
                    onKeyDown={(e) => handleExampleKeyDown(e, idx)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeExample === 'teacher' && (
              <div className="exp" id="p-teacher" role="tabpanel" aria-labelledby="t-teacher">
                <div className="exi">
                  <span className="tag">Experienced</span>
                  <h3>Teacher resume example</h3>
                  <p className="hd">Senior TGT Mathematics &amp; Science teacher, CTET Paper II qualified, B.Ed</p>
                  <h4>Why it works</h4>
                  <ul>
                    <li>The headline names the role, the exam qualification and the degree.</li>
                    <li>Each bullet gives scope (classes, students) and a result.</li>
                    <li>House and event leadership shows value beyond the classroom.</li>
                  </ul>
                  <div className="sk">
                    <span>CBSE</span>
                    <span>ICSE</span>
                    <span>Smart Board</span>
                    <span>Remedial teaching</span>
                  </div>
                  <div className="cta">
                    <Link className="btn" href="/resume-for-teacher-job">
                      Use this example
                    </Link>
                    <Link className="btn g" href="/templates">
                      Pick a template
                    </Link>
                  </div>
                </div>
                <div className="exr">
                  <img
                    decoding="async"
                    className="sheet"
                    src="/images/landing/img_15.webp"
                    alt="Sample teacher resume built in ResumeBabu with a dark side header"
                    loading="lazy"
                    width={971}
                    height={1350}
                  />
                  <p>Sample resume built in ResumeBabu</p>
                </div>
              </div>
            )}

            {activeExample === 'full-stack-engineer' && (
              <div
                className="exp"
                id="p-full-stack-engineer"
                role="tabpanel"
                aria-labelledby="t-full-stack-engineer"
              >
                <div className="exi">
                  <span className="tag">Experienced</span>
                  <h3>Full Stack Engineer resume example</h3>
                  <p className="hd">Staff software engineer with 6+ years building scalable web systems</p>
                  <h4>Why it works</h4>
                  <ul>
                    <li>The summary opens with seniority and years of experience.</li>
                    <li>Every bullet carries a number: velocity, retention or users.</li>
                    <li>The skills line repeats the keywords from the job post.</li>
                  </ul>
                  <div className="sk">
                    <span>TypeScript</span>
                    <span>React</span>
                    <span>Node.js</span>
                    <span>PostgreSQL</span>
                    <span>AWS</span>
                  </div>
                  <div className="cta">
                    <Link className="btn" href="/examples/software-engineer-resume">
                      Use this example
                    </Link>
                    <Link className="btn g" href="/templates">
                      Pick a template
                    </Link>
                  </div>
                </div>
                <div className="exr">
                  <div className="sheet mer" role="img" aria-label="Sample Staff Software Engineer resume">
                    <div className="s">
                      <div className="hh">
                        <div className="n">Olivia Winata</div>
                        <div className="rl">Staff Software Engineer</div>
                        <div className="ct">
                          olivia.winata@example.com · +1 (555) 234-5678 · San Francisco, CA
                        </div>
                      </div>
                      <div className="sc">SUMMARY</div>
                      <p>
                        Staff Software Engineer with 6+ years designing scalable systems and leading
                        cross-functional teams.
                      </p>
                      <div className="sc">EXPERIENCE</div>
                      <div className="jb">
                        <div className="row">
                          <span>Staff Software Engineer</span>
                          <span className="dt">Jan 2022 – Present</span>
                        </div>
                        <div className="dt">Stripeflow Labs, San Francisco, CA</div>
                        <ul>
                          <li>
                            Led core platform architecture across 12 product squads, increasing delivery
                            velocity by 28%.
                          </li>
                          <li>Optimized onboarding workflows, lifting retention by 32%.</li>
                        </ul>
                      </div>
                      <div className="jb">
                        <div className="row">
                          <span>Senior Software Engineer</span>
                          <span className="dt">Jun 2019 – Dec 2021</span>
                        </div>
                        <div className="dt">Apex Media Tech, New York, NY</div>
                        <ul>
                          <li>Built responsive web apps supporting 2.4M active users.</li>
                          <li>Mentored 6 junior engineers and wrote onboarding documentation.</li>
                        </ul>
                      </div>
                      <div className="sc">EDUCATION</div>
                      <div className="row">
                        <span>B.S. in Computer Science</span>
                        <span className="dt">2019</span>
                      </div>
                      <div className="dt">University of California, Berkeley</div>
                      <div className="sc">SKILLS</div>
                      <p>TypeScript · React · Node.js · PostgreSQL · Docker · AWS · CI/CD</p>
                      <div className="sc">PROJECTS</div>
                      <p>
                        <b>Open-Source Production System</b> — documented framework with 800+ active users.
                      </p>
                    </div>
                  </div>
                  <p>Sample resume built in ResumeBabu</p>
                </div>
              </div>
            )}

            {activeExample === 'data-analyst' && (
              <div className="exp" id="p-data-analyst" role="tabpanel" aria-labelledby="t-data-analyst">
                <div className="exi">
                  <span className="tag">Experienced</span>
                  <h3>Data Analyst resume example</h3>
                  <p className="hd">Data analyst turning sales and web data into weekly decisions</p>
                  <h4>Why it works</h4>
                  <ul>
                    <li>Tools are named inside the bullets, not only in a skills list.</li>
                    <li>Time saved and decisions changed show the effect of the work.</li>
                    <li>Plain headings on one page read cleanly in an ATS.</li>
                  </ul>
                  <div className="sk">
                    <span>SQL</span>
                    <span>Power BI</span>
                    <span>Python</span>
                    <span>Excel</span>
                  </div>
                  <div className="cta">
                    <Link className="btn" href="/examples/data-analyst-resume">
                      Use this example
                    </Link>
                    <Link className="btn g" href="/templates">
                      Pick a template
                    </Link>
                  </div>
                </div>
                <div className="exr">
                  <div className="sheet led" role="img" aria-label="Sample Data Analyst resume">
                    <div className="s">
                      <div className="hh">
                        <div className="n">Rohan Mehta</div>
                        <div className="rl">Data Analyst</div>
                        <div className="ct">
                          rohan.mehta@example.com · +91 98765 00000 · Bengaluru, India
                        </div>
                      </div>
                      <div className="sc">PROFILE</div>
                      <p>
                        Data analyst with 4 years turning sales and web data into weekly decisions for
                        retail teams.
                      </p>
                      <div className="sc">EXPERIENCE</div>
                      <div className="jb">
                        <div className="row">
                          <span>Data Analyst</span>
                          <span className="dt">Jul 2022 – Present</span>
                        </div>
                        <div className="dt">Cartwheel Retail, Bengaluru</div>
                        <ul>
                          <li>Built a weekly sales dashboard in SQL and Power BI used by 6 regional managers.</li>
                          <li>Cut report preparation from 5 hours to 40 minutes by automating data pulls.</li>
                          <li>Traced a 9% checkout drop-off to one form step and recommended the fix.</li>
                        </ul>
                      </div>
                      <div className="jb">
                        <div className="row">
                          <span>Junior Analyst</span>
                          <span className="dt">Jun 2020 – Jun 2022</span>
                        </div>
                        <div className="dt">BrightPath Logistics, Pune</div>
                        <ul>
                          <li>Merged 12 weekly spreadsheets into one clean SQL table.</li>
                          <li>Reduced delivery-delay reporting errors by 30%.</li>
                        </ul>
                      </div>
                      <div className="sc">EDUCATION</div>
                      <div className="row">
                        <span>B.Sc. in Statistics</span>
                        <span className="dt">2020</span>
                      </div>
                      <div className="dt">Fergusson College, Pune</div>
                      <div className="sc">SKILLS</div>
                      <p>SQL · Power BI · Python · Excel · Tableau · A/B testing</p>
                    </div>
                  </div>
                  <p>Sample resume built in ResumeBabu</p>
                </div>
              </div>
            )}

            {activeExample === 'fresher' && (
              <div className="exp" id="p-fresher" role="tabpanel" aria-labelledby="t-fresher">
                <div className="exi">
                  <span className="tag">Fresher</span>
                  <h3>Fresher resume example</h3>
                  <p className="hd">B.Tech graduate applying for software developer roles</p>
                  <h4>Why it works</h4>
                  <ul>
                    <li>Education and projects come first because work history is short.</li>
                    <li>A hackathon rank and an internship give proof of skill.</li>
                    <li>Skills match the keywords in developer job posts.</li>
                  </ul>
                  <div className="sk">
                    <span>React</span>
                    <span>JavaScript</span>
                    <span>Git</span>
                    <span>HTML/CSS</span>
                  </div>
                  <div className="cta">
                    <Link className="btn" href="/examples/btech-fresher-resume">
                      Use this example
                    </Link>
                    <Link className="btn g" href="/templates">
                      Pick a template
                    </Link>
                  </div>
                </div>
                <div className="exr">
                  <div className="sheet rib" role="img" aria-label="Sample Software Developer (Fresher) resume">
                    <div className="s">
                      <div className="bd">AR</div>
                      <div className="hh">
                        <div className="n">Ananya Rao</div>
                        <div className="rl">Software Developer (Fresher)</div>
                        <div className="ct">ananya.rao@example.com · +91 98765 11111 · Pune, India</div>
                      </div>
                      <div className="sc">EDUCATION</div>
                      <div className="row">
                        <span>B.Tech in Computer Science</span>
                        <span className="dt">2025</span>
                      </div>
                      <div className="dt">Pune Institute of Technology · CGPA 8.4 / 10</div>
                      <div className="sc">PROJECTS</div>
                      <div className="jb">
                        <div className="row">
                          <span>TaskBoard (React, Firebase)</span>
                        </div>
                        <ul>
                          <li>Built a task-tracking web app used by 40 classmates.</li>
                          <li>Added real-time sync and login with Google.</li>
                        </ul>
                      </div>
                      <div className="jb">
                        <div className="row">
                          <span>Campus Hackathon</span>
                        </div>
                        <ul>
                          <li>Placed in the top 10% of 600 teams with a bus-timing app.</li>
                        </ul>
                      </div>
                      <div className="sc">EXPERIENCE</div>
                      <div className="jb">
                        <div className="row">
                          <span>Frontend Intern</span>
                          <span className="dt">3 months</span>
                        </div>
                        <div className="dt">Nimbus Apps, Pune</div>
                        <ul>
                          <li>Fixed 25 interface bugs and wrote 15 component tests.</li>
                        </ul>
                      </div>
                      <div className="sc">SKILLS</div>
                      <p>React · JavaScript · HTML/CSS · Git · REST APIs</p>
                    </div>
                  </div>
                  <p>Sample resume built in ResumeBabu</p>
                </div>
              </div>
            )}

            <h3 className="mt">More resume examples</h3>
            <div className="pills">
              <Link href="/examples/frontend-developer-resume">Frontend developer resume</Link>
              <Link href="/examples/backend-developer-resume">Backend developer resume</Link>
              <Link href="/examples/mba-resume">MBA resume</Link>
              <Link href="/examples/digital-marketing-resume">Marketing resume</Link>
              <Link href="/examples/accountant-resume">Accountant resume</Link>
              <Link href="/examples/hr-resume">HR resume</Link>
              <Link href="/examples/sales-resume">Sales resume</Link>
              <Link href="/examples/naukri-resume-format">Naukri IT resume</Link>
            </div>

            <div className="ba">
              <blockquote>
                <b>Before</b>Taught maths to students and helped them pass their board exams.
              </blockquote>
              <blockquote className="a">
                <b>After</b>Deliver CBSE Mathematics across 4 sections of Class 9 and 10 (145+ students
                annually), achieving a 100% board exam pass rate with 42 subject distinctions.
              </blockquote>
            </div>
          </div>
        </section>

        {/* Stories / Testimonials */}
        <section id="stories">
          <div className="w">
            <h2>Job seekers build their resumes here</h2>
            <p className="sub">What people say after trying the ATS check, job match and templates.</p>
            <div className={`tw ${isPaused ? 'paused' : ''}`}>
              <figure className="tbig">
                <div key={animCounter} className="tin in">
                  <blockquote>{activeStory.quote}</blockquote>
                  <figcaption>
                    <span className="av">
                      <svg
                        viewBox="0 0 24 24"
                        width="24"
                        height="24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21a8 8 0 0 1 16 0" />
                      </svg>
                    </span>
                    <span className="who">
                      <b>{activeStory.name}</b>
                      <span>{activeStory.role}</span>
                    </span>
                    <span className="pill2">{activeStory.pill}</span>
                  </figcaption>
                </div>
                <div key={`bar-${animCounter}`} className="tbar" onAnimationEnd={advanceStory} />
              </figure>

              <div className="trw">
                <div className="rail">
                  <div className="track" ref={trackRef}>
                    {storyOrder.map((idx, pos) => {
                      const s = STORIES[idx];
                      return (
                        <button
                          key={s.id}
                          className={`sc2 ${pos === 0 ? 'on' : ''}`}
                          type="button"
                          onClick={() => selectStory(idx)}
                        >
                          <span className="q">{s.quote}</span>
                          <span className="m">
                            <span className="av">
                              <svg
                                viewBox="0 0 24 24"
                                width="24"
                                height="24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                aria-hidden="true"
                              >
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 21a8 8 0 0 1 16 0" />
                              </svg>
                            </span>
                            <span className="who">
                              <b>{s.name}</b>
                              <span>{s.role}</span>
                            </span>
                            <span className="pill2">{s.pill}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  className="tpb"
                  type="button"
                  aria-pressed={isPaused}
                  onClick={() => setIsPaused((p) => !p)}
                >
                  {isPaused ? 'Play' : 'Pause'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Download & Share Split */}
        <section>
          <div className="w split">
            <div>
              <h2>Download your resume as PDF or Word</h2>
              <p className="t">
                Get a PDF or a Word file, print instantly, or send a link anyone can open without an account.
              </p>
              <ul className="ticks">
                <li>PDF, Word (.docx) and fast print</li>
                <li>Public link for viewing and printing</li>
                <li>Mobile QR code and data backup</li>
                <li>Send by email from the share panel</li>
              </ul>
            </div>
            <div className="stage">
              <img
                decoding="async"
                className="d1"
                src="/images/landing/img_16.webp"
                alt="Download menu with PDF, Word and print options"
                loading="lazy"
                width={620}
                height={402}
              />
              <img
                decoding="async"
                className="d2"
                src="/images/landing/img_17.webp"
                alt="Share and Export dialog with public link"
                loading="lazy"
                width={514}
                height={349}
              />
            </div>
          </div>
        </section>

        {/* Guide + Sticky Fit Card */}
        <section id="guide">
          <div className="w gd">
            <div className="gl">
              <h2>What is a resume builder, and what should you look for?</h2>
              <p className="sub">
                A resume builder turns the details you enter into a formatted resume you can send. You fill in
                guided sections, pick a template and download the file, so your time goes into the content
                instead of margins and fonts.
              </p>
              <h3>What to look for in a resume builder</h3>
              <ul className="ticks">
                <li>ATS-friendly resume templates with a clean reading order</li>
                <li>A resume checker that explains each problem and how to fix it</li>
                <li>Job description matching, so your keywords fit the role</li>
                <li>PDF and Word downloads you can send as they are</li>
                <li>Template, color and font changes that never delete your text</li>
              </ul>
              <h3>How ResumeBabu helps you build an ATS-friendly resume</h3>
              <p>
                Start in the <Link href="/create">resume builder</Link>, choose from{' '}
                <Link href="/templates">26 resume templates</Link>, then run the{' '}
                <Link href="/ats-checker">ATS resume checker</Link>. Paste a posting into{' '}
                <Link href="/ats-checker">job description match</Link> to see which keywords are missing.
              </p>
              <h3>Three tips for a stronger resume</h3>
              <p>
                Name the role you want in your summary. Put numbers in your bullets: how many, how much, how
                fast. Reuse the exact skill words from the job post. The{' '}
                <Link href="/resume-for-teacher-job">resume examples</Link> above show each of these in
                practice.
              </p>
            </div>
            <aside className="gr" aria-label="Sample job fit score">
              <div className="fit">
                <h3>Sample job fit score</h3>
                <div className="fs">
                  <b>66%</b>
                  <span>Good match, grade B</span>
                </div>
                <div className="fr">
                  <div>
                    <span>Keywords</span>
                    <span>7%</span>
                  </div>
                  <div className="tr">
                    <i className="lo" style={{ '--v': '7%' } as React.CSSProperties} />
                  </div>
                </div>
                <div className="fr">
                  <div>
                    <span>Sections</span>
                    <span>100%</span>
                  </div>
                  <div className="tr">
                    <i style={{ '--v': '100%' } as React.CSSProperties} />
                  </div>
                </div>
                <div className="fr">
                  <div>
                    <span>Experience</span>
                    <span>100%</span>
                  </div>
                  <div className="tr">
                    <i style={{ '--v': '100%' } as React.CSSProperties} />
                  </div>
                </div>
                <div className="fr">
                  <div>
                    <span>Education</span>
                    <span>85%</span>
                  </div>
                  <div className="tr">
                    <i style={{ '--v': '85%' } as React.CSSProperties} />
                  </div>
                </div>
                <p>
                  Paste a job posting and ResumeBabu scores your resume the same way, then lists the keywords
                  you are missing.
                </p>
                <Link className="btn" href="/ats-checker">
                  Try job description match
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq">
          <div className="w fq">
            <div className="fl">
              <h2>Resume builder questions</h2>
              <p className="sub">Quick answers about templates, ATS checks and downloads.</p>
              <div className="fcta">
                <b>Ready to build yours?</b>
                <span>Pick a role and a template, then watch your ATS score as you write.</span>
                <Link className="btn" href="/create">
                  Build my resume
                </Link>
              </div>
            </div>
            <div className="faq">
              <details open>
                <summary>What is an ATS resume checker?</summary>
                <p>
                  It scans your resume the way an applicant tracking system does, scores it out of 100 and
                  lists fixes such as missing keywords or layout problems.
                </p>
              </details>
              <details>
                <summary>Are ResumeBabu templates ATS-friendly?</summary>
                <p>
                  Yes. Templates use a linear reading order and you can filter to ATS-friendly layouts. The
                  Check tab flags anything a strict parser may struggle with.
                </p>
              </details>
              <details>
                <summary>Can I download my resume as Word or PDF?</summary>
                <p>Yes. Download a PDF or a Word (.docx) file, or use fast print.</p>
              </details>
              <details>
                <summary>Can I import my old resume?</summary>
                <p>
                  Yes. Paste your old resume text when you start and ResumeBabu builds a new resume from it.
                </p>
              </details>
              <details>
                <summary>How does job description matching work?</summary>
                <p>
                  Paste a job posting and ResumeBabu scores keywords, sections, experience and education, then
                  lists missing keywords you can add with one click.
                </p>
              </details>
              <details>
                <summary>Can I share my resume with a link?</summary>
                <p>
                  Yes. Each resume has a public link and a mobile QR code that anyone can open without an
                  account.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* End CTA Banner */}
        <div className="end" ref={endRef} onMouseMove={handleEndMouseMove}>
          <div className="icl" aria-hidden="true">
            <span
              className={`ic ic1 ${poppedIcon === 'ic1' ? 'pop' : ''}`}
              style={{ '--d': 36 } as React.CSSProperties}
              onClick={() => triggerIconPop('ic1')}
            >
              <i>
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6M8 13h8M8 17h8M8 9h2" />
                </svg>
              </i>
            </span>
            <span
              className={`ic ic2 ${poppedIcon === 'ic2' ? 'pop' : ''}`}
              style={{ '--d': -24, '--dl': '-2s' } as React.CSSProperties}
              onClick={() => triggerIconPop('ic2')}
            >
              <i>
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 12.5l3 3 5-6" />
                </svg>
              </i>
            </span>
            <span
              className={`ic ic3 ${poppedIcon === 'ic3' ? 'pop' : ''}`}
              style={{ '--d': 48, '--dl': '-4s' } as React.CSSProperties}
              onClick={() => triggerIconPop('ic3')}
            >
              <i>
                <svg viewBox="0 0 24 24">
                  <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
                  <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" />
                </svg>
              </i>
            </span>
            <span
              className={`ic ic4 ${poppedIcon === 'ic4' ? 'pop' : ''}`}
              style={{ '--d': -36, '--dl': '-1s' } as React.CSSProperties}
              onClick={() => triggerIconPop('ic4')}
            >
              <i>
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1.2" />
                </svg>
              </i>
            </span>
            <span
              className={`ic ic5 ${poppedIcon === 'ic5' ? 'pop' : ''}`}
              style={{ '--d': 28, '--dl': '-3s' } as React.CSSProperties}
              onClick={() => triggerIconPop('ic5')}
            >
              <i>
                <svg viewBox="0 0 24 24">
                  <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
                  <path d="M8.5 12l2.5 2.5 4.5-5" />
                </svg>
              </i>
            </span>
            <span
              className={`ic ic6 ${poppedIcon === 'ic6' ? 'pop' : ''}`}
              style={{ '--d': -48, '--dl': '-5s' } as React.CSSProperties}
              onClick={() => triggerIconPop('ic6')}
            >
              <i>
                <svg viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
              </i>
            </span>
          </div>
          <div className="w">
            <h2>Your next resume starts with four questions</h2>
            <p>Pick a role, pick a template, and see your ATS score as you write.</p>
            <div className="qs">
              <a className="q4" href="#how">
                <span className="qi">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
                  </svg>
                </span>
                Method
              </a>
              <a className="q4" href="#how">
                <span className="qi">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
                  </svg>
                </span>
                Role
              </a>
              <a className="q4" href="#how">
                <span className="qi">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 17l6-6 4 4 8-8" />
                    <path d="M15 7h6v6" />
                  </svg>
                </span>
                Experience
              </a>
              <a className="q4" href="#how">
                <span className="qi">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3l9 5-9 5-9-5z" />
                    <path d="M3 13l9 5 9-5" />
                  </svg>
                </span>
                Template
              </a>
            </div>
            <Link className="btn" href="/create">
              Build my resume
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <RxFooter />
    </div>
  );
}
