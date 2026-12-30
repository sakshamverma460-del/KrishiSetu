import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, ArrowLeft, ArrowDown } from 'lucide-react';

export const FlowPipelineBanner = () => {
  const { lang } = useLanguage();

  const allSteps = [
    {
      num: 1,
      id: 'reg',
      titleEn: 'FARMER REGISTRATION',
      titleHi: '1. किसान पंजीकरण',
      bg: '#4ade80',
      color: '#052e16'
    },
    {
      num: 2,
      id: 'slot',
      titleEn: 'SMART SLOT BOOKING',
      titleHi: '2. स्मार्ट स्लॉट बुकिंग',
      bg: '#38bdf8',
      color: '#082f49'
    },
    {
      num: 3,
      id: 'token',
      titleEn: 'DIGITAL TOKEN + QR',
      titleHi: '3. डिजिटल टोकन + क्यूआर',
      bg: '#fb923c',
      color: '#431407'
    },
    {
      num: 4,
      id: 'queue',
      titleEn: 'LIVE QUEUE & ETA',
      titleHi: '4. लाइव कतार एवं ईटीए',
      bg: '#a855f7',
      color: '#3b0764'
    },
    {
      num: 5,
      id: 'weigh',
      titleEn: 'WEIGHMENT + QUALITY',
      titleHi: '5. तौल एवं गुणवत्ता जांच',
      bg: '#38bdf8',
      color: '#082f49'
    },
    {
      num: 6,
      id: 'procure',
      titleEn: 'PROCUREMENT CONFIRMATION',
      titleHi: '6. खरीद पुष्टि एवं जे-फॉर्म',
      bg: '#84cc16',
      color: '#1a2e05'
    },
    {
      num: 7,
      id: 'track',
      titleEn: 'PAYMENT STATUS TRACKING',
      titleHi: '7. भुगतान स्थिति ट्रैकिंग',
      bg: '#ec4899',
      color: '#500724'
    },
    {
      num: 8,
      id: 'paid',
      titleEn: 'PAYMENT COMPLETED (DBT)',
      titleHi: '8. बैंक भुगतान पूर्ण (DBT)',
      bg: '#eab308',
      color: '#422006'
    }
  ];

  const row1Steps = allSteps.slice(0, 4);
  const row2Steps = [allSteps[7], allSteps[6], allSteps[5], allSteps[4]];

  return (
    <div className="card pipeline-card" style={{ padding: '24px', background: '#ffffff', border: '2px solid #cbd5e1', boxShadow: 'var(--shadow-md)', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ textAlign: 'center', marginBottom: '18px' }}>
        <h3 style={{ fontSize: 'clamp(1rem, 4vw, 1.25rem)', fontWeight: '900', color: '#0f172a', margin: 0 }}>
          {lang === 'hi' ? 'स्मार्ट किसान खरीद एवं कतार प्रबंधन प्रणाली (8-चरणीय प्रक्रिया)' : 'Smart Farmer Procurement & Queue Management Workflow (8-Step Pipeline)'}
        </h3>
        <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px' }}>
          {lang === 'hi' ? 'स्लॉट बुकिंग से लेकर बैंक खाते में डीबीटी भुगतान तक की संपूर्ण पारदर्शी कार्यप्रणाली' : 'End-to-end transparent workflow from slot booking to direct DBT bank credit'}
        </p>
      </div>

      {/* DESKTOP / TABLET LOOP VIEW (Screens > 768px) */}
      <div className="desktop-pipeline-container">
        {/* Row 1: Steps 1 -> 2 -> 3 -> 4 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '14px' }}>
          {row1Steps.map((s, idx) => (
            <React.Fragment key={s.id}>
              <div
                style={{
                  flex: '1 1 0',
                  minWidth: '130px',
                  background: s.bg,
                  color: s.color,
                  padding: '12px 8px',
                  borderRadius: '12px',
                  fontWeight: '900',
                  fontSize: '0.82rem',
                  textAlign: 'center',
                  boxShadow: '0 3px 6px -1px rgba(0,0,0,0.08)',
                  userSelect: 'none',
                  border: 'none',
                  textTransform: 'uppercase',
                  letterSpacing: '0.2px'
                }}
              >
                {lang === 'hi' ? s.titleHi : `${s.num}. ${s.titleEn}`}
              </div>
              {idx < row1Steps.length - 1 && (
                <ArrowRight size={18} color="#64748b" style={{ flexShrink: 0 }} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Connecting Turn Arrow from Step 4 down to Step 5 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '40px', margin: '-4px 0' }}>
          <span style={{ fontSize: '1.2rem', color: '#94a3b8' }}>↓</span>
        </div>

        {/* Row 2: Steps 8 <- 7 <- 6 <- 5 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          {row2Steps.map((s, idx) => (
            <React.Fragment key={s.id}>
              <div
                style={{
                  flex: '1 1 0',
                  minWidth: '130px',
                  background: s.bg,
                  color: s.color,
                  padding: '12px 8px',
                  borderRadius: '12px',
                  fontWeight: '900',
                  fontSize: '0.82rem',
                  textAlign: 'center',
                  boxShadow: '0 3px 6px -1px rgba(0,0,0,0.08)',
                  userSelect: 'none',
                  border: 'none',
                  textTransform: 'uppercase',
                  letterSpacing: '0.2px'
                }}
              >
                {lang === 'hi' ? s.titleHi : `${s.num}. ${s.titleEn}`}
              </div>
              {idx < row2Steps.length - 1 && (
                <ArrowLeft size={18} color="#64748b" style={{ flexShrink: 0 }} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* MOBILE VERTICAL FLOW VIEW (Screens <= 768px) */}
      <div className="mobile-pipeline-container">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {allSteps.map((s, idx) => (
            <React.Fragment key={s.id}>
              <div
                style={{
                  width: '100%',
                  background: s.bg,
                  color: s.color,
                  padding: '12px 14px',
                  borderRadius: '10px',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                  userSelect: 'none'
                }}
              >
                <span>{lang === 'hi' ? s.titleHi : `${s.num}. ${s.titleEn}`}</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.7, fontWeight: '700' }}>✓</span>
              </div>
              {idx < allSteps.length - 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', margin: '-4px 0' }}>
                  <ArrowDown size={14} color="#94a3b8" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

