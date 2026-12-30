import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, socket } from '../../api/apiClient';
import confetti from 'canvas-confetti';
import { 
  BarChart3, 
  Users, 
  Building2, 
  CreditCard, 
  TrendingDown, 
  ShieldCheck, 
  Send, 
  CheckCircle, 
  Scale, 
  AlertTriangle,
  RefreshCw,
  PlusCircle,
  Trash2,
  Wheat,
  UserCheck,
  MapPin,
  Clock,
  Layers
} from 'lucide-react';
import { UP_DISTRICTS, UP_STATE } from '../../data/upDistricts';

export const AdminDashboard = () => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const [analyticsData, setAnalyticsData] = useState(null);
  const [paymentsList, setPaymentsList] = useState([]);
  const [selectedPaymentIds, setSelectedPaymentIds] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // overview | mandis | commodities | officers | dbt
  const [loading, setLoading] = useState(true);
  const [disbursing, setDisbursing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Mandi Centres State
  const [centresList, setCentresList] = useState([]);
  const [newMandiName, setNewMandiName] = useState('');
  const [newMandiDistrict, setNewMandiDistrict] = useState('Hapur');
  const [newMandiState, setNewMandiState] = useState('Uttar Pradesh');
  const [newMandiAddress, setNewMandiAddress] = useState('');
  const [newMandiPhone, setNewMandiPhone] = useState('1800-180-1551');
  const [newMandiCounters, setNewMandiCounters] = useState(4);
  const [newMandiCapacity, setNewMandiCapacity] = useState(2500);

  // 2. Commodities / MSP State
  const [commoditiesList, setCommoditiesList] = useState([]);
  const [newCropNameEn, setNewCropNameEn] = useState('');
  const [newCropNameHi, setNewCropNameHi] = useState('');
  const [newCropCategory, setNewCropCategory] = useState('Cereal');
  const [newCropMsp, setNewCropMsp] = useState('');
  const [newCropMoisture, setNewCropMoisture] = useState(12.0);
  const [newCropSeason, setNewCropSeason] = useState('Rabi 2026');

  // 3. Officers & Staff State
  const [officersList, setOfficersList] = useState([]);
  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerMobile, setNewOfficerMobile] = useState('');
  const [newOfficerRole, setNewOfficerRole] = useState('centre_officer');
  const [newOfficerCentreId, setNewOfficerCentreId] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    const [statsRes, paymentsRes, centresRes, commRes, usersRes] = await Promise.all([
      apiRequest('/analytics/dashboard'),
      apiRequest('/payments/all?limit=30'),
      apiRequest('/centres'),
      apiRequest('/centres/commodities'),
      apiRequest('/auth/users')
    ]);

    if (statsRes.success) {
      setAnalyticsData(statsRes);
    }
    if (paymentsRes.success && paymentsRes.payments) {
      setPaymentsList(paymentsRes.payments);
    }
    if (centresRes.success && centresRes.centres) {
      setCentresList(centresRes.centres);
      if (centresRes.centres.length > 0 && !newOfficerCentreId) {
        setNewOfficerCentreId(centresRes.centres[0].id.toString());
      }
    }
    if (commRes.success && commRes.commodities) {
      setCommoditiesList(commRes.commodities);
    }
    if (usersRes.success && usersRes.users) {
      setOfficersList(usersRes.users.filter(u => ['centre_officer', 'admin'].includes(u.role)));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();

    socket.on('procurement_completed', fetchDashboardData);
    socket.on('payments_disbursed', fetchDashboardData);

    return () => {
      socket.off('procurement_completed');
      socket.off('payments_disbursed');
    };
  }, []);

  // Handler: Add New Mandi Centre
  const handleAddMandi = async (e) => {
    e.preventDefault();
    if (!newMandiName || !newMandiDistrict) {
      setErrorMsg(lang === 'hi' ? 'कृपया मंडी का नाम एवं जिला दर्ज करें' : 'Please enter Mandi name and district');
      return;
    }
    const res = await apiRequest('/centres', 'POST', {
      centre_name: newMandiName,
      district: newMandiDistrict,
      state: newMandiState,
      address: newMandiAddress || `${newMandiName}, ${newMandiDistrict}`,
      contact_phone: newMandiPhone,
      total_counters: Number(newMandiCounters),
      max_daily_capacity_qtl: Number(newMandiCapacity)
    });
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? `मंडी केंद्र '${newMandiName}' डेटाबेस में सफलतापूर्वक जोड़ा गया!` : `Mandi '${newMandiName}' added to database successfully!`);
      setNewMandiName('');
      setNewMandiAddress('');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(res.message || 'Failed to add Mandi');
    }
  };

  // Handler: Delete Mandi
  const handleDeleteMandi = async (id) => {
    if (!window.confirm(lang === 'hi' ? 'क्या आप इस मंडी केंद्र को हटाना चाहते हैं?' : 'Are you sure you want to delete this Mandi Centre?')) return;
    const res = await apiRequest(`/centres/${id}`, 'DELETE');
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? 'मंडी केंद्र हटाया गया' : 'Mandi Centre deleted');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Handler: Add New Crop & MSP
  const handleAddCommodity = async (e) => {
    e.preventDefault();
    if (!newCropNameEn || !newCropMsp) {
      setErrorMsg(lang === 'hi' ? 'कृपया फसल का नाम और MSP दर दर्ज करें' : 'Please enter crop name and MSP rate');
      return;
    }
    const res = await apiRequest('/centres/commodities', 'POST', {
      name_en: newCropNameEn,
      name_hi: newCropNameHi || newCropNameEn,
      category: newCropCategory,
      msp_per_quintal: Number(newCropMsp),
      max_moisture_limit_pct: Number(newCropMoisture),
      season: newCropSeason
    });
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? `फसल '${newCropNameEn}' का समर्थन मूल्य ₹${newCropMsp}/Qtl डेटाबेस में जोड़ा गया!` : `Crop '${newCropNameEn}' with MSP ₹${newCropMsp}/Qtl added to database!`);
      setNewCropNameEn('');
      setNewCropNameHi('');
      setNewCropMsp('');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(res.message || 'Failed to add commodity');
    }
  };

  // Handler: Delete Commodity
  const handleDeleteCommodity = async (id) => {
    if (!window.confirm(lang === 'hi' ? 'क्या आप इस फसल MSP रिकॉर्ड को हटाना चाहते हैं?' : 'Are you sure you want to delete this commodity record?')) return;
    const res = await apiRequest(`/centres/commodities/${id}`, 'DELETE');
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? 'फसल रिकॉर्ड हटाया गया' : 'Commodity record deleted');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Handler: Create Officer & Allot Mandi
  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    if (!newOfficerName || !newOfficerMobile) {
      setErrorMsg(lang === 'hi' ? 'कृपया अधिकारी का नाम एवं मोबाइल नंबर दर्ज करें' : 'Please enter officer name and mobile number');
      return;
    }
    const res = await apiRequest('/auth/create-officer', 'POST', {
      full_name: newOfficerName,
      mobile_number: newOfficerMobile,
      role: newOfficerRole,
      assigned_centre_id: Number(newOfficerCentreId) || null
    });
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? `अधिकारी '${newOfficerName}' को मंडी केंद्र सफलतापूर्वक आवंटित किया गया!` : `Officer '${newOfficerName}' created & Mandi allotted successfully!`);
      setNewOfficerName('');
      setNewOfficerMobile('');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(res.message || 'Failed to create officer');
    }
  };

  // Handler: Delete Officer
  const handleDeleteUser = async (id) => {
    if (!window.confirm(lang === 'hi' ? 'क्या आप इस अधिकारी को हटाना चाहते हैं?' : 'Are you sure you want to delete this officer profile?')) return;
    const res = await apiRequest(`/auth/users/${id}`, 'DELETE');
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? 'अधिकारी प्रोफाइल हटाया गया' : 'Officer profile deleted');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Handle Single / Batch DBT Payment Release
  const handleDisbursePayments = async () => {
    if (selectedPaymentIds.length === 0) {
      alert(lang === 'hi' ? 'कृपया भुगतान जारी करने हेतु कम से कम एक रिकॉर्ड चुनें' : 'Please select at least one record for DBT release');
      return;
    }

    setDisbursing(true);
    const res = await apiRequest('/payments/disburse', 'POST', {
      payment_ids: selectedPaymentIds
    });
    setDisbursing(false);

    if (res.success) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
      setSuccessMsg(t.disburseSuccessMsg);
      setSelectedPaymentIds([]);
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  };

  // Handler: Sanction Single Payment (Step 3)
  const handleSanctionPayment = async (paymentId) => {
    const res = await apiRequest('/payments/sanction', 'POST', {
      payment_ids: [paymentId]
    });
    if (res.success) {
      setSuccessMsg(lang === 'hi' ? 'ट्रेजरी / विभाग द्वारा प्रत्यक्ष लाभ अंतरण (DBT) आदेश स्वीकृत हुआ (चरण 3 पूर्ण)' : 'Treasury DBT Order Sanctioned Successfully (Step 3 Complete)');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Handler: Disburse Single Payment (Step 4)
  const handleDisburseSingle = async (paymentId) => {
    setDisbursing(true);
    const res = await apiRequest('/payments/disburse', 'POST', {
      payment_ids: [paymentId]
    });
    setDisbursing(false);
    if (res.success) {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      setSuccessMsg(lang === 'hi' ? 'डीबीटी राशि बैंक खाते में सफलतापूर्वक अंतरित (चरण 4 पूर्ण)' : 'DBT Payout Transferred to Bank Account Successfully (Step 4 Complete)');
      fetchDashboardData();
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  };

  const toggleSelectPayment = (id) => {
    setSelectedPaymentIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const selectAllPending = () => {
    const pending = paymentsList.filter(p => p.payment_status !== 'PAID_TO_BANK').map(p => p.id);
    setSelectedPaymentIds(pending);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <BarChart3 size={28} color="#15803d" />
            {t.adminTitle}
          </h1>
          <p className="page-subtitle">{t.adminSubtitle}</p>
        </div>

        <button className="btn btn-secondary" onClick={fetchDashboardData}>
          <RefreshCw size={16} />
          {lang === 'hi' ? 'रिफ्रेश' : 'Refresh'}
        </button>
      </div>

      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#dcfce7', color: '#14532d', padding: '16px 20px', borderRadius: '12px', fontWeight: '700', border: '1px solid #86efac' }}>
          <CheckCircle size={22} color="#16a34a" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', color: '#dc2626', padding: '16px 20px', borderRadius: '12px', fontWeight: '700', border: '1px solid #fecaca' }}>
          <AlertTriangle size={22} color="#dc2626" />
          {errorMsg}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-title">{t.totalFarmersReg}</div>
            <div className="kpi-value">{analyticsData?.kpis?.total_farmers || 5}</div>
            <div className="kpi-subtext">{lang === 'hi' ? 'डेटाबेस में पंजीकृत' : 'Registered in MySQL'}</div>
          </div>
          <div className="kpi-icon-box">
            <Users size={24} />
          </div>
        </div>

        <div className="kpi-card success">
          <div>
            <div className="kpi-title">{t.totalProcuredMT}</div>
            <div className="kpi-value" style={{ color: '#15803d' }}>
              {analyticsData?.kpis?.total_procured_metric_tons || '10.50'} MT
            </div>
            <div className="kpi-subtext">
              {analyticsData?.kpis?.total_procured_quintals || '105.00'} Quintals
            </div>
          </div>
          <div className="kpi-icon-box">
            <Scale size={24} />
          </div>
        </div>

        <div className="kpi-card success">
          <div>
            <div className="kpi-title">{lang === 'hi' ? 'कुल अंतरित राशि (DBT)' : 'Total Disbursed (DBT)'}</div>
            <div className="kpi-value" style={{ color: '#15803d' }}>
              ₹{Number(analyticsData?.kpis?.total_dbt_disbursed || 0).toLocaleString('en-IN')}
            </div>
            <div className="kpi-subtext">
              {analyticsData?.kpis?.paid_farmers_count || 1} {lang === 'hi' ? 'किसानों के खाते में जमा' : 'Farmers credited'}
            </div>
          </div>
          <div className="kpi-icon-box">
            <CreditCard size={24} />
          </div>
        </div>

        <div className="kpi-card info">
          <div>
            <div className="kpi-title">{lang === 'hi' ? 'सक्रिय मंडी केंद्र' : 'Active Mandi Centres'}</div>
            <div className="kpi-value" style={{ color: '#0284c7' }}>{centresList.length}</div>
            <div className="kpi-subtext">
              {officersList.length} {lang === 'hi' ? 'अधिकृत अधिकारी' : 'Authorized Officers'}
            </div>
          </div>
          <div className="kpi-icon-box" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <Building2 size={24} />
          </div>
        </div>
      </div>

      {/* Navigation Tabs - Full Control Options */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px', flexWrap: 'wrap' }}>
        <button 
          className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setActiveTab('overview'); setErrorMsg(''); }}
        >
          <BarChart3 size={16} />
          {t.tabOverview}
        </button>
        <button 
          className={`btn ${activeTab === 'mandis' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setActiveTab('mandis'); setErrorMsg(''); }}
        >
          <Building2 size={16} />
          {lang === 'hi' ? 'मंडी केंद्र प्रबंधन' : 'Mandi Centres'} ({centresList.length})
        </button>
        <button 
          className={`btn ${activeTab === 'commodities' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setActiveTab('commodities'); setErrorMsg(''); }}
        >
          <Wheat size={16} />
          {lang === 'hi' ? 'फसल MSP दरें' : 'Crop MSP Rates'} ({commoditiesList.length})
        </button>
        <button 
          className={`btn ${activeTab === 'officers' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setActiveTab('officers'); setErrorMsg(''); }}
        >
          <UserCheck size={16} />
          {lang === 'hi' ? 'मंडी अधिकारी आवंटन' : 'Officers & Allotment'} ({officersList.length})
        </button>
        <button 
          className={`btn ${activeTab === 'dbt' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setActiveTab('dbt'); setErrorMsg(''); }}
        >
          <CreditCard size={16} />
          {t.tabDisbursement}
        </button>
      </div>

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Commodity Breakdown Table */}
          <div className="card" style={{ padding: '20px' }}>
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>
                <Wheat size={18} color="#15803d" />
                {lang === 'hi' ? 'फसल अनुसार कुल खरीद एवं समर्थन मूल्य' : 'Commodity Procurement & MSP Distribution'}
              </div>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t.cropLabel}</th>
                    <th>{t.mspLabel}</th>
                    <th>{lang === 'hi' ? 'मात्रा (क्विंटल)' : 'Volume (Qtl)'}</th>
                    <th>{lang === 'hi' ? 'कुल मूल्य (₹)' : 'Value (₹)'}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData?.commodityBreakdown?.map((c) => (
                    <tr key={c.name_en}>
                      <td><strong>{lang === 'hi' ? c.name_hi : c.name_en}</strong></td>
                      <td>₹{c.msp_per_quintal}/Qtl</td>
                      <td>{c.total_procured_qtl} Qtl</td>
                      <td>₹{Number(c.total_value).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Time Reduction Card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, #064e3b, #0f766e)', color: 'white', padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '16px' }}>
              {lang === 'hi' ? 'कतार एवं प्रतीक्षा समय में क्रांतिकारी सुधार' : 'Zero-Congestion Mandi Transformation'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: 'rgba(255,255,255,0.12)', padding: '14px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.75rem', color: '#fca5a5', textTransform: 'uppercase', fontWeight: '700' }}>
                  {lang === 'hi' ? 'पारंपरिक अनियंत्रित प्रणाली (बिना स्लॉट)' : 'Traditional Unscheduled Procurement'}
                </span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', margin: '2px 0' }}>
                  6.8 {lang === 'hi' ? 'घंटे औसत प्रतीक्षा' : 'Hours Avg Waiting'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#e2e8f0' }}>
                  {lang === 'hi' ? 'अत्यधिक जाम, रात्रि विश्राम, अनिश्चित खरीद' : 'Night stays, heavy Mandi congestion & uncertainty'}
                </div>
              </div>

              <div style={{ background: 'rgba(34, 197, 94, 0.25)', border: '1.5px solid #22c55e', padding: '14px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.75rem', color: '#86efac', textTransform: 'uppercase', fontWeight: '700' }}>
                  {lang === 'hi' ? 'कृषिसेतु स्मार्ट स्लॉट एवं लाइव कतार प्रणाली' : 'KrishiSetu Smart Queue Engine'}
                </span>
                <div style={{ fontSize: '1.4rem', fontWeight: '900', color: '#fef08a', margin: '2px 0' }}>
                  22.5 {lang === 'hi' ? 'मिनट औसत प्रतीक्षा' : 'Minutes Avg Waiting'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#dcfce7' }}>
                  {lang === 'hi' ? 'निश्चित 2 घंटे की समय सीमा, घर बैठे लाइव कतार व त्वरित भुगतान' : 'Guaranteed time windows, live ETA & instant DBT transfer'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANDI CENTRES MANAGEMENT (Add / Delete / Manage Mandis in MySQL) */}
      {activeTab === 'mandis' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
          {/* List of Mandis */}
          <div className="card" style={{ padding: '20px' }}>
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>
                <Building2 size={18} color="#15803d" />
                {lang === 'hi' ? 'डेटाबेस में सक्रिय मंडी केंद्र' : 'Active Mandi Centres in Database'}
              </div>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t.mandiLabel}</th>
                    <th>{t.districtLabel}</th>
                    <th>{lang === 'hi' ? 'काउंटर' : 'Counters'}</th>
                    <th>{lang === 'hi' ? 'दैनिक क्षमता' : 'Daily Cap'}</th>
                    <th>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {centresList.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.centre_name}</strong>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{c.address}</div>
                      </td>
                      <td>{c.district}, {c.state}</td>
                      <td>{c.total_counters}</td>
                      <td>{c.max_daily_capacity_qtl} Qtl</td>
                      <td>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          style={{ color: '#dc2626', borderColor: '#fca5a5', padding: '4px 8px' }}
                          onClick={() => handleDeleteMandi(c.id)}
                          title="Delete Mandi"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form to Add New Mandi */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <PlusCircle size={20} />
              {lang === 'hi' ? 'नया मंडी केंद्र जोड़ें' : 'Add New Mandi Centre'}
            </h3>
            <form onSubmit={handleAddMandi} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'मंडी केंद्र का नाम *' : 'Mandi Centre Name *'}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Meerut Kisan Mandi"
                  value={newMandiName}
                  onChange={(e) => setNewMandiName(e.target.value)}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'उत्तर प्रदेश का जिला *' : 'UP District *'}</label>
                  <select 
                    className="form-select"
                    value={newMandiDistrict}
                    onChange={(e) => setNewMandiDistrict(e.target.value)}
                    required
                  >
                    {UP_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'राज्य (State)' : 'State'}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value="Uttar Pradesh"
                    disabled
                    style={{ background: '#f8fafc', fontWeight: '700', color: '#15803d' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'मंडी का पूरा पता' : 'Full Address'}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Garh Road, Meerut Bypass"
                  value={newMandiAddress}
                  onChange={(e) => setNewMandiAddress(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'काउंटर संख्या' : 'Total Counters'}</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={newMandiCounters}
                    onChange={(e) => setNewMandiCounters(e.target.value)}
                    min="1"
                    max="20"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'दैनिक क्षमता (क्विंटल)' : 'Daily Capacity (Qtl)'}</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={newMandiCapacity}
                    onChange={(e) => setNewMandiCapacity(e.target.value)}
                    min="100"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block">
                <PlusCircle size={18} />
                {lang === 'hi' ? 'डेटाबेस में मंडी सेव करें' : 'Save Mandi to Database'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: COMMODITIES & MSP RATES MANAGEMENT */}
      {activeTab === 'commodities' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
          {/* List of Commodities */}
          <div className="card" style={{ padding: '20px' }}>
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>
                <Wheat size={18} color="#15803d" />
                {lang === 'hi' ? 'डेटाबेस में फसलें एवं समर्थन मूल्य (MSP दरें)' : 'Active Crops & MSP Rates in Database'}
              </div>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t.cropLabel}</th>
                    <th>{lang === 'hi' ? 'श्रेणी' : 'Category'}</th>
                    <th>{t.mspLabel}</th>
                    <th>{lang === 'hi' ? 'नमी सीमा' : 'Max Moisture'}</th>
                    <th>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {commoditiesList.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.name_en}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#166534' }}>{c.name_hi}</div>
                      </td>
                      <td><span className="status-badge booked">{c.category}</span></td>
                      <td><strong style={{ color: '#15803d' }}>₹{Number(c.msp_per_quintal).toLocaleString('en-IN')}/Qtl</strong></td>
                      <td>≤ {c.max_moisture_limit_pct}%</td>
                      <td>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          style={{ color: '#dc2626', borderColor: '#fca5a5', padding: '4px 8px' }}
                          onClick={() => handleDeleteCommodity(c.id)}
                          title="Delete Crop"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form to Add New Crop & Set MSP */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <PlusCircle size={20} />
              {lang === 'hi' ? 'नई फसल जोड़ें एवं MSP दर निर्धारित करें' : 'Add New Crop & Set MSP Rate'}
            </h3>
            <form onSubmit={handleAddCommodity} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'फसल का नाम (English) *' : 'Crop Name (English) *'}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Mustard (Sarson)"
                    value={newCropNameEn}
                    onChange={(e) => setNewCropNameEn(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'फसल का नाम (हिन्दी)' : 'Crop Name (Hindi)'}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="उदा. सरसों (Sarson)"
                    value={newCropNameHi}
                    onChange={(e) => setNewCropNameHi(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'MSP दर (₹ प्रति क्विंटल) *' : 'MSP Rate (₹/Quintal) *'}</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    placeholder="e.g. 5650"
                    value={newCropMsp}
                    onChange={(e) => setNewCropMsp(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'श्रेणी (Category)' : 'Category'}</label>
                  <select 
                    className="form-select" 
                    value={newCropCategory} 
                    onChange={(e) => setNewCropCategory(e.target.value)}
                  >
                    <option value="Cereal">Cereal (अनाज)</option>
                    <option value="Pulse">Pulse (दलहन)</option>
                    <option value="Oilseed">Oilseed (तिलहन)</option>
                    <option value="Commercial">Commercial (व्यावसायिक)</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'अधिकतम नमी सीमा (%)' : 'Max Moisture Limit (%)'}</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    value={newCropMoisture}
                    onChange={(e) => setNewCropMoisture(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'सीजन (Season)' : 'Season'}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newCropSeason}
                    onChange={(e) => setNewCropSeason(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block">
                <PlusCircle size={18} />
                {lang === 'hi' ? 'डेटाबेस में फसल MSP सेव करें' : 'Save Crop & MSP to Database'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: OFFICERS & MANDI ALLOTMENT MANAGEMENT */}
      {activeTab === 'officers' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
          {/* List of Officers */}
          <div className="card" style={{ padding: '20px' }}>
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>
                <UserCheck size={18} color="#15803d" />
                {lang === 'hi' ? 'डेटाबेस में अधिकृत मंडी अधिकारी एवं आवंटित केंद्र' : 'Mandi Officers & Assigned Centres'}
              </div>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{lang === 'hi' ? 'अधिकारी का नाम' : 'Officer Name'}</th>
                    <th>{lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile'}</th>
                    <th>{lang === 'hi' ? 'रोल' : 'Role'}</th>
                    <th>{lang === 'hi' ? 'आवंटित मंडी केंद्र' : 'Allotted Mandi'}</th>
                    <th>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {officersList.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <strong>{o.role === 'admin' ? '🏛️' : '🏢'} {o.full_name}</strong>
                      </td>
                      <td>{o.mobile_number}</td>
                      <td>
                        <span className={`status-badge ${o.role === 'admin' ? 'in-inspection' : 'checked-in'}`}>
                          {o.role === 'admin' ? 'System Admin' : 'Mandi Officer'}
                        </span>
                      </td>
                      <td>
                        {o.assigned_centre_name ? (
                          <strong style={{ color: '#15803d', fontSize: '0.85rem' }}>
                            {o.assigned_centre_name}
                          </strong>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.78rem' }}>
                            {o.role === 'admin' ? 'All Mandis (Super Admin)' : 'Not Assigned'}
                          </span>
                        )}
                      </td>
                      <td>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          style={{ color: '#dc2626', borderColor: '#fca5a5', padding: '4px 8px' }}
                          onClick={() => handleDeleteUser(o.id)}
                          title="Delete User"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form to Create Officer & Allot Mandi */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <UserCheck size={20} />
              {lang === 'hi' ? 'नया अधिकारी बनाएं एवं मंडी आवंटित करें' : 'Create Officer & Allot Mandi'}
            </h3>
            <form onSubmit={handleCreateOfficer} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'अधिकारी का पूरा नाम *' : 'Officer Full Name *'}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Vikas Singh"
                  value={newOfficerName}
                  onChange={(e) => setNewOfficerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? '10 अंकों का मोबाइल नंबर *' : '10-Digit Mobile Number *'}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. 9834567891"
                  value={newOfficerMobile}
                  onChange={(e) => setNewOfficerMobile(e.target.value)}
                  maxLength="10"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'रोल (Role)' : 'Role'}</label>
                <select 
                  className="form-select" 
                  value={newOfficerRole} 
                  onChange={(e) => setNewOfficerRole(e.target.value)}
                >
                  <option value="centre_officer">{lang === 'hi' ? 'मंडी अधिकारी (Mandi Officer)' : 'Mandi Procurement Officer'}</option>
                  <option value="admin">{lang === 'hi' ? 'सिस्टम एडमिन (System Admin)' : 'System Administrator'}</option>
                </select>
              </div>

              {newOfficerRole === 'centre_officer' && (
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'आवंटित मंडी केंद्र (Allotted Mandi) *' : 'Allotted Mandi Centre *'}</label>
                  <select 
                    className="form-select" 
                    value={newOfficerCentreId} 
                    onChange={(e) => setNewOfficerCentreId(e.target.value)}
                    required
                  >
                    {centresList.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.centre_name} ({c.district})
                      </option>
                    ))}
                  </select>
                  <small style={{ color: '#15803d', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                    {lang === 'hi' ? 'इस अधिकारी के लॉगिन करने पर केवल यही मंडी संचालित होगी।' : 'When this officer signs in, they will strictly operate this specific Mandi.'}
                  </small>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block">
                <UserCheck size={18} />
                {lang === 'hi' ? 'अधिकारी बनाएं एवं मंडी आवंटन सेव करें' : 'Create Officer & Save Mandi Allotment'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: DBT BATCH PAYMENT DISBURSEMENT */}
      {activeTab === 'dbt' && (
        <div className="card" style={{ padding: '20px' }}>
          <div className="card-header">
            <div>
              <div className="card-title" style={{ fontSize: '1.05rem' }}>
                <CreditCard size={20} color="#15803d" />
                {lang === 'hi' ? 'प्रत्यक्ष लाभ अंतरण (DBT) भुगतान कंसोल' : 'Direct Benefit Transfer (DBT) Payout Console'}
              </div>
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                {lang === 'hi' ? 'सत्यापित खरीद रसीदों के लिए सीधे बैंक खाते में भुगतान जारी करें।' : 'Batch release MSP payments directly to farmers\' bank accounts.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-secondary btn-sm" onClick={selectAllPending}>
                {lang === 'hi' ? 'सभी लंबित चुनें' : 'Select All Pending'}
              </button>
              <button 
                className="btn btn-primary" 
                disabled={selectedPaymentIds.length === 0 || disbursing}
                onClick={handleDisbursePayments}
              >
                <Send size={16} />
                {disbursing ? t.loading : `${t.btnDisburseSelected} (${selectedPaymentIds.length})`}
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>{t.jformNumberLabel}</th>
                  <th>{t.farmerNameLabel}</th>
                  <th>{t.bankNameLabel} & {t.accountNumberLabel}</th>
                  <th>{t.totalPayableLabel}</th>
                  <th>{t.utrNumberLabel}</th>
                  <th>{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
                  <th>{lang === 'hi' ? 'डीबीटी कार्रवाई' : 'DBT Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {paymentsList.map((p) => {
                  const isPaid = p.payment_status === 'PAID_TO_BANK';
                  const isSanctioned = p.payment_status === 'SANCTIONED_BY_TREASURY';
                  return (
                    <tr key={p.id} style={{ background: selectedPaymentIds.includes(p.id) ? '#f0fdf4' : undefined }}>
                      <td>
                        {!isPaid && (
                          <input 
                            type="checkbox" 
                            checked={selectedPaymentIds.includes(p.id)}
                            onChange={() => toggleSelectPayment(p.id)}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                          />
                        )}
                      </td>
                      <td>
                        <strong style={{ color: '#0f766e' }}>{p.receipt_number}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>
                          {p.token_number} • {p.net_quantity_qtl} Qtl {p.crop_name_en}
                        </span>
                      </td>
                      <td>
                        <strong>{p.farmer_name}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>{p.farmer_mobile}</span>
                      </td>
                      <td>
                        <div>{p.bank_name}</div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.account_number_masked} ({p.ifsc_code})</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: '1rem', color: '#15803d' }}>
                          ₹{Number(p.net_payable_amount || p.amount).toLocaleString('en-IN')}
                        </strong>
                      </td>
                      <td>
                        {isPaid ? (
                          <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#15803d', fontWeight: '700' }}>
                            {p.utr_number}
                          </span>
                        ) : (
                          <span style={{ color: '#d97706', fontSize: '0.8rem' }}>
                            {isSanctioned ? (lang === 'hi' ? 'ट्रेजरी स्वीकृत' : 'Sanctioned') : (lang === 'hi' ? 'सत्यापित' : 'Mandi Verified')}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${isPaid ? 'procured' : isSanctioned ? 'booked' : 'checked-in'}`}>
                          {isPaid ? (lang === 'hi' ? 'खाते में जमा' : 'Paid to Bank') : isSanctioned ? (lang === 'hi' ? 'ट्रेजरी स्वीकृत' : 'Sanctioned') : (lang === 'hi' ? 'मंडी सत्यापित' : 'Mandi Verified')}
                        </span>
                      </td>
                      <td>
                        {isPaid ? (
                          <span style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle size={14} color="#16a34a" /> {lang === 'hi' ? 'भुगतान पूर्ण' : 'Credited'}
                          </span>
                        ) : (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {!isSanctioned && (
                              <button 
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                onClick={() => handleSanctionPayment(p.id)}
                                title="Step 3: Sanction by Treasury"
                              >
                                {lang === 'hi' ? 'ट्रेजरी स्वीकृति (Step 3)' : 'Sanction (Step 3)'}
                              </button>
                            )}
                            <button 
                              className="btn btn-primary btn-sm"
                              style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#15803d' }}
                              onClick={() => handleDisburseSingle(p.id)}
                              disabled={disbursing}
                              title="Step 4: Release DBT Transfer to Bank"
                            >
                              <Send size={12} />
                              {lang === 'hi' ? 'बैंक में DBT भेजें (Step 4)' : 'Disburse DBT (Step 4)'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
