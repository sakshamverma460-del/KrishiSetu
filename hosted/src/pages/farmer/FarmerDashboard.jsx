import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/apiClient';
import { DigitalTokenModal } from '../../components/DigitalTokenModal';
import { JFormReceiptModal } from '../../components/JFormReceiptModal';
import { 
  Tractor, 
  CalendarPlus, 
  QrCode, 
  Radio, 
  CreditCard, 
  Clock, 
  CheckCircle, 
  FileText, 
  ChevronRight,
  ShieldCheck,
  Building2,
  MapPin
} from 'lucide-react';

export const FarmerDashboard = ({ setActiveTab, setSelectedTokenForQueue }) => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedToken, setSelectedToken] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchMyTokens = async () => {
    if (!user) return;
    setLoading(true);
    const res = await apiRequest('/tokens/my-tokens');
    if (res.success && res.tokens) {
      setTokens(res.tokens);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchMyTokens();
    }
  }, [user]);

  // Compute summary stats
  const activePasses = tokens.filter(t => ['BOOKED', 'CHECKED_IN', 'IN_INSPECTION', 'WEIGHED'].includes(t.status));
  const completedPasses = tokens.filter(t => t.status === 'PROCURED');
  const totalProcuredQtl = completedPasses.reduce((acc, curr) => acc + Number(curr.net_weight_quintals || curr.estimated_quantity_qtl || 0), 0);
  const totalPaid = tokens
    .filter(t => t.payment_status === 'PAID_TO_BANK')
    .reduce((acc, curr) => acc + Number(curr.net_payable_amount || 0), 0);
  const totalPending = tokens
    .filter(t => t.status === 'PROCURED' && t.payment_status !== 'PAID_TO_BANK')
    .reduce((acc, curr) => acc + Number(curr.net_payable_amount || 0), 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'BOOKED': return <span className="status-badge booked">{t.statusBooked}</span>;
      case 'CHECKED_IN': return <span className="status-badge checked-in">{t.statusCheckedIn}</span>;
      case 'IN_INSPECTION': return <span className="status-badge in-inspection">{t.statusInInspection}</span>;
      case 'WEIGHED': return <span className="status-badge weighed">{t.statusWeighed}</span>;
      case 'PROCURED': return <span className="status-badge procured">{t.statusProcured}</span>;
      default: return <span className="status-badge booked">{status}</span>;
    }
  };

  if (!user) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '600px', margin: '40px auto' }}>
        <div style={{ background: '#dcfce7', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#15803d' }}>
          <Tractor size={32} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0f172a' }}>
          {lang === 'hi' ? 'किसान पोर्टल में प्रवेश हेतु लॉगिन करें' : 'Sign In to Access Farmer Portal'}
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '8px', marginBottom: '24px' }}>
          {lang === 'hi' ? 'अपने बुक किए गए टोकन, डिजिटल क्यूआर पास और भुगतान की स्थिति देखने हेतु अपने पंजीकृत मोबाइल नंबर से लॉगिन करें।' : 'Please sign in with your registered mobile number or create a new farmer profile to view appointments and payments.'}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => setActiveTab('landing')}>
            {lang === 'hi' ? 'होम पर जाएं' : 'Go to Home'}
          </button>
        </div>
      </div>
    );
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
            ? 'आप मंडी अधिकारी / एडमिन के रूप में लॉग इन हैं। कृपया मंडी काउंटर डेस्क या एडमिन एनालिटिक्स खोलें।'
            : 'You are logged in as a Mandi Officer / System Admin. Please navigate to the Mandi Counter Desk or Admin Analytics.'}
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Profile Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #14532d, #15803d)',
        borderRadius: '20px',
        padding: '28px 32px',
        color: 'white',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', width: '60px', height: '60px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tractor size={32} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#86efac', textTransform: 'uppercase', fontWeight: '700' }}>
              {lang === 'hi' ? 'सत्यापित किसान पोर्टल' : 'Verified Farmer Profile'}
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800' }}>
              {t.welcomeFarmer}, {user?.full_name || 'Ramesh Kumar'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: '#dcfce7', marginTop: '4px' }}>
              <span><MapPin size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> {user?.village_address ? `${user.village_address}, ${user.district || 'Ayodhya'}, ${user.state || 'Uttar Pradesh'}` : `${user?.district || 'Ayodhya'}, Uttar Pradesh`}</span>
              <span>•</span>
              <span>{t.mobileLabel}: {user?.mobile_number || '—'}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" style={{ background: '#22c55e', color: '#14532d', fontWeight: '700' }} onClick={() => setActiveTab('book_slot')}>
            <CalendarPlus size={18} />
            {t.btnBookSlotNow}
          </button>
          <button className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }} onClick={() => setActiveTab('payment_status')}>
            <CreditCard size={18} />
            {t.navPaymentStatus}
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="kpi-grid">
        <div className="kpi-card info">
          <div>
            <div className="kpi-title">{t.activePasses}</div>
            <div className="kpi-value" style={{ color: '#0284c7' }}>{activePasses.length}</div>
            <div className="kpi-subtext">{lang === 'hi' ? 'आगामी व सक्रिय खरीद टोकन' : 'Upcoming & in-mandi passes'}</div>
          </div>
          <div className="kpi-icon-box" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <QrCode size={24} />
          </div>
        </div>

        <div className="kpi-card success">
          <div>
            <div className="kpi-title">{t.totalProcured}</div>
            <div className="kpi-value" style={{ color: '#15803d' }}>{totalProcuredQtl.toFixed(2)}</div>
            <div className="kpi-subtext">{lang === 'hi' ? 'सफलतापूर्वक बेची गई उपज' : 'Successfully weighed & procured'}</div>
          </div>
          <div className="kpi-icon-box">
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="kpi-card success">
          <div>
            <div className="kpi-title">{t.dbtPaidAmount}</div>
            <div className="kpi-value" style={{ color: '#15803d' }}>₹{totalPaid.toLocaleString('en-IN')}</div>
            <div className="kpi-subtext">{lang === 'hi' ? 'बैंक खाते में जमा (DBT)' : 'Credited to bank account'}</div>
          </div>
          <div className="kpi-icon-box">
            <CreditCard size={24} />
          </div>
        </div>

        <div className="kpi-card warning">
          <div>
            <div className="kpi-title">{t.pendingPayout}</div>
            <div className="kpi-value" style={{ color: '#b45309' }}>₹{totalPending.toLocaleString('en-IN')}</div>
            <div className="kpi-subtext">{lang === 'hi' ? 'ट्रेजरी / बैंक अंतरण प्रक्रियाधीन' : 'Treasury sanctioning pipeline'}</div>
          </div>
          <div className="kpi-icon-box" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={24} />
          </div>
        </div>
      </div>

      {/* Recent Bookings & Passes Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <QrCode size={22} color="#15803d" />
            {t.recentBookings}
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('book_slot')}>
            <CalendarPlus size={16} />
            {t.navBookSlot}
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>{t.loading}</div>
        ) : tokens.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
            <p>{t.noActivePasses}</p>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setActiveTab('book_slot')}>
              <CalendarPlus size={18} />
              {t.btnBookSlotNow}
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>{t.tokenNumberLabel}</th>
                  <th>{t.cropLabel}</th>
                  <th>{t.mandiLabel}</th>
                  <th>{t.reportingDateLabel} & {t.reportingWindowLabel}</th>
                  <th>{t.assignedCounterLabel}</th>
                  <th>{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
                  <th>{lang === 'hi' ? 'कार्यवाही' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map((tk) => (
                  <tr key={tk.id}>
                    <td>
                      <strong style={{ color: '#15803d', fontSize: '0.95rem' }}>{tk.token_number}</strong>
                    </td>
                    <td>
                      <strong>{lang === 'hi' ? tk.crop_name_hi : tk.crop_name_en}</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>
                        {tk.estimated_quantity_qtl} Qtl • ₹{tk.msp_per_quintal}/Qtl
                      </span>
                    </td>
                    <td>
                      <div>{tk.centre_name}</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{tk.centre_district}</span>
                    </td>
                    <td>
                      <div>{new Date(tk.slot_date).toLocaleDateString('en-IN')}</div>
                      <span style={{ fontSize: '0.75rem', color: '#d97706', fontWeight: '700' }}>{tk.slot_time_window}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: '700', color: '#0f172a' }}>Counter #{tk.assigned_counter || 1}</span>
                    </td>
                    <td>{getStatusBadge(tk.status)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {/* View QR Pass */}
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedToken(tk)}
                          title={t.btnPrintSlip}
                        >
                          <QrCode size={15} />
                          {lang === 'hi' ? 'क्यूआर' : 'QR Pass'}
                        </button>

                        {/* Track Live Queue */}
                        {['BOOKED', 'CHECKED_IN', 'IN_INSPECTION', 'WEIGHED'].includes(tk.status) && (
                          <button 
                            className="btn btn-secondary btn-sm"
                            style={{ borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => {
                              if (setSelectedTokenForQueue) setSelectedTokenForQueue(tk);
                              setActiveTab('live_queue');
                            }}
                          >
                            <Radio size={15} />
                            {lang === 'hi' ? 'लाइव कतार' : 'Live ETA'}
                          </button>
                        )}

                        {/* View J-Form */}
                        {tk.status === 'PROCURED' && (
                          <button 
                            className="btn btn-secondary btn-sm"
                            style={{ borderColor: '#15803d', color: '#15803d' }}
                            onClick={() => setSelectedReceipt(tk)}
                          >
                            <FileText size={15} />
                            {lang === 'hi' ? 'जे-फॉर्म' : 'J-Form'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Token Modal */}
      {selectedToken && (
        <DigitalTokenModal 
          token={selectedToken} 
          onClose={() => setSelectedToken(null)} 
        />
      )}

      {/* J-Form Receipt Modal */}
      {selectedReceipt && (
        <JFormReceiptModal 
          receipt={selectedReceipt} 
          onClose={() => setSelectedReceipt(null)} 
        />
      )}
    </div>
  );
};
