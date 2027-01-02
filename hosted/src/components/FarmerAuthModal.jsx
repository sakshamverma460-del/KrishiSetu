import {db,profile} from '../api/apiClient'
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { 
  Mail,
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
 const [loading,setLoading]=useState(false),[errorMsg,setErrorMsg]=useState(''),[result,setResult]=useState(null)
 const hi=lang==='hi'
 const [cooldown,setCooldown] = useState(false)
 useEffect(() => {
   if (!cooldown) return
   const timer = setTimeout(() => setCooldown(false), 60000)
   return () => clearTimeout(timer)
 }, [cooldown])
 const notice = React.useRef(null)
 useEffect(() => {
   if (errorMsg || result) {
     notice.current?.focus({preventScroll:true})
     notice.current?.scrollIntoView({block:'center'})
   }
 }, [errorMsg,result])
 function switchMode(next) {
   if (loading) return
   setErrorMsg('')
   setResult(null)
   setMode(next)
 }
 async function submit(e){
  e.preventDefault()
  if (loading || (mode === 'register' && cooldown)) return
  setLoading(true);setErrorMsg('');setResult(null)
  try{
   const credentials={email:email.trim(),password}
   const {data,error}=mode==='register'?await db.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+'/',data:{full_name:fullName.trim()}}}):await db.auth.signInWithPassword(credentials)
   if(error)throw error
   if (mode === 'register') {
     setPassword('')
     if (!data.session) {
       setResult({step:'verify'})
       return
     }
     let account
     try { account = await profile() } catch { /* Account exists even when the profile cannot load. */ }
     setResult({step:account ? 'ready' : 'retry', account})
     return
   }
   if (!data.session) throw Error(hi ? 'फिर से लॉग इन करें।' : 'Please sign in again.')
   const user=await profile()
   if(!user)throw Error('Please sign in again')
   onSuccess?.(user);onClose()
   } catch (err) {
    if (mode === 'register' && (err.code === 'over_email_send_rate_limit' || /email rate limit exceeded/i.test(err.message))) {
      setCooldown(true)
      setErrorMsg(hi
        ? 'ईमेल भेजने की सीमा पूरी हो गई है। पंजीकरण की पुष्टि नहीं हुई। पहले अपने इनबॉक्स और स्पैम में पुराना लिंक देखें। खाता पहले से है तो लॉग इन करें। वरना बाद में फिर कोशिश करें।'
        : 'Email limit reached. Registration is unconfirmed. Check your inbox and spam for an earlier link. If you already have an account, log in. Otherwise, try again later.')
    } else {
      setErrorMsg(err.message)
    }
  } finally { setLoading(false) }
 }
 const fields=<div className="form-grid-2">
 <label className="form-label">{hi?'ईमेल':'Email'}<input className="form-input" autoComplete="email" required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label className="form-label">{hi?'पासवर्ड (कम से कम 8 अक्षर)':'Password (8+ characters)'}<input className="form-input" autoComplete={mode==='register'?'new-password':'current-password'} required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label></div>

 if (result) {
   const verified = result.step !== 'verify'
   const proceed = () => {
     if (result.account) {
       onSuccess?.(result.account)
       onClose()
     } else switchMode('login')
   }
   return (
     <div className="modal-overlay">
       <section className="modal-content auth-panel auth-result" role="dialog" aria-modal="true" aria-labelledby="registration-title">
         <button className="modal-close-btn" aria-label={hi?'बंद करें':'Close'} onClick={onClose}><X size={20}/></button>
         <div className="auth-heading" ref={notice} tabIndex={-1} role="status">
           {verified ? <CheckCircle2 size={40}/> : <Mail size={40}/>}
           <h2 id="registration-title">{verified
             ? (hi?'पंजीकरण सफल हुआ!':'Registration successful!')
             : (hi?'पंजीकरण का अनुरोध मिला':'Registration request received')}</h2>
         </div>
         <strong>{email.trim()}</strong>
         <p>{result.step === 'ready'
           ? (hi?'आप लॉग इन हैं। अब आगे बढ़ें।':'You’re signed in and ready to continue.')
           : result.step === 'retry'
             ? (hi?'प्रोफ़ाइल नहीं खुली। फिर से लॉग इन करें।':'Your profile could not load. Please sign in again.')
             : (hi?'ईमेल में पुष्टि लिंक खोलें, फिर लॉग इन करें। स्पैम फ़ोल्डर भी देखें। अगर खाता पहले से है, तो सीधे लॉग इन करें।':'Open the confirmation link in your email, then log in. Check spam too. If you already have an account, log in directly.')}</p>
         <button className="btn btn-primary btn-block" onClick={proceed}>{result.account ? (hi?'आगे बढ़ें':'Continue') : t.login}</button>
         {!verified && <button className="btn btn-secondary btn-block" onClick={()=>switchMode('register')}>{hi?'ईमेल बदलें':'Change email'}</button>}
       </section>
     </div>
   )
 }
 return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content auth-panel" style={{ maxWidth: '650px', maxHeight: '92vh' }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" aria-label={hi ? "बंद करें" : "Close"} onClick={onClose}>
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="auth-heading">
          <ShieldCheck size={34} />
          <h2>{t.authModalTitle}</h2>
          <span>{lang === 'hi' ? 'सुरक्षित ऑनलाइन प्रमाणीकरण' : 'Secure Online Authentication'}</span>
        </div>

        <div className="auth-tabs">
          <button 
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            disabled={loading} onClick={() => switchMode('login')}
          >
            <LogIn size={16} />
            {t.tabFarmerLogin}
          </button>

          <button 
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            disabled={loading} onClick={() => switchMode('register')}
          >
            <UserPlus size={16} />
            {t.tabFarmerRegister}
          </button>

          <button 
            type="button"
            className={`btn btn-sm ${mode === 'officer' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            disabled={loading} onClick={() => switchMode('officer')}
          >
            <Building2 size={16} />
            {t.tabOfficerLogin}
          </button>
        </div>

        {errorMsg && (
          <div ref={notice} role="alert" tabIndex={-1} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', background: '#fef2f2', padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem', border: '1px solid #fecaca' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{errorMsg}</div>
          </div>
        )}

 <p className="auth-note">{hi?'प्रदर्शन हेतु। असली बैंक या आधार विवरण न भरें। भुगतान केवल सिमुलेशन है।':'Prototype. Do not enter real banking or Aadhaar details. Payments are simulated.'}</p>
 {mode!=='register'&&<div><form onSubmit={submit}>{fields}
 <button className="btn btn-primary btn-lg btn-block" disabled={loading}>{loading?t.loading:t.login}</button></form>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button 
                type="button" 
                style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '700', textDecoration: 'underline' }}
                disabled={loading} onClick={() => switchMode('register')}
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

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading || cooldown}>
              <CheckCircle2 size={18} />
              {loading ? t.loading : cooldown ? (hi ? 'कृपया प्रतीक्षा करें' : 'Please wait') : hi ? 'पंजीकरण करें' : 'Register'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '14px' }}>
              <button 
                type="button" 
                style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '700', textDecoration: 'underline' }}
                disabled={loading} onClick={() => switchMode('login')}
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
