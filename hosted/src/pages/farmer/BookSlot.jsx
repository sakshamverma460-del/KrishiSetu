import { Trip } from '../../components/Trip'
import { MandiChoice } from '../../components/MandiChoice';
import { indiaDate } from '../../api/availability';
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/apiClient';
import { DigitalTokenModal } from '../../components/DigitalTokenModal';
import confetti from 'canvas-confetti';
import { 
  CalendarPlus, 
  MapPin, 
  Wheat, 
  Clock, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  QrCode,
  Building2
} from 'lucide-react';

export const BookSlot = ({ setActiveTab, openAuthModal }) => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();


  const [commodities, setCommodities] = useState([]);
  const [selectedCentre, setSelectedCentre] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState('');
  const [quantity, setQuantity] = useState(40);
  const [slotDate, setSlotDate] = useState(() => indiaDate());
  const [snapshot, setSnapshot] = useState(null);
  const [revision, refresh] = useState(0);
  const validDate = slotDate >= indiaDate() && slotDate <= indiaDate(31);
  const current = validDate && snapshot?.date === slotDate && snapshot.revision === revision;
  const options = current ? snapshot.options : [];
  const slots = options.find(c => String(c.id) === selectedCentre)?.slots || [];
  const hi = lang === 'hi';
  const [selectedSlotWindow, setSelectedSlotWindow] = useState('');
  const [vehicleType, setVehicleType] = useState('Tractor-Trolley');
  const [vehicleNumber, setVehicleNumber] = useState('UP 14 AB 1234');
  const loadingSlots = validDate && !current;
  const [submitting, setSubmitting] = useState(false);
  const [generatedToken, setGeneratedToken] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Mandis & Commodities on mount
  useEffect(() => {
    const fetchData = async () => {
      const [centresRes, commRes] = await Promise.all([
        apiRequest('/centres'),
        apiRequest('/centres/commodities')
      ]);

      if (centresRes.success && centresRes.centres) {

        if (centresRes.centres.length > 0) {
          setSelectedCentre(centresRes.centres[0].id.toString());
        }
      }

      if (commRes.success && commRes.commodities) {
        setCommodities(commRes.commodities);
        if (commRes.commodities.length > 0) {
          setSelectedCommodity(commRes.commodities[0].id.toString());
        }
      }
    };

    fetchData();
  }, []);

  // Compare all three centres from one board snapshot. Ignore late replies.
  useEffect(() => {
    if (!validDate || (user && user.role !== 'farmer')) return;
    let ignore = false;
    apiRequest('/centres/slots?date=' + slotDate).then(res => {
      if (ignore) return;
      const options = res.success ? res.options : [];
      setSnapshot({date: slotDate, revision, options, time: Date.now()});
    });
    return () => { ignore = true; };
  }, [slotDate, revision, validDate, user?.role]);

  useEffect(() => {
    setSelectedSlotWindow(slots.find(s => s.is_available)?.time_window || '');
  }, [selectedCentre, snapshot]);

  function changeDate(date) {
    setSelectedSlotWindow('');
    setErrorMsg('');
    setSnapshot(null);
    setSlotDate(date);
    if (date === slotDate) refresh(n => n + 1);
  }

  // Selected commodity object & estimated value
  const currentComm = commodities.find(c => c.id.toString() === selectedCommodity.toString());
  const estimatedPayout = currentComm ? (Number(quantity || 0) * Number(currentComm.msp_per_quintal)).toFixed(2) : 0;

  // Handle Form Submit
  const handleBooking = async (e) => {
    e.preventDefault();
    if (submitting || !current) return;
    if (Date.parse(slotDate + 'T' + selectedSlotWindow + ':00+05:30') <= Date.now()) {
      setErrorMsg(hi ? 'समय निकल गया। नया समय चुनें।' : 'That time has passed. Select a later slot.');
      refresh(n => n + 1);
      return;
    }
    if (!selectedCentre || !selectedCommodity || !quantity || !slotDate || !selectedSlotWindow) {
      setErrorMsg(lang === 'hi' ? 'कृपया सभी आवश्यक फ़ील्ड भरें' : 'Please fill all required booking fields');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const res = await apiRequest('/tokens/book', 'POST', {
      centre_id: Number(selectedCentre),
      commodity_id: Number(selectedCommodity),
      estimated_quantity_qtl: Number(quantity),
      slot_date: slotDate,
      slot_time_window: selectedSlotWindow,
      vehicle_number: vehicleNumber,
      vehicle_type: vehicleType
    });

    setSubmitting(false);

    if (res.success && res.token) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setGeneratedToken(res.token);
    } else {
      setErrorMsg(res.message || (lang === 'hi' ? 'स्लॉट बुकिंग विफल रही' : 'Slot booking failed'));
    }
  };

  const comparison = <>
          <label className="form-label" htmlFor="mandi-date">{t.slotDateLabel}</label>
          <input id="mandi-date" className="form-input" type="date" required
            min={indiaDate()} max={indiaDate(31)} value={slotDate} disabled={submitting}
            onChange={e => changeDate(e.target.value)} />
          <div className="mandi-actions" style={{marginTop:12}}>
            <button type="button" disabled={submitting} onClick={() => changeDate(indiaDate(1))}>
              {hi ? 'कल के स्लॉट देखें' : 'Check tomorrow'}
            </button>
            <button type="button" disabled={submitting || !validDate} onClick={() => refresh(n => n + 1)}>
              {hi ? 'फिर जाँचें' : 'Refresh'}
            </button>
            <span role="status">{!validDate ? (hi ? 'आज से अगले 31 दिनों तक की तारीख चुनें' : 'Choose today or up to 31 days ahead')
              : loadingSlots ? t.loading : !options.length ? (hi ? 'जानकारी नहीं मिली। फिर जाँचें।' : 'Unable to check slots. Please refresh.')
              : (hi ? 'अंतिम जाँच ' : 'Checked at ') + new Date(snapshot.time).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'}) + ' IST'}</span>
          </div>
          <MandiChoice options={options} selected={selectedCentre} hi={hi} disabled={submitting}
            choose={id => {if (id !== selectedCentre) {setSelectedSlotWindow('');setSelectedCentre(id);setErrorMsg('');}}} />
          {options.length > 0 && <small>{hi ? 'बुकिंग के समय उपलब्धता फिर जाँची जाएगी।' : 'Availability is checked again when you book.'}</small>}
      {options.some(c=>String(c.id)===selectedCentre) && <Trip centre={options.find(c=>String(c.id)===selectedCentre)} date={slotDate} checked={snapshot.time} hi={hi}/>}
  </>;

  if (!user) {
    return <section className="card" style={{maxWidth:900,margin:'24px auto',padding:'clamp(16px,4vw,32px)'}}>
      <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('landing')}>
        {hi ? '← होम' : '← Home'}
      </button>
      <h1 style={{fontSize:'1.6rem',color:'#14532d',margin:'20px 0 8px'}}>
        {hi ? 'मंडी के स्लॉट देखें' : 'Compare mandi slots'}
      </h1>
      <p style={{marginBottom:18,color:'#475569'}}>{hi ? 'डेमो • तारीख चुनकर तीनों मंडियों का पहला खाली समय देखें।' : 'Demo • Pick a date to compare the first available time at each mandi.'}</p>
      {comparison}
      <div className="mandi-actions" style={{marginTop:20}}>
        <button type="button" onClick={() => openAuthModal('login')}>
          {hi ? 'बुकिंग के लिए लॉगिन करें' : 'Sign in to book'}
        </button>
        <button type="button" onClick={() => openAuthModal('register')}>{t.navRegister}</button>
      </div>
    </section>;
  }

  if (user.role !== 'farmer') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '600px', margin: '40px auto' }}>
        <div style={{ background: '#e0f2fe', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#0284c7' }}>
          <Building2 size={32} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0f172a' }}>
          {lang === 'hi' ? 'अधिकारी / एडमिन पोर्टल' : 'Mandi Officer / Admin Console'}
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px', marginBottom: '24px' }}>
          {lang === 'hi'
            ? 'फसल स्लॉट बुकिंग केवल किसानों के लिए उपलब्ध है। मंडी अधिकारी काउंटर डेस्क या एडमिन एनालिटिक्स का उपयोग करें।'
            : 'Crop procurement slot booking is intended for farmers. Please navigate to the Mandi Counter Desk or Admin Analytics.'}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => setActiveTab('centre_desk')}>
            {lang === 'hi' ? 'मंडी काउंटर डेस्क खोलें' : 'Open Mandi Counter Desk'}
          </button>
          <button className="btn btn-secondary" onClick={() => setActiveTab('admin_analytics')}>
            {lang === 'hi' ? 'एडमिन एनालिटिक्स' : 'Admin Analytics'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <CalendarPlus size={28} color="#15803d" />
            {t.bookSlotTitle}
          </h1>
          <p className="page-subtitle">{t.bookSlotSubtitle}</p>
        </div>
      </div>

      <form onSubmit={handleBooking} className="card" style={{ padding: 'clamp(14px, 4vw, 32px)' }}>
        {/* Step 1: Centre Selection */}
        <div style={{ marginBottom: '28px', borderBottom: '1px solid #e2e8f0', paddingBottom: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <MapPin size={20} />
            {t.step1Title}
          </h3>
          {comparison}
        </div>

        {/* Step 2: Produce & Quantity */}
        <div style={{ marginBottom: '28px', borderBottom: '1px solid #e2e8f0', paddingBottom: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Wheat size={20} />
            {t.step2Title}
          </h3>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">{t.cropLabel}</label>
              <select 
                className="form-select" 
                value={selectedCommodity} 
                onChange={(e) => setSelectedCommodity(e.target.value)}
                required
              >
                {commodities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'hi' ? c.name_hi : c.name_en} (MSP: ₹{c.msp_per_quintal}/Qtl)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t.estimatedQuantity}</label>
              <input 
                type="number" 
                className="form-input" 
                min="1" 
                max="500" 
                value={quantity} 
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          {/* MSP Payout Highlight Card */}
          {currentComm && (
            <div style={{
              background: '#f0fdf4',
              border: '1.5px solid #86efac',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginTop: '10px'
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#166534', fontWeight: '700', textTransform: 'uppercase' }}>
                  {t.mspLabel} ({currentComm.season})
                </span>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#14532d' }}>
                  ₹{Number(currentComm.msp_per_quintal).toLocaleString('en-IN')} / Quintal
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: '#166534', fontWeight: '700', textTransform: 'uppercase' }}>
                  {t.estPayoutLabel}
                </span>
                <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#15803d' }}>
                  ₹{Number(estimatedPayout).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Date & Slot Window Selection */}
        <div style={{ marginBottom: '28px', borderBottom: '1px solid #e2e8f0', paddingBottom: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Clock size={20} />
            {t.step3Title}
          </h3>
          
          <p>{options.find(c => String(c.id) === selectedCentre)?.centre_name} · {slotDate} · IST</p>
          <label className="form-label" style={{ marginTop: '14px' }}>{t.selectSlotWindow}</label>
          {loadingSlots ? (
            <div style={{ padding: '20px', color: '#64748b' }}>{t.loading}</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '12px' }}>
              {slots.map((s) => (
                <div 
                  key={s.time_window}
                  onClick={() => s.is_available && setSelectedSlotWindow(s.time_window)}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    border: selectedSlotWindow === s.time_window ? '2px solid #15803d' : '1px solid #cbd5e1',
                    background: selectedSlotWindow === s.time_window ? '#f0fdf4' : s.is_available ? 'white' : '#f1f5f9',
                    cursor: s.is_available ? 'pointer' : 'not-allowed',
                    opacity: s.is_available ? 1 : 0.6,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{s.time_window}</strong>
                    {selectedSlotWindow === s.time_window && (
                      <CheckCircle2 size={18} color="#15803d" />
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                    <span style={{ color: '#64748b' }}>{t.capacityRemaining}:</span>
                    <strong style={{ 
                      color: s.remaining_capacity === 0 ? '#dc2626' : s.remaining_capacity <= 5 ? '#d97706' : '#15803d' 
                    }}>
                      {s.elapsed ? (hi ? 'समय बीता' : 'Elapsed') : s.remaining_capacity + ' / ' + s.max_capacity}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 4: Transport Details */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Truck size={20} />
            {t.step4Title}
          </h3>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">{t.vehicleTypeLabel}</label>
              <select 
                className="form-select" 
                value={vehicleType} 
                onChange={(e) => setVehicleType(e.target.value)}
              >
                <option value="Tractor-Trolley">{lang === 'hi' ? 'ट्रैक्टर-ट्रॉली' : 'Tractor-Trolley'}</option>
                <option value="Pickup / Bolero">{lang === 'hi' ? 'पिकअप / बोलेरो' : 'Pickup / Bolero'}</option>
                <option value="Mini Truck / Canter">{lang === 'hi' ? 'आयशर कैंटर / छोटा हाथी' : 'Mini Truck / Canter'}</option>
                <option value="Large Truck">{lang === 'hi' ? 'बड़ा ट्रक (10/12 व्हीलर)' : 'Large Commercial Truck'}</option>
                <option value="Bullock Cart">{lang === 'hi' ? 'बैलगाड़ी' : 'Bullock Cart'}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t.vehicleNumberLabel}</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. HR 05 BA 2940"
                value={vehicleNumber} 
                onChange={(e) => setVehicleNumber(e.target.value)}
              />
            </div>
          </div>
        </div>

        {errorMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', background: '#fef2f2', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
            <AlertCircle size={18} />
            {errorMsg}
          </div>
        )}

        <button 
          type="submit" 
          className="btn btn-primary btn-lg btn-block" 
          disabled={submitting || !slots.some(s => s.time_window === selectedSlotWindow && s.is_available)}
          style={{ fontSize: '1.1rem' }}
        >
          <QrCode size={22} />
          {submitting ? t.loading : t.btnConfirmBooking}
        </button>
      </form>

      {/* Generated Token Modal */}
      {generatedToken && (
        <DigitalTokenModal 
          token={generatedToken} 
          onClose={() => {
            setGeneratedToken(null);
            setActiveTab('farmer_dashboard');
          }} 
        />
      )}
    </div>
  );
};
