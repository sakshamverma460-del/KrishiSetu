import React, { useState } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { SMSNotificationBanner } from './components/SMSNotificationBanner';
import { FarmerAuthModal } from './components/FarmerAuthModal';
import { LandingPage } from './pages/LandingPage';
import { FarmerDashboard } from './pages/farmer/FarmerDashboard';
import { BookSlot } from './pages/farmer/BookSlot';
import { LiveQueueTracker } from './pages/farmer/LiveQueueTracker';
import { PaymentTracker } from './pages/farmer/PaymentTracker';
import { CentreDashboard } from './pages/centre/CentreDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { PhoneCall, ShieldCheck, Heart, Sparkles, Building2 } from 'lucide-react';

function AppContent() {
  const [activeTab, selectTab] = useState(() => location.hash === '#mandis' ? 'book_slot' : location.hash === '#demo' ? 'payment_status' : 'landing');
  const setActiveTab = tab => {
    if (['#mandis','#demo'].includes(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    selectTab(tab);
    window.scrollTo(0, 0);
  };
  React.useEffect(() => {
    const navigate = () => { window.scrollTo(0,0); selectTab(location.hash === '#mandis' ? 'book_slot' : location.hash === '#demo' ? 'payment_status' : 'landing'); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const [selectedTokenForQueue, setSelectedTokenForQueue] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('register'); // 'register' | 'login' | 'officer'
  const { lang, t } = useLanguage();

  const openAuthModal = (mode = 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="app-container">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        openAuthModal={openAuthModal} 
      />
      <SMSNotificationBanner />

      <main className="main-content" data-page={activeTab}>
        {activeTab === 'landing' && (
          <LandingPage 
            setActiveTab={setActiveTab} 
            openAuthModal={openAuthModal} 
          />
        )}
        {activeTab === 'farmer_dashboard' && (
          <FarmerDashboard 
            setActiveTab={setActiveTab} 
            setSelectedTokenForQueue={setSelectedTokenForQueue} 
          />
        )}
        {activeTab === 'book_slot' && <BookSlot setActiveTab={setActiveTab} openAuthModal={openAuthModal} />}
        {activeTab === 'live_queue' && <LiveQueueTracker openAuthModal={openAuthModal} preSelectedToken={selectedTokenForQueue} />}
        {activeTab === 'payment_status' && <PaymentTracker setActiveTab={setActiveTab} openAuthModal={openAuthModal} />}
        {activeTab === 'centre_desk' && <CentreDashboard />}
        {activeTab === 'admin_analytics' && <AdminDashboard />}
      </main>

      {/* Farmer Auth & Registration Modal */}
      {authModalOpen && (
        <FarmerAuthModal 
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={(loggedInUser) => {
            if (loggedInUser?.role === 'centre_officer') {
              setActiveTab('centre_desk');
            } else if (loggedInUser?.role === 'admin') {
              setActiveTab('admin_analytics');
            } else {
              if (!['book_slot','payment_status'].includes(activeTab)) setActiveTab('farmer_dashboard');
            }
          }}
        />
      )}

      {/* Footer */}
      <footer style={{
        background: 'var(--leaf)',
        color: '#c7ded4',
        padding: '28px 16px 20px',
        borderTop: '1px solid #165749',
        fontSize: '0.85rem'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Top Row: Helpdesk Support & Toll-Free Phone */}
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            gap: '16px', 
            borderBottom: '1px solid #165749',
            paddingBottom: '18px' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ 
                width: '42px', 
                height: '42px', 
                borderRadius: '12px', 
                background: '#166534', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: '#ffce69'
              }}>
                <PhoneCall size={20} />
              </div>
              <div>
                <div style={{ color: '#f8fafc', fontWeight: '800', fontSize: '0.98rem' }}>
                  {lang === 'hi' ? 'किसान मंडी सहायता केंद्र एवं हेल्पडेस्क' : 'Kisan Mandi Helpdesk & Support'}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#c7ded4' }}>
                  {lang === 'hi' ? 'स्लॉट बुकिंग, कतार या भुगतान संबंधी समस्या हेतु निःशुल्क संपर्क' : 'Toll-free assistance for slot booking, token queue & DBT payment'}
                </div>
              </div>
            </div>

            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              background: '#165749',
              padding: '8px 18px', 
              borderRadius: '10px', 
              border: '1px solid #334155' 
            }}>
              <div>
                <div style={{ fontSize: '0.68rem', color: '#c7ded4', textTransform: 'uppercase', fontWeight: '700' }}>
                  {lang === 'hi' ? 'टोल-फ्री हेल्पलाइन' : 'Toll-Free Helpline'}
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: '900', color: '#ffce69' }}>
                  1800-180-1551
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Copyright & Project Info */}
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            gap: '12px', 
            fontSize: '0.78rem' 
          }}>
            <div>
              <strong style={{ color: '#ffffff' }}>{t.appTitle}</strong> — {t.portalSub}
            </div>
            <div style={{ color: '#b8d3c7' }}>
              © 2026 {t.appTitle} • {lang === 'hi' ? 'सर्वाधिकार सुरक्षित' : 'All Rights Reserved'}
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}
