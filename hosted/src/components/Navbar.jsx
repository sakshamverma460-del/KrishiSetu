import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, socket } from '../api/apiClient';
import { 
  Tractor, 
  CalendarPlus, 
  QrCode, 
  Radio, 
  CreditCard, 
  Building2, 
  BarChart3, 
  Languages, 
  Bell, 
  UserPlus, 
  LogIn, 
  LogOut, 
  UserCheck, 
  ChevronDown, 
  X,
  Menu
} from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab, openAuthModal }) => {
  const { lang, toggleLanguage, t } = useLanguage();
  const { user, role, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch notifications for logged-in user
  const fetchNotifications = async () => {
    if (user?.id) {
      const res = await apiRequest(`/analytics/notifications?user_id=${user.id}`);
      if (res.success && res.notifications) {
        setNotifications(res.notifications);
      }
    } else {
      setNotifications([]);
    }
  };

  useEffect(() => {
    fetchNotifications();

    socket.on('token_called', () => fetchNotifications());
    socket.on('queue_updated', () => fetchNotifications());
    socket.on('procurement_completed', () => fetchNotifications());
    socket.on('payments_disbursed', () => fetchNotifications());

    return () => {
      socket.off('token_called');
      socket.off('queue_updated');
      socket.off('procurement_completed');
      socket.off('payments_disbursed');
    };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleNavClick = (tab) => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);

    // If not logged in and clicking protected route, open auth modal
    if (!user && (tab === 'farmer_dashboard' || tab === 'book_slot')) {
      openAuthModal('login');
      return;
    }
    if (!user && (tab === 'centre_desk' || tab === 'admin_analytics')) {
      openAuthModal('officer');
      return;
    }
    setActiveTab(tab);
  };

  return (
    <header className="navbar-wrapper">
      <div className="gov-stripe"></div>
      <div className="navbar">
        
        {/* Brand */}
        <div className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => handleNavClick('landing')}>
          <div className="brand-icon">
            <Tractor size={24} />
          </div>
          <div className="brand-text-block">
            <div className="brand-title">
              <span>{t.appTitle}</span>
              <span className="brand-badge">{t.sihBadge}</span>
            </div>
            <div className="brand-subtitle">{t.portalSub}</div>
          </div>
        </div>

        {/* Desktop Navigation Links - Strictly Filtered By Role */}
        <nav className="nav-links desktop-only-nav">
          <button 
            className={`nav-link-btn ${activeTab === 'landing' ? 'active' : ''}`}
            onClick={() => handleNavClick('landing')}
          >
            {t.navHome}
          </button>

          {/* GUEST VIEW (Not Logged In) */}
          {!user && (
            <>
              <button 
                className={`nav-link-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                onClick={() => handleNavClick('live_queue')}
              >
                <Radio size={17} color="#ef4444" />
                {t.navLiveQueue}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'payment_status' ? 'active' : ''}`}
                onClick={() => handleNavClick('payment_status')}
              >
                <CreditCard size={17} />
                {t.navPaymentStatus}
              </button>
            </>
          )}

          {/* 1. FARMER ROLE NAVIGATION (Only shown when a Farmer logs in) */}
          {user && role === 'farmer' && (
            <>
              <button 
                className={`nav-link-btn ${activeTab === 'farmer_dashboard' ? 'active' : ''}`}
                onClick={() => handleNavClick('farmer_dashboard')}
              >
                <Tractor size={17} />
                {t.navFarmer}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'book_slot' ? 'active' : ''}`}
                onClick={() => handleNavClick('book_slot')}
              >
                <CalendarPlus size={17} />
                {t.navBookSlot}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                onClick={() => handleNavClick('live_queue')}
              >
                <Radio size={17} color="#ef4444" />
                {t.navLiveQueue}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'payment_status' ? 'active' : ''}`}
                onClick={() => handleNavClick('payment_status')}
              >
                <CreditCard size={17} />
                {t.navPaymentStatus}
              </button>
            </>
          )}

          {/* 2. MANDI OFFICER ROLE NAVIGATION (Mandi Desk only) */}
          {user && role === 'centre_officer' && (
            <>
              <button 
                className={`nav-link-btn ${activeTab === 'centre_desk' ? 'active' : ''}`}
                onClick={() => handleNavClick('centre_desk')}
              >
                <Building2 size={17} color="#15803d" />
                {lang === 'hi' ? 'आवंटित मंडी डेस्क' : 'Mandi Counter Desk'}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                onClick={() => handleNavClick('live_queue')}
              >
                <Radio size={17} color="#ef4444" />
                {lang === 'hi' ? 'मंडी कतार बोर्ड' : 'Mandi Queue Board'}
              </button>
            </>
          )}

          {/* 3. SUPER ADMIN ROLE NAVIGATION (Master Management & Overview) */}
          {user && role === 'admin' && (
            <>
              <button 
                className={`nav-link-btn ${activeTab === 'admin_analytics' ? 'active' : ''}`}
                onClick={() => handleNavClick('admin_analytics')}
              >
                <BarChart3 size={17} color="#0284c7" />
                {lang === 'hi' ? 'मास्टर एडमिन पैनल' : 'Master Admin Panel'}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'centre_desk' ? 'active' : ''}`}
                onClick={() => handleNavClick('centre_desk')}
              >
                <Building2 size={17} color="#15803d" />
                {lang === 'hi' ? 'मंडी निरीक्षण डेस्क' : 'Mandi Inspection Desk'}
              </button>

              <button 
                className={`nav-link-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                onClick={() => handleNavClick('live_queue')}
              >
                <Radio size={17} color="#ef4444" />
                {lang === 'hi' ? 'लाइव कतार बोर्ड' : 'Live Queue Board'}
              </button>
            </>
          )}
        </nav>

        {/* Actions (Language Switcher, Register/Login Button, Alerts, Mobile Toggle) */}
        <div className="nav-actions">
          {/* Dynamic Language Switcher Toggle */}
          <button 
            className="lang-toggle-btn"
            onClick={toggleLanguage}
            title={lang === 'en' ? 'हिंदी में बदलें' : 'Switch to English'}
          >
            <Languages size={17} color="#15803d" />
            <span className={`lang-pill ${lang === 'en' ? 'active' : ''}`}>EN</span>
            <span className={`lang-pill ${lang === 'hi' ? 'active' : ''}`}>हिन्दी</span>
          </button>

          {/* Desktop Auth Section */}
          <div className="desktop-only-auth">
            {user ? (
              /* Logged-In User Profile Pill */
              <div style={{ position: 'relative' }}>
                <button 
                  className="btn btn-secondary btn-sm"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px', 
                    fontWeight: '700',
                    border: '1.5px solid #16a34a',
                    background: '#f0fdf4',
                    color: '#14532d'
                  }}
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                >
                  <UserCheck size={16} color="#16a34a" />
                  <span>{user.full_name?.split(' ')[0]}</span>
                  <span style={{ fontSize: '0.72rem', background: '#dcfce7', padding: '1px 6px', borderRadius: '10px' }}>
                    {user.role === 'farmer' ? t.roleFarmer : user.role === 'admin' ? t.roleAdmin : t.roleOfficer}
                  </span>
                  <ChevronDown size={14} />
                </button>

                {userDropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    width: '240px',
                    background: 'white',
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '8px',
                    zIndex: 200
                  }}>
                    <div style={{ padding: '8px 10px', borderBottom: '1px solid #e2e8f0', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '0.88rem', display: 'block', color: '#0f172a' }}>{user.full_name}</strong>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {user.mobile_number} • {user.district || 'Karnal'}
                      </span>
                    </div>

                    <button 
                      className="btn btn-secondary btn-sm btn-block" 
                      style={{ justifyContent: 'flex-start', border: 'none', color: '#dc2626' }}
                      onClick={() => { logout(); setUserDropdownOpen(false); setActiveTab('landing'); }}
                    >
                      <LogOut size={15} />
                      {t.logout}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Logged-Out Guest Actions */
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button 
                  className="btn btn-primary btn-sm"
                  style={{ background: '#22c55e', color: '#064e3b', fontWeight: '800' }}
                  onClick={() => openAuthModal('register')}
                >
                  <UserPlus size={16} />
                  {t.navRegister}
                </button>

                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => openAuthModal('login')}
                >
                  <LogIn size={16} />
                  {t.login}
                </button>
              </div>
            )}
          </div>

          {/* Alerts / Bell Button (Only when logged in) */}
          {user && (
            <button 
              className="icon-btn" 
              onClick={() => setShowNotifDrawer(!showNotifDrawer)}
              title={t.smsNotificationsTitle}
            >
              <Bell size={19} />
              {unreadCount > 0 && <span className="badge-dot"></span>}
            </button>
          )}

          {/* Mobile Hamburger Toggle Button */}
          <button 
            className="mobile-hamburger-btn icon-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} color="#0f172a" /> : <Menu size={22} color="#0f172a" />}
          </button>
        </div>
      </div>

      {/* MOBILE EXPANDABLE SLIDE-DOWN DRAWER */}
      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          {/* User Profile / Login Banner inside Mobile Menu */}
          {user ? (
            <div className="mobile-user-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
                  <UserCheck size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '0.95rem' }}>{user.full_name}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {user.mobile_number} • <span style={{ color: '#15803d', fontWeight: '700' }}>{user.role === 'farmer' ? t.roleFarmer : user.role === 'admin' ? t.roleAdmin : t.roleOfficer}</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '12px' }}>
                <button 
                  className="btn btn-secondary btn-sm btn-block" 
                  style={{ color: '#dc2626', borderColor: '#fca5a5', fontSize: '0.85rem', width: '100%', justifyContent: 'center' }}
                  onClick={() => { logout(); setMobileMenuOpen(false); setActiveTab('landing'); }}
                >
                  <LogOut size={15} />
                  {t.logout}
                </button>
              </div>
            </div>
          ) : (
            <div className="mobile-auth-actions" style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
              <button 
                className="btn btn-primary btn-block"
                style={{ background: '#22c55e', color: '#064e3b', fontWeight: '800' }}
                onClick={() => { openAuthModal('register'); setMobileMenuOpen(false); }}
              >
                <UserPlus size={18} />
                {t.navRegister}
              </button>
              <button 
                className="btn btn-secondary btn-block"
                onClick={() => { openAuthModal('login'); setMobileMenuOpen(false); }}
              >
                <LogIn size={18} />
                {t.login}
              </button>
            </div>
          )}

          {/* Navigation Links inside Mobile Drawer */}
          <div className="mobile-nav-links-list">
            <button 
              className={`mobile-nav-btn ${activeTab === 'landing' ? 'active' : ''}`}
              onClick={() => handleNavClick('landing')}
            >
              <Tractor size={18} />
              {t.navHome}
            </button>

            {!user && (
              <>
                <button 
                  className={`mobile-nav-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                  onClick={() => handleNavClick('live_queue')}
                >
                  <Radio size={18} color="#ef4444" />
                  {t.navLiveQueue}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'payment_status' ? 'active' : ''}`}
                  onClick={() => handleNavClick('payment_status')}
                >
                  <CreditCard size={18} />
                  {t.navPaymentStatus}
                </button>
              </>
            )}

            {user && role === 'farmer' && (
              <>
                <button 
                  className={`mobile-nav-btn ${activeTab === 'farmer_dashboard' ? 'active' : ''}`}
                  onClick={() => handleNavClick('farmer_dashboard')}
                >
                  <Tractor size={18} />
                  {t.navFarmer}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'book_slot' ? 'active' : ''}`}
                  onClick={() => handleNavClick('book_slot')}
                >
                  <CalendarPlus size={18} />
                  {t.navBookSlot}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                  onClick={() => handleNavClick('live_queue')}
                >
                  <Radio size={18} color="#ef4444" />
                  {t.navLiveQueue}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'payment_status' ? 'active' : ''}`}
                  onClick={() => handleNavClick('payment_status')}
                >
                  <CreditCard size={18} />
                  {t.navPaymentStatus}
                </button>
              </>
            )}

            {/* 2. MANDI OFFICER MOBILE NAV (Allotted Mandi Desk) */}
            {user && role === 'centre_officer' && (
              <>
                <button 
                  className={`mobile-nav-btn ${activeTab === 'centre_desk' ? 'active' : ''}`}
                  onClick={() => handleNavClick('centre_desk')}
                >
                  <Building2 size={18} color="#15803d" />
                  {lang === 'hi' ? 'आवंटित मंडी डेस्क' : 'Mandi Counter Desk'}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                  onClick={() => handleNavClick('live_queue')}
                >
                  <Radio size={18} color="#ef4444" />
                  {lang === 'hi' ? 'मंडी कतार बोर्ड' : 'Mandi Queue Board'}
                </button>
              </>
            )}

            {/* 3. SUPER ADMIN MOBILE NAV (Master Controls) */}
            {user && role === 'admin' && (
              <>
                <button 
                  className={`mobile-nav-btn ${activeTab === 'admin_analytics' ? 'active' : ''}`}
                  onClick={() => handleNavClick('admin_analytics')}
                >
                  <BarChart3 size={18} color="#0284c7" />
                  {lang === 'hi' ? 'मास्टर एडमिन पैनल' : 'Master Admin Panel'}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'centre_desk' ? 'active' : ''}`}
                  onClick={() => handleNavClick('centre_desk')}
                >
                  <Building2 size={18} color="#15803d" />
                  {lang === 'hi' ? 'मंडी निरीक्षण डेस्क' : 'Mandi Inspection Desk'}
                </button>

                <button 
                  className={`mobile-nav-btn ${activeTab === 'live_queue' ? 'active' : ''}`}
                  onClick={() => handleNavClick('live_queue')}
                >
                  <Radio size={18} color="#ef4444" />
                  {lang === 'hi' ? 'लाइव कतार बोर्ड' : 'Live Queue Board'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Notification Drawer Modal */}
      {showNotifDrawer && (
        <div className="modal-overlay" onClick={() => setShowNotifDrawer(false)}>
          <div className="modal-content" style={{ maxWidth: '480px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div className="card-title">
                <Bell size={20} color="#15803d" />
                {t.smsNotificationsTitle}
              </div>
              <button className="modal-close-btn" onClick={() => setShowNotifDrawer(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b' }}>
                  {t.noNotifications}
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    style={{
                      padding: '12px 14px',
                      background: n.is_read ? '#f8fafc' : '#f0fdf4',
                      border: `1px solid ${n.is_read ? '#e2e8f0' : '#86efac'}`,
                      borderRadius: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '0.88rem', color: '#14532d' }}>
                        {lang === 'hi' ? n.title_hi : n.title_en}
                      </strong>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        {new Date(n.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: '#334155', lineHeight: '1.4' }}>
                      {lang === 'hi' ? n.message_hi : n.message_en}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
