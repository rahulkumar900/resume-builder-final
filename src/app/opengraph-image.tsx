import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'ResumeBabu - 100% Free AI Resume Builder & ATS Resume Checker';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          backgroundColor: '#0b1912',
          backgroundImage:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(20, 128, 90, 0.28), rgba(11, 25, 18, 0))',
          padding: '60px 80px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: '#ffffff',
        }}
      >
        {/* Brand Header — exact match to Navbar & Footer [R]esumeBabu logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '12px',
                backgroundColor: '#f2b632',
                color: '#0f2219',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '34px',
                fontWeight: 800,
                lineHeight: 1,
                marginRight: '4px',
              }}
            >
              R
            </div>
            <span style={{ fontSize: '38px', fontWeight: 800, letterSpacing: '-0.8px', color: '#ffffff' }}>
              esumeBabu
            </span>
          </div>
          <span
            style={{
              marginLeft: '12px',
              padding: '6px 14px',
              borderRadius: '999px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34D399',
              fontSize: '14px',
              fontWeight: '600',
            }}
          >
            100% Free &amp; Open
          </span>
        </div>

        {/* Main Value Proposition */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '960px' }}>
          <h1
            style={{
              fontSize: '56px',
              lineHeight: 1.1,
              fontWeight: '800',
              letterSpacing: '-1.5px',
              margin: 0,
            }}
          >
            Build ATS-Friendly Resumes That Land Interviews.
          </h1>
          <p
            style={{
              fontSize: '24px',
              lineHeight: 1.4,
              color: '#94A3B8',
              margin: 0,
            }}
          >
            26 recruiter-ready templates, real-time A4 pagination, clean PDF export, and zero hidden paywalls.
          </p>
        </div>

        {/* Feature Badges Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            paddingTop: '28px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', color: '#E2E8F0' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>98% ATS Pass Rate</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', color: '#E2E8F0' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>No Sign-Up Required</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', color: '#E2E8F0' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Instant Vector PDF Download</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', color: '#E2E8F0' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Tested on Workday &amp; Taleo</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
