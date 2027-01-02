import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/apiClient';
import { FlowPipelineBanner } from '../components/FlowPipelineBanner';
import { 
  Tractor, 
  CalendarPlus, 
  Radio, 
  CreditCard, 
  Building2, 
  BarChart3, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  UserPlus, 
  LogIn, 
  Wheat, 
  PhoneCall, 
  CheckCircle, 
  FileText, 
  Search, 
  Scale, 
  TrendingDown, 
  FlaskConical, 
  Smartphone
} from 'lucide-react';

export const LandingPage = ({ setActiveTab, openAuthModal }) => {
  const { lang, t } = useLanguage();
  const { user, role } = useAuth();
  const [commodities, setCommodities] = useState([]);
  const [farmerTokens, setFarmerTokens] = useState([]);
  const [analyticsKpis, setAnalyticsKpis] = useState(null);

  // Public quick status search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Fetch commodities & role data on mount
  useEffect(() => {
    const fetchCommodities = async () => {
      const res = await apiRequest('/centres/commodities');
      if (res.success && res.commodities) {
        setCommodities(res.commodities);
      }
    };
    fetchCommodities();

    // If farmer is logged in, fetch their bookings
    if (user && role === 'farmer') {
      const fetchTokens = async () => {
        const res = await apiRequest('/tokens/my-tokens');
        if (res.success && res.tokens) {
          setFarmerTokens(res.tokens);
        }
      };
      fetchTokens();
    }

    // If admin or officer is logged in, fetch KPIs
    if (user && (role === 'admin' || role === 'centre_officer')) {
      const fetchKpis = async () => {
        const res = await apiRequest('/analytics/dashboard');
        if (res.success && res.kpis) {
          setAnalyticsKpis(res.kpis);
        }
      };
      fetchKpis();
    }
  }, [user, role]);

  // Handle public token/payment search
  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) {
      setSearchError(lang === 'hi' ? 'कृपया टोकन नंबर या 10 अंकों का मोबाइल नंबर दर्ज करें' : 'Please enter a token number or 10-digit mobile number');
      return;
    }

    setIsSearching(true);
    setSearchError('');
    setSearchResults(null);

    const res = await apiRequest(`/tokens/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setIsSearching(false);

    if (res.success && res.tokens && res.tokens.length > 0) {
      setSearchResults(res.tokens);
    } else {
      setSearchError(lang === 'hi' ? 'कोई टोकन या भुगतान रिकॉर्ड नहीं मिला। कृपया पुनः जांचें।' : 'No records found for this query. Please verify and try again.');
    }
  };

  // Active farmer token if any
  const activeFarmerToken = farmerTokens.find(t => t.status !== 'PROCURED' && t.status !== 'CANCELLED') || farmerTokens[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', boxSizing: 'border-box' }}>
      
      {/* 1. ROLE-AWARE TOP HERO & CONTROL SECTION */}
      
      {/* CASE A: LOGGED IN AS FARMER */}
      {user && role === 'farmer' ? (
        <section style={{
          background: 'linear-gradient(135deg, #14532d 0%, #15803d 50%, #166534 100%)',
          borderRadius: '20px',
          padding: 'clamp(20px, 4vw, 36px) clamp(16px, 4vw, 32px)',
          color: 'white',
          boxShadow: '0 15px 25px -5px rgba(20, 83, 45, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ maxWidth: '650px', flex: '1 1 280px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(6px)',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.78rem',
                fontWeight: '700',
                marginBottom: '10px'
              }}>
                <CheckCircle size={14} color="#86efac" />
                {lang === 'hi' ? 'सत्यापित किसान प्रोफ़ाइल' : 'Verified Farmer Profile'}
                <span style={{ opacity: 0.7 }}>•</span>
                <span>{user.village_address || user.district || 'Karnal'}</span>
              </div>

              <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.2rem)', fontWeight: '900', lineHeight: '1.2', marginBottom: '8px' }}>
                {lang === 'hi' ? `नमस्ते, ${user.full_name}` : `Welcome, ${user.full_name}`}
              </h1>

              <p style={{ fontSize: 'clamp(0.85rem, 2vw, 0.95rem)', color: '#dcfce7', lineHeight: '1.5' }}>
                {lang === 'hi' 
                  ? `आपका पंजीकृत जिला: ${user.district || 'हापुड़'}, उत्तर प्रदेश। यहाँ से आप अपनी उपज बेचने हेतु स्लॉट बुक कर सकते हैं, लाइव कतार देख सकते हैं और सीधे बैंक खाते में भुगतान की स्थिति जांच सकते हैं।` 
                  : `Your registered location: ${user.district || 'Hapur'}, ${user.state || 'Uttar Pradesh'}. Book your procurement slots, track real-time queue position, and monitor DBT bank payouts.`}
              </p>
            </div>

            {/* Farmer Quick Stat Pill */}
            <div style={{
              background: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.25)',
              borderRadius: '16px',
              padding: '16px 20px',
              textAlign: 'center',
              flex: '1 1 140px',
              maxWidth: '220px'
            }}>
              <div style={{ fontSize: '0.75rem', color: '#a7f3d0', textTransform: 'uppercase', fontWeight: '700' }}>
                {lang === 'hi' ? 'सक्रिय टोकन' : 'Active Passes'}
              </div>
              <div style={{ fontSize: 'clamp(1.8rem, 4vw, 2.2rem)', fontWeight: '900', color: '#ffffff', margin: '2px 0' }}>
                {farmerTokens.filter(t => t.status !== 'PROCURED').length}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#dcfce7' }}>
                {farmerTokens.length} {lang === 'hi' ? 'कुल बुकिंग' : 'Total Bookings'}
              </div>
            </div>
          </div>

          {/* 4 Big Action Cards for Farmer */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px'
          }}>
            <button
              onClick={() => setActiveTab('book_slot')}
              style={{
                background: '#ffffff',
                color: '#14532d',
                border: 'none',
                borderRadius: '14px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '0.92rem',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                textAlign: 'left'
              }}
            >
              <div style={{ background: '#dcfce7', padding: '8px', borderRadius: '10px', color: '#15803d' }}>
                <CalendarPlus size={20} />
              </div>
              <div>
                <div>{lang === 'hi' ? 'स्लॉट बुक करें' : 'Book New Slot'}</div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '500' }}>{lang === 'hi' ? '2 घंटे का निश्चित समय' : 'Guaranteed window'}</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('farmer_dashboard')}
              style={{
                background: '#ffffff',
                color: '#14532d',
                border: 'none',
                borderRadius: '14px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '0.92rem',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                textAlign: 'left'
              }}
            >
              <div style={{ background: '#fef3c7', padding: '8px', borderRadius: '10px', color: '#b45309' }}>
                <Tractor size={20} />
              </div>
              <div>
                <div>{lang === 'hi' ? 'मेरे टोकन व पास' : 'My QR Passes'}</div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '500' }}>{lang === 'hi' ? 'गेट चेक-इन पर्ची' : 'Entry gate slips'}</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('live_queue')}
              style={{
                background: '#ffffff',
                color: '#14532d',
                border: 'none',
                borderRadius: '14px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '0.92rem',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                textAlign: 'left'
              }}
            >
              <div style={{ background: '#fee2e2', padding: '8px', borderRadius: '10px', color: '#dc2626' }}>
                <Radio size={20} />
              </div>
              <div>
                <div>{lang === 'hi' ? 'लाइव कतार एवं समय' : 'Live Queue & ETA'}</div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '500' }}>{lang === 'hi' ? 'रियल-टाइम काउंटर स्थिति' : 'Live counter updates'}</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('payment_status')}
              style={{
                background: '#ffffff',
                color: '#14532d',
                border: 'none',
                borderRadius: '14px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '0.92rem',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                textAlign: 'left'
              }}
            >
              <div style={{ background: '#e0f2fe', padding: '8px', borderRadius: '10px', color: '#0284c7' }}>
                <CreditCard size={20} />
              </div>
              <div>
                <div>{lang === 'hi' ? 'बैंक भुगतान व जे-फॉर्म' : 'DBT Payments & J-Form'}</div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '500' }}>{lang === 'hi' ? 'सीधा खाता अंतरण' : 'Direct bank payout'}</div>
              </div>
            </button>
          </div>

          {/* Active Booking Live Status Box */}
          {activeFarmerToken && (
            <div style={{
              background: 'rgba(0, 0, 0, 0.22)',
              borderRadius: '14px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              border: '1px solid rgba(255, 255, 255, 0.15)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="status-badge" style={{ 
                  background: activeFarmerToken.status === 'PROCURED' ? '#22c55e' : '#f59e0b',
                  color: '#ffffff',
                  fontWeight: '800',
                  padding: '4px 10px',
                  borderRadius: '6px'
                }}>
                  {activeFarmerToken.status}
                </span>
                <div>
                  <strong style={{ fontSize: '1rem', color: '#ffffff' }}>
                    {activeFarmerToken.token_number}
                  </strong>
                  <span style={{ color: '#a7f3d0', fontSize: '0.84rem', marginLeft: '6px' }}>
                    • {activeFarmerToken.centre_name} • {lang === 'hi' ? activeFarmerToken.crop_name_hi : activeFarmerToken.crop_name_en} ({activeFarmerToken.estimated_quantity_qtl} Qtl)
                  </span>
                  <div style={{ fontSize: '0.78rem', color: '#d1fae5', marginTop: '2px' }}>
                    {lang === 'hi' ? 'तारीख व समय:' : 'Slot:'} <strong>{activeFarmerToken.slot_date} ({activeFarmerToken.slot_time_window})</strong> • {lang === 'hi' ? 'काउंटर:' : 'Counter:'} <strong>#{activeFarmerToken.assigned_counter}</strong>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-sm"
                  style={{ background: '#22c55e', color: '#064e3b', fontWeight: '800' }}
                  onClick={() => setActiveTab('live_queue')}
                >
                  <Radio size={14} />
                  {lang === 'hi' ? 'लाइव कतार' : 'Live Queue'}
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
                  onClick={() => setActiveTab('farmer_dashboard')}
                >
                  {lang === 'hi' ? 'पास विवरण' : 'Pass'}
                </button>
              </div>
            </div>
          )}
        </section>
      ) : user && (role === 'centre_officer' || role === 'admin') ? (
        
        /* CASE B: LOGGED IN AS ADMIN / MANDI OFFICER */
        <section style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          borderRadius: '20px',
          padding: 'clamp(20px, 4vw, 36px) clamp(16px, 4vw, 32px)',
          color: 'white',
          boxShadow: '0 15px 25px -5px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ maxWidth: '650px', flex: '1 1 280px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(59, 130, 246, 0.2)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                color: '#93c5fd',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.78rem',
                fontWeight: '700',
                marginBottom: '10px'
              }}>
                <ShieldCheck size={14} />
                {role === 'admin' ? '🏛️ Administrator Command Console' : '🏢 Mandi Officer Desk'}
              </div>

              <h1 style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: '900', margin: 0, lineHeight: '1.2' }}>
                {lang === 'hi' ? `प्रशासनिक परिचालन पोर्टल: ${user.full_name}` : `Operational Control Console: ${user.full_name}`}
              </h1>

              <p style={{ fontSize: 'clamp(0.82rem, 2vw, 0.92rem)', color: '#94a3b8', marginTop: '6px', lineHeight: '1.5' }}>
                {lang === 'hi' 
                  ? 'गेट क्यूआर चेक-इन, अनाज गुणवत्ता जांच, डिजिटल धर्मकांटा तौल, जे-फॉर्म जारी करना और डीबीटी भुगतान की लाइव निगरानी।' 
                  : 'Manage gate check-in, grain moisture grading, weighbridge records, and batch DBT payout disbursement.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary"
                style={{ background: '#15803d', color: 'white', fontWeight: '800' }}
                onClick={() => setActiveTab('centre_desk')}
              >
                <Building2 size={18} />
                {t.navCentreDesk}
              </button>

              <button 
                className="btn btn-primary"
                style={{ background: '#0284c7', color: 'white', fontWeight: '800' }}
                onClick={() => setActiveTab('admin_analytics')}
              >
                <BarChart3 size={18} />
                {t.navAdmin}
              </button>
            </div>
          </div>

          {/* ADMIN-ONLY EXECUTIVE KPIS */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
            marginTop: '4px'
          }}>
            {/* 1. Today's Arrivals */}
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '16px 18px',
              borderLeft: '5px solid #15803d',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {t.adminArrivals}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0f172a', margin: '2px 0' }}>
                  {analyticsKpis?.total_tokens_today || 128} {lang === 'hi' ? 'टोकन' : 'Tokens'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: '600' }}>
                  98.2% {lang === 'hi' ? 'समय पर आगमन' : 'On-time reporting'}
                </div>
              </div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
                <Tractor size={22} />
              </div>
            </div>

            {/* 2. Total Grain Procured */}
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '16px 18px',
              borderLeft: '5px solid #f59e0b',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {t.adminProcured}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0f172a', margin: '2px 0' }}>
                  {analyticsKpis?.total_procured_quintals || '4,850.00'} Qtl
                </div>
                <div style={{ fontSize: '0.75rem', color: '#b45309', fontWeight: '600' }}>
                  {lang === 'hi' ? 'गेहूं एवं सरसों खरीद' : 'Wheat & Mustard 2026'}
                </div>
              </div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b45309' }}>
                <Scale size={22} />
              </div>
            </div>

            {/* 3. TOTAL DBT DISBURSED */}
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '16px 18px',
              borderLeft: '5px solid #0284c7',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {lang === 'hi' ? 'कुल अंतरित राशि (DBT)' : 'TOTAL DBT DISBURSED'}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0284c7', margin: '2px 0' }}>
                  ₹{Number(analyticsKpis?.total_dbt_disbursed || 14820000).toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>
                  {t.adminDisbursedCardSub}
                </div>
              </div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
                <CreditCard size={22} />
              </div>
            </div>

            {/* 4. Avg Wait Time Reduction */}
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '16px 18px',
              borderLeft: '5px solid #8b5cf6',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {t.adminWaitRed}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#7c3aed', margin: '2px 0' }}>
                  94.5%
                </div>
                <div style={{ fontSize: '0.75rem', color: '#7c3aed', fontWeight: '600' }}>
                  {lang === 'hi' ? 'औसत 22 मिनट (पहले: 6.8 घंटे)' : 'Avg 22 mins (was 6.8h)'}
                </div>
              </div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#ede9fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed' }}>
                <TrendingDown size={22} />
              </div>
            </div>
          </div>
        </section>
      ) : (

        /* CASE C: GUEST / PUBLIC HOME (Before Login) */
        <section style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #14532d 50%, #065f46 100%)',
          borderRadius: '20px',
          padding: 'clamp(20px, 4vw, 40px) clamp(16px, 4vw, 32px)',
          color: 'white',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div style={{ maxWidth: '850px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              padding: '4px 12px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: '700',
              marginBottom: '14px'
            }}>
              <ShieldCheck size={14} color="#86efac" />
              {t.sihBadge} • {t.govMinistry}
            </div>

            <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.3rem)', fontWeight: '900', lineHeight: '1.2', marginBottom: '12px', letterSpacing: '-0.5px' }}>
              {t.heroTitle}
            </h1>

            <p style={{ fontSize: 'clamp(0.85rem, 2vw, 1rem)', color: '#dcfce7', lineHeight: '1.6', marginBottom: '20px' }}>
              {t.heroSubtitle}
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary"
                style={{ background: '#22c55e', color: '#064e3b', fontWeight: '900', padding: '12px 18px' }}
                onClick={() => openAuthModal('register')}
              >
                <UserPlus size={18} />
                {t.navRegister}
              </button>

              <button 
                className="btn btn-secondary"
                style={{ background: 'rgba(255,255,255,0.18)', color: 'white', border: '1px solid rgba(255,255,255,0.35)', padding: '12px 18px' }}
                onClick={() => openAuthModal('login')}
              >
                <LogIn size={18} />
                {t.login}
              </button>

              <button 
                className="btn btn-secondary"
                style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '12px 18px' }}
                onClick={() => setActiveTab('payment_status')}
              >
                <CreditCard size={18} color="#fde047" />
                {t.btnTrackPayment}
              </button>
              <a href="#mandis" className="btn btn-secondary" style={{background:'#fef3c7',color:'#14532d',padding:'12px 18px'}}>
                <CalendarPlus size={18} />{lang === 'hi' ? 'मंडी के स्लॉट देखें' : 'Compare mandi slots'}
              </a>
            </div>
          </div>

          {/* Quick Search Widget for Public / Farmers */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1.5px solid rgba(255, 255, 255, 0.25)',
            borderRadius: '16px',
            padding: '16px 18px',
            marginTop: '4px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <div style={{ fontSize: '0.92rem', fontWeight: '800', color: '#ffffff', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={16} color="#86efac" />
              {t.quickSearchTitle}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#dcfce7', marginBottom: '10px' }}>
              {t.quickSearchSub}
            </div>

            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
              <input
                type="text"
                placeholder={lang === 'hi' ? 'टोकन नंबर (उदा. TK-2026-0801) या मोबाइल नंबर' : 'Enter Token ID (e.g. TK-2026-0801) or Mobile Number'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: '1 1 200px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#0f172a',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  boxSizing: 'border-box'
                }}
              />
              <button
                type="submit"
                disabled={isSearching}
                className="btn btn-primary"
                style={{ background: '#22c55e', color: '#064e3b', fontWeight: '800', padding: '10px 18px' }}
              >
                {isSearching ? t.loading : t.quickSearchBtn}
              </button>
            </form>

            {searchError && (
              <div style={{ marginTop: '10px', color: '#fca5a5', fontSize: '0.85rem', fontWeight: '600' }}>
                ⚠️ {searchError}
              </div>
            )}

            {/* Quick Search Result Cards */}
            {searchResults && searchResults.length > 0 && (
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {searchResults.map((tk) => (
                  <div key={tk.id} style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    padding: '14px 18px',
                    color: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <strong style={{ fontSize: '1rem', color: '#15803d' }}>{tk.token_number}</strong>
                        <span className="status-badge" style={{
                          background: tk.status === 'PROCURED' ? '#dcfce7' : '#fef3c7',
                          color: tk.status === 'PROCURED' ? '#15803d' : '#b45309',
                          fontWeight: '700'
                        }}>
                          {tk.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '2px' }}>
                        {tk.farmer_name} • {tk.centre_name} • {lang === 'hi' ? tk.crop_name_hi : tk.crop_name_en} ({tk.estimated_quantity_qtl} Qtl)
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#0f172a', marginTop: '2px' }}>
                        {lang === 'hi' ? 'तारीख:' : 'Date:'} {tk.slot_date} ({tk.slot_time_window}) • {lang === 'hi' ? 'काउंटर:' : 'Counter:'} #{tk.assigned_counter}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => setActiveTab('live_queue')}
                      >
                        <Radio size={14} />
                        {lang === 'hi' ? 'लाइव कतार' : 'Live Queue'}
                      </button>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setActiveTab('payment_status')}
                      >
                        <CreditCard size={14} />
                        {lang === 'hi' ? 'भुगतान स्थिति' : 'Payment Status'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. 8-STEP INTERACTIVE WORKFLOW PIPELINE */}
      <FlowPipelineBanner setActiveTab={setActiveTab} openAuthModal={openAuthModal} />

      {/* 3. 2026 MSP RATES & MANDI GUIDELINES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px' }}>
        
        {/* 2026 MSP Rates Table */}
        <div className="card" style={{ padding: '20px' }}>
          <div className="card-header" style={{ marginBottom: '14px' }}>
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
                <Wheat size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>
                  {lang === 'hi' ? 'न्यूनतम समर्थन मूल्य (MSP दरें)' : 'Procurement MSP Rates'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {lang === 'hi' ? 'समर्थन मूल्य प्रति क्विंटल एवं नमी सीमा' : 'Standard support prices and moisture limits'}
                </div>
              </div>
            </div>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>{t.cropLabel}</th>
                  <th>{lang === 'hi' ? 'श्रेणी' : 'Category'}</th>
                  <th>{t.mspLabel}</th>
                  <th>{lang === 'hi' ? 'अधिकतम नमी' : 'Max Moisture'}</th>
                </tr>
              </thead>
              <tbody>
                {commodities.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong style={{ color: '#0f172a' }}>
                        {lang === 'hi' ? c.name_hi : c.name_en}
                      </strong>
                    </td>
                    <td>
                      <span className="status-badge booked">{c.category}</span>
                    </td>
                    <td>
                      <strong style={{ color: '#15803d', fontSize: '0.95rem' }}>
                        ₹{Number(c.msp_per_quintal).toLocaleString('en-IN')} / Qtl
                      </strong>
                    </td>
                    <td>
                      <span style={{ color: '#64748b', fontWeight: '600' }}>≤ {c.max_moisture_limit_pct}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Farmer Mandatory Documents Checklist Card */}
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
              <FileText size={20} />
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>
                {t.docsChecklistTitle}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {lang === 'hi' ? 'मंडी में आने से पूर्व इन दस्तावेजों की तैयारी रखें' : 'Carry these documents for hassle-free procurement'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#0f172a', fontSize: '0.88rem' }}>{t.doc1Title}</strong>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>{t.doc1Desc}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#0f172a', fontSize: '0.88rem' }}>{t.doc2Title}</strong>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>{t.doc2Desc}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#0f172a', fontSize: '0.88rem' }}>{t.doc3Title}</strong>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>{t.doc3Desc}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#0f172a', fontSize: '0.88rem' }}>{t.doc4Title}</strong>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>{t.doc4Desc}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. MANDI GUIDELINES & QUALITY COMPLIANCE */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        
        <div style={{ background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
            <Clock size={20} />
          </div>
          <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{t.rule1Title}</strong>
          <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
            {t.rule1Desc}
          </p>
        </div>

        <div style={{ background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b45309' }}>
            <Smartphone size={20} />
          </div>
          <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{t.rule2Title}</strong>
          <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
            {t.rule2Desc}
          </p>
        </div>

        <div style={{ background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#ede9fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed' }}>
            <FlaskConical size={20} />
          </div>
          <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{t.rule3Title}</strong>
          <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
            {t.rule3Desc}
          </p>
        </div>

        <div style={{ background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
            <CreditCard size={20} />
          </div>
          <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{t.rule4Title}</strong>
          <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
            {t.rule4Desc}
          </p>
        </div>

      </div>

    </div>
  );
};
