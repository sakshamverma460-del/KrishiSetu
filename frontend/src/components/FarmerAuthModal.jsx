import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { 
  UserPlus, 
  LogIn, 
  X, 
  ShieldCheck, 
  MapPin, 
  CreditCard, 
  Wheat, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  Database,
  Smartphone
} from 'lucide-react';
import { UP_DISTRICTS, UP_STATE } from '../data/upDistricts';

export const FarmerAuthModal = ({ initialMode = 'login', onClose, onSuccess }) => {
  const { lang, t } = useLanguage();
  const { login, register, fetchDatabaseUsers } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'register' | 'login' | 'officer'
  
  // Registration Form State
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [state, setState] = useState('Uttar Pradesh');
  const [district, setDistrict] = useState('Hapur');
  const [villageAddress, setVillageAddress] = useState('');
  const [pinCode, setPinCode] = useState('132001');
  
  // Bank details for DBT
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('SBIN0001245');
  
  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login Form State
  const [loginMobile, setLoginMobile] = useState('');

  // Live Database Users List from MySQL
  const [dbFarmers, setDbFarmers] = useState([]);
  const [dbOfficers, setDbOfficers] = useState([]);

  // Fetch users saved in MySQL database
  useEffect(() => {
    const loadUsers = async () => {
      const farmers = await fetchDatabaseUsers('farmer');
      const officers = await fetchDatabaseUsers();
      setDbFarmers(farmers);
      setDbOfficers(officers.filter(u => ['centre_officer', 'admin'].includes(u.role)));
    };
    loadUsers();
  }, [mode]);

  // Handle Send OTP
  const handleSendOtp = (e) => {
    e.preventDefault();
    const phone = mode === 'register' ? mobileNumber : loginMobile;
    if (!phone || phone.trim().length < 10) {
      setErrorMsg(lang === 'hi' ? 'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें' : 'Please enter a valid 10-digit mobile number');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOtpSent(true);
      setOtpValue('123456');
      setSuccessMsg(lang === 'hi' ? 'ओटीपी 123456 सत्यापन हेतु तैयार है' : 'OTP 123456 ready for verification');
    }, 400);
  };

  // Handle Complete Registration (Insert into MySQL)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !mobileNumber) {
      setErrorMsg(lang === 'hi' ? 'कृपया सभी आवश्यक फ़ील्ड भरें' : 'Please fill all required fields');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await register({
      full_name: fullName.trim(),
      mobile_number: mobileNumber.trim(),
      aadhaar_number: aadhaarNumber.trim() || 'XXXX-XXXX-9988',
      state,
      district,
      village_address: villageAddress.trim() || 'Village Area',
      pin_code: pinCode.trim() || '132001',
      bank_name: bankName,
      account_number: accountNumber.trim() || '348910023451',
      ifsc_code: ifscCode.trim() || 'SBIN0001245'
    });

    setLoading(false);

    if (res.success && res.user) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      if (onSuccess) onSuccess(res.user);
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  // Handle Farmer Login Submit (Query MySQL database)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginMobile || loginMobile.trim().length < 10) {
      setErrorMsg(lang === 'hi' ? 'कृपया 10 अंकों का मोबाइल नंबर दर्ज करें' : 'Please enter 10-digit mobile number');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await login(loginMobile.trim(), 'farmer');
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess(res.user);
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  // 1-Click Login for User fetched from MySQL
  const handleDbUserClick = async (u) => {
    setLoading(true);
    setErrorMsg('');
    const res = await login(u.mobile_number, u.role);
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess(res.user);
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '650px', maxHeight: '92vh' }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', padding: '10px', background: '#dcfce7', borderRadius: '50%', color: '#15803d', marginBottom: '8px' }}>
            <Database size={28} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '900', color: '#0f172a' }}>
            {t.authModalTitle}
          </h2>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#166534', background: '#f0fdf4', padding: '2px 10px', borderRadius: '12px', marginTop: '4px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a' }}></span>
            {lang === 'hi' ? 'सुरक्षित ऑनलाइन प्रमाणीकरण' : 'Secure Online Authentication'}
          </div>
        </div>

        {/* Tabs: Registration vs Login */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px', marginBottom: '20px' }}>
          <button 
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => { setMode('login'); setOtpSent(false); setErrorMsg(''); setSuccessMsg(''); }}
          >
            <LogIn size={16} />
            {t.tabFarmerLogin}
          </button>

          <button 
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => { setMode('register'); setOtpSent(false); setErrorMsg(''); setSuccessMsg(''); }}
          >
            <UserPlus size={16} />
            {t.tabFarmerRegister}
          </button>

          <button 
            type="button"
            className={`btn btn-sm ${mode === 'officer' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => { setMode('officer'); setErrorMsg(''); setSuccessMsg(''); }}
          >
            <Building2 size={16} />
            {t.tabOfficerLogin}
          </button>
        </div>

        {errorMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', background: '#fef2f2', padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem', border: '1px solid #fecaca' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#14532d', background: '#dcfce7', padding: '10px 14px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem' }}>
            <CheckCircle2 size={16} color="#16a34a" />
            {successMsg}
          </div>
        )}

        {/* 1. FARMER LOGIN (Query MySQL database) */}
        {mode === 'login' && (
          <div>
            <form onSubmit={otpSent ? handleLoginSubmit : handleSendOtp}>
              <div className="form-group">
                <label className="form-label">{t.mobileNumberLabel}</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder={t.mobileNumberPlaceholder}
                    maxLength="10"
                    value={loginMobile}
                    onChange={(e) => setLoginMobile(e.target.value)}
                    required
                  />
                  {!otpSent && (
                    <button type="button" className="btn btn-primary" onClick={handleSendOtp} disabled={loading}>
                      <Smartphone size={16} />
                      {t.btnSendOtp}
                    </button>
                  )}
                </div>
              </div>

              {otpSent && (
                <div className="form-group">
                  <label className="form-label">{t.otpLabel}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t.otpPlaceholder}
                    maxLength="6"
                    value={otpValue}
                    onChange={(e) => setOtpValue(e.target.value)}
                    required
                  />
                </div>
              )}

              {otpSent && (
                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                  <LogIn size={18} />
                  {loading ? t.loading : t.btnLoginWithOtp}
                </button>
              )}
            </form>

            {/* Live Database Farmers List */}
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: '800', color: '#15803d', marginBottom: '10px' }}>
                <Database size={15} />
                {lang === 'hi' ? 'डेमो उद्देश्य हेतु (क्लिक करके लॉगिन करें):' : 'For Demo Purpose (Click to sign in):'}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dbFarmers.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className="btn btn-secondary"
                    style={{ justifyContent: 'space-between', padding: '10px 14px', fontSize: '0.85rem' }}
                    onClick={() => handleDbUserClick(f)}
                  >
                    <div style={{ textAlign: 'left' }}>
                      <strong>🌾 {f.full_name}</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>
                        {f.mobile_number} • {f.district}, {f.state}
                      </span>
                    </div>
                    <span style={{ color: '#15803d', fontWeight: '800', fontSize: '0.85rem' }}>
                      {lang === 'hi' ? 'लॉगिन करें →' : 'Sign In →'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button 
                type="button" 
                style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '700', textDecoration: 'underline' }}
                onClick={() => { setMode('register'); setOtpSent(false); }}
              >
                {t.newFarmerPrompt}
              </button>
            </div>
          </div>
        )}

        {/* 2. NEW FARMER REGISTRATION (Insert into MySQL) */}
        {mode === 'register' && (
          <form onSubmit={otpSent ? handleRegisterSubmit : handleSendOtp}>
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#15803d', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <UserPlus size={18} />
                {lang === 'hi' ? '1. किसान की व्यक्तिगत जानकारी' : '1. Personal Details'}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{t.fullNameLabel} *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t.fullNamePlaceholder}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t.mobileNumberLabel} *</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder={t.mobileNumberPlaceholder}
                    maxLength="10"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{t.aadhaarNumberLabel}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t.aadhaarPlaceholder}
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t.villageTehsilLabel}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t.villagePlaceholder}
                    value={villageAddress}
                    onChange={(e) => setVillageAddress(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{lang === 'hi' ? 'उत्तर प्रदेश का जिला *' : 'UP District *'}</label>
                  <select 
                    className="form-select" 
                    value={district} 
                    onChange={(e) => setDistrict(e.target.value)}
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
            </div>

            {/* DBT Bank Account Details */}
            <div style={{ marginBottom: '18px', background: '#f0fdf4', padding: '16px', borderRadius: '12px', border: '1px solid #86efac' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#166534', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CreditCard size={18} />
                {t.dbtBankSectionTitle}
              </div>
              <p style={{ fontSize: '0.75rem', color: '#15803d', marginBottom: '12px' }}>
                {t.dbtBankNote}
              </p>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{t.bankNameLabel}</label>
                  <select className="form-select" value={bankName} onChange={(e) => setBankName(e.target.value)}>
                    <option value="State Bank of India">State Bank of India (SBI)</option>
                    <option value="Punjab National Bank">Punjab National Bank (PNB)</option>
                    <option value="Bank of Baroda">Bank of Baroda (BOB)</option>
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="Canara Bank">Canara Bank</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t.accountNumberLabel}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t.accountNumberPlaceholder}
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{t.ifscCodeLabel}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder={t.ifscPlaceholder}
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                />
              </div>
            </div>

            {otpSent && (
              <div style={{ marginBottom: '18px', background: '#fffbeb', padding: '16px', borderRadius: '12px', border: '1px solid #fde047' }}>
                <label className="form-label" style={{ color: '#854d0e' }}>{t.otpLabel} *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder={t.otpPlaceholder}
                  maxLength="6"
                  value={otpValue}
                  onChange={(e) => setOtpValue(e.target.value)}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              <CheckCircle2 size={18} />
              {loading ? t.loading : otpSent ? t.btnVerifyAndRegister : t.btnSendOtp}
            </button>

            <div style={{ textAlign: 'center', marginTop: '14px' }}>
              <button 
                type="button" 
                style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '700', textDecoration: 'underline' }}
                onClick={() => { setMode('login'); setOtpSent(false); }}
              >
                {t.alreadyRegisteredPrompt}
              </button>
            </div>
          </form>
        )}

        {/* 3. MANDI OFFICER & ADMIN LOGIN (Query MySQL database) */}
        {mode === 'officer' && (
          <div>
            <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '16px' }}>
              {lang === 'hi' ? 'डेमो उद्देश्य हेतु (अधिकारी व एडमिन प्रोफाइल):' : 'For Demo Purpose (Officer & Admin Profiles):'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {dbOfficers.map((officer) => (
                <div key={officer.id} style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{officer.role === 'admin' ? '🏛️' : '🏢'} {officer.full_name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {officer.role === 'admin' 
                          ? 'System Administrator (All Mandis)' 
                          : `Mandi: ${officer.assigned_centre_name || 'Assigned Mandi'}`} • {officer.mobile_number}
                      </div>
                    </div>
                    <button 
                      type="button" 
                      className="btn btn-primary btn-sm"
                      style={{ background: officer.role === 'admin' ? '#0f766e' : '#15803d' }}
                      onClick={() => handleDbUserClick(officer)}
                    >
                      {lang === 'hi' ? 'लॉगिन करें' : 'Sign In'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
