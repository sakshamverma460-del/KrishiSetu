import {db,profile} from '../api/apiClient'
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
  

 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 const [loading,setLoading]=useState(false),[errorMsg,setErrorMsg]=useState(''),[successMsg,setSuccessMsg]=useState('')
 const hi=lang==='hi'
 async function submit(e){
  e.preventDefault();setLoading(true);setErrorMsg('');setSuccessMsg('')
  try{
   const credentials={email:email.trim(),password}
   const {data,error}=mode==='register'?await db.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+'/',data:{full_name:fullName.trim()}}}):await db.auth.signInWithPassword(credentials)
   if(error)throw error
   if(!data.session){setSuccessMsg(hi?'ईमेल में लिंक से पुष्टि करें, फिर लॉग इन करें।':'Confirm the link in your email, then log in.');return}
   const user=await profile()
   if(!user)throw Error('Please sign in again')
   onSuccess?.(user);onClose()
  }catch(err){setErrorMsg(err.message)}finally{setLoading(false)}
 }
 const fields=<div className="form-grid-2">
 <label className="form-label">{hi?'ईमेल':'Email'}<input className="form-input" autoComplete="email" required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label className="form-label">{hi?'पासवर्ड (कम से कम 8 अक्षर)':'Password (8+ characters)'}<input className="form-input" autoComplete={mode==='register'?'new-password':'current-password'} required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label></div>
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
            onClick={() => { setMode('login');  setErrorMsg(''); setSuccessMsg(''); }}
          >
            <LogIn size={16} />
            {t.tabFarmerLogin}
          </button>

          <button 
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => { setMode('register');  setErrorMsg(''); setSuccessMsg(''); }}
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

 <p style={{marginBottom:14}}>{hi?'प्रदर्शन हेतु। असली बैंक या आधार विवरण न भरें। भुगतान केवल सिमुलेशन है।':'Prototype. Do not enter real banking or Aadhaar details. Payments are simulated.'}</p>
 {mode!=='register'&&<div><form onSubmit={submit}>{fields}
 <button className="btn btn-primary btn-lg btn-block" disabled={loading}>{loading?t.loading:t.login}</button></form>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button 
                type="button" 
                style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '700', textDecoration: 'underline' }}
                onClick={() => { setMode('register');  }}
              >
                {t.newFarmerPrompt}
              </button>
            </div>
          </div>
        }
        {mode === 'register' && (
          <form onSubmit={submit}>
{fields}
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
                    disabled value=""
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
                  <select className="form-select" disabled value="" onChange={(e) => setBankName(e.target.value)}>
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
                    disabled value=""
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
                  disabled value=""
                  onChange={(e) => setIfscCode(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              <CheckCircle2 size={18} />
              {loading?t.loading:hi?'पंजीकरण करें':'Register'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '14px' }}>
              <button 
                type="button" 
                style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '700', textDecoration: 'underline' }}
                onClick={() => { setMode('login');  }}
              >
                {t.alreadyRegisteredPrompt}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
