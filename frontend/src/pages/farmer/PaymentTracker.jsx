import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, socket } from '../../api/apiClient';
import { JFormReceiptModal } from '../../components/JFormReceiptModal';
import { 
  CreditCard, 
  Search, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Building2, 
  FileText, 
  Printer, 
  Landmark, 
  AlertCircle,
  CalendarPlus,
  ArrowRight
} from 'lucide-react';

export const PaymentTracker = ({ setActiveTab }) => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState(user?.mobile_number || '');
  const [userTokens, setUserTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch logged in farmer's real tokens from database
  useEffect(() => {
    if (user?.mobile_number) {
      setSearchQuery(user.mobile_number);
      handleSearch(user.mobile_number);

      const fetchUserTokens = async () => {
        const res = await apiRequest('/tokens/my-tokens');
        if (res.success && res.tokens) {
          setUserTokens(res.tokens);
        }
      };
      fetchUserTokens();
    } else {
      setSearchQuery('');
      setPaymentData(null);
      setUserTokens([]);
    }
  }, [user]);

  const handleSearch = async (queryToSearch) => {
    const q = queryToSearch !== undefined ? queryToSearch : searchQuery;
    if (!q || q.trim() === '') {
      setErrorMsg(lang === 'hi' ? 'कृपया टोकन संख्या या मोबाइल नंबर दर्ज करें' : 'Please enter Token or Mobile Number');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await apiRequest(`/payments/track?query=${encodeURIComponent(q.trim())}`);
    setLoading(false);

    if (res.success) {
      setPaymentData(res);
    } else {
      setPaymentData(null);
      setErrorMsg(res.message || t.noPaymentRecord);
    }
  };

  useEffect(() => {
    // Listen for live payment updates
    const handleDisburse = () => {
      if (searchQuery) handleSearch(searchQuery);
    };

    socket.on('payments_disbursed', handleDisburse);
    socket.on('procurement_completed', handleDisburse);

    return () => {
      socket.off('payments_disbursed', handleDisburse);
      socket.off('procurement_completed', handleDisburse);
    };
  }, [searchQuery]);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <CreditCard size={28} color="#15803d" />
            {t.paymentTrackerTitle}
          </h1>
          <p className="page-subtitle">{t.paymentTrackerSubtitle}</p>
        </div>
      </div>

      {/* Search Bar Card */}
      <div className="card" style={{ padding: '24px' }}>
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }}>
          <label className="form-label">{lang === 'hi' ? 'टोकन संख्या या पंजीकृत मोबाइल नंबर द्वारा खोजें' : 'Search by Token Number or Mobile'}</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              className="form-input"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth: '140px' }}>
              <Search size={18} />
              {loading ? t.loading : t.btnTrackNow}
            </button>
          </div>

          {/* Quick Chips for Logged in user's own tokens */}
          {user && userTokens.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: '#166534', fontWeight: '800' }}>
                {lang === 'hi' ? 'आपकी बुक की गई फसल टोकन:' : 'Your Booked Tokens:'}
              </span>
              {userTokens.map((tk) => (
                <button
                  key={tk.token_number}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.78rem', padding: '4px 10px', borderColor: '#86efac', background: '#f0fdf4' }}
                  onClick={() => {
                    setSearchQuery(tk.token_number);
                    handleSearch(tk.token_number);
                  }}
                >
                  🎫 {tk.token_number} ({lang === 'hi' ? tk.crop_name_hi : tk.crop_name_en})
                </button>
              ))}
            </div>
          )}

          {/* If Guest (Not Logged in), show general sample lookup */}
          {!user && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700' }}>
                {lang === 'hi' ? 'नमूना टोकन खोज:' : 'Sample Lookup:'}
              </span>
              {[
                { label: 'Token TK-2026-0801', val: 'TK-2026-0801' },
                { label: 'Token TK-2026-0802', val: 'TK-2026-0802' }
              ].map((chip) => (
                <button
                  key={chip.val}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                  onClick={() => {
                    setSearchQuery(chip.val);
                    handleSearch(chip.val);
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}
        </form>

        {errorMsg && (
          <div style={{ marginTop: '16px' }}>
            {user && paymentData === null ? (
              /* Friendly, personalized guidance for logged in farmer */
              <div style={{
                background: '#f8fafc',
                border: '1.5px solid #cbd5e1',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <Clock size={36} color="#0284c7" style={{ margin: '0 auto 8px' }} />
                <h4 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0f172a' }}>
                  {lang === 'hi'
                    ? `नमस्ते ${user.full_name}, इस नंबर (${searchQuery}) पर अभी कोई खरीद/भुगतान रिकॉर्ड नहीं है।`
                    : `Namaste ${user.full_name}, no procurement or payout record exists yet for ${searchQuery}.`}
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '6px', maxWidth: '600px', margin: '6px auto 16px' }}>
                  {lang === 'hi'
                    ? 'जब आप मंडी में फसल बेचने के लिए स्लॉट बुक करेंगे और धर्मकांटे पर तौल पूर्ण होगी, तो आपका जे-फॉर्म (J-Form) और डीबीटी बैंक भुगतान विवरण यहाँ स्वतः प्रदर्शित होगा।'
                    : 'Once you book a procurement slot and your produce is weighed at the Mandi, your J-Form and Direct Benefit Transfer (DBT) payment status will appear here live.'}
                </p>
                {setActiveTab && (
                  <button className="btn btn-primary" onClick={() => setActiveTab('book_slot')}>
                    <CalendarPlus size={18} />
                    {lang === 'hi' ? 'खरीद स्लॉट बुक करें' : 'Book Procurement Slot'}
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', background: '#fef2f2', padding: '12px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                <AlertCircle size={18} />
                {errorMsg}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results Container */}
      {paymentData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* If In Pipeline (Produce not fully weighed yet) */}
          {paymentData.is_in_pipeline && (
            <div className="card" style={{ border: '2px dashed #f59e0b', background: '#fffbeb', textAlign: 'center', padding: '36px' }}>
              <Clock size={48} color="#d97706" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#b45309' }}>
                {lang === 'hi' ? 'फसल खरीद प्रक्रियाधीन है' : 'Procurement in Progress'}
              </h3>
              <p style={{ color: '#78350f', fontSize: '0.92rem', marginTop: '6px' }}>
                {lang === 'hi'
                  ? `टोकन ${paymentData.token?.token_number} वर्तमान में मंडी में जांच/तौल के चरण में है। तौल पूर्ण होते ही डिजिटल जे-फॉर्म एवं डीबीटी भुगतान स्वतः जनरेट हो जाएगा।`
                  : `Token ${paymentData.token?.token_number} is currently at Mandi. Once weighment is completed, J-Form and DBT payment will be issued automatically.`}
              </p>
            </div>
          )}

          {/* If Payment Records Available */}
          {paymentData.payments && paymentData.payments.map((p) => {
            const isCompleted = p.payment_status === 'PAID_TO_BANK';
            return (
              <div key={p.id} className="card" style={{ border: isCompleted ? '2px solid #86efac' : '2px solid #cbd5e1' }}>
                {/* Top Title & Amount Banner */}
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  paddingBottom: '20px',
                  borderBottom: '1px solid #e2e8f0',
                  marginBottom: '24px'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: '#0f172a' }}>
                        {lang === 'hi' ? p.crop_name_hi : p.crop_name_en} ({p.net_quantity_qtl} Quintals)
                      </h2>
                      <span className={`status-badge ${isCompleted ? 'procured' : 'checked-in'}`}>
                        {isCompleted ? t.statusPaid : t.statusSanctioned}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                      {t.mandiLabel}: {p.centre_name} • {t.tokenNumberLabel}: <strong>{p.token_number}</strong>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: '#166534', fontWeight: '700', textTransform: 'uppercase' }}>
                      {t.totalPayableLabel} (MSP ₹{p.msp_rate_per_qtl}/Qtl)
                    </div>
                    <div style={{ fontSize: '2.2rem', fontWeight: '900', color: '#15803d' }}>
                      ₹{Number(p.net_payable_amount || p.amount).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* 4-Stage Visual Lifecycle Pipeline */}
                <div style={{ margin: '10px 0 30px' }}>
                  <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', marginBottom: '20px' }}>
                    {t.paymentPipelineTitle}
                  </div>

                  <div className="pipeline-steps">
                    <div className="pipeline-line"></div>
                    {p.stages.map((stage, sIdx) => (
                      <div 
                        key={stage.key} 
                        className={`pipeline-step-item ${stage.completed ? 'completed' : 'pending'}`}
                      >
                        <div className="pipeline-step-circle">
                          {stage.completed ? <CheckCircle2 size={22} /> : sIdx + 1}
                        </div>
                        <div className="pipeline-step-title">
                          {lang === 'hi' ? stage.title_hi : stage.title_en}
                        </div>
                        <div className="pipeline-step-desc">
                          {lang === 'hi' ? stage.desc_hi : stage.desc_en}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bank Account & UTR Details Grid */}
                <div style={{
                  background: isCompleted ? '#f0fdf4' : '#f8fafc',
                  borderRadius: '16px',
                  border: isCompleted ? '1.5px solid #86efac' : '1px solid #e2e8f0',
                  padding: '24px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '16px',
                  fontSize: '0.88rem'
                }}>
                  <div>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>
                      {t.bankNameLabel}
                    </span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{p.bank_name || 'State Bank of India'}</strong>
                  </div>

                  <div>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>
                      {t.accountNumberLabel}
                    </span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{p.account_number_masked || 'XXXX-XXXX-3451'}</strong>
                  </div>

                  <div>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>
                      {t.ifscLabel}
                    </span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{p.ifsc_code || 'SBIN0001245'}</strong>
                  </div>

                  <div>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>
                      {t.utrNumberLabel}
                    </span>
                    <strong style={{ fontSize: '0.95rem', color: isCompleted ? '#15803d' : '#d97706', fontFamily: 'monospace' }}>
                      {p.utr_number || (lang === 'hi' ? 'ट्रांसफर प्रक्रियाधीन' : 'Settlement in progress')}
                    </strong>
                  </div>

                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>
                      {t.jformNumberLabel}
                    </span>
                    <strong style={{ color: '#0f766e' }}>{p.receipt_number}</strong>
                  </div>

                  <div>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>
                      {t.disbursedOnLabel}
                    </span>
                    <strong>{p.disbursed_at ? new Date(p.disbursed_at).toLocaleString('en-IN') : 'Today'}</strong>
                  </div>
                </div>

                {/* Footer Action: View & Download J-Form */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setSelectedReceipt(p)}
                  >
                    <FileText size={18} />
                    {lang === 'hi' ? 'जे-फॉर्म रसीद देखें व प्रिंट करें' : 'View & Print J-Form Slip'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
