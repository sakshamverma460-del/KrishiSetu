import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, socket } from '../../api/apiClient';
import { QRScannerModal } from '../../components/QRScannerModal';
import { JFormReceiptModal } from '../../components/JFormReceiptModal';
import { 
  Building2, 
  QrCode, 
  PhoneCall, 
  Scale, 
  CheckCircle, 
  FileText, 
  Layers, 
  ShieldCheck, 
  AlertCircle,
  Truck,
  RefreshCw,
  Award
} from 'lucide-react';

export const CentreDashboard = () => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const [centres, setCentres] = useState([]);
  const [centreId, setCentreId] = useState(user?.assigned_centre_id || 1);
  const [activeCounter, setActiveCounter] = useState(1);
  const [queueData, setQueueData] = useState(null);
  const [activeTab, setActiveDeskTab] = useState('queue'); // queue | quality | weighment | jform
  const [selectedTokenForAction, setSelectedTokenForAction] = useState(null);
  
  // Modals
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [generatedReceipt, setGeneratedReceipt] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // Fetch all Mandi Centres
  useEffect(() => {
    const fetchCentres = async () => {
      const res = await apiRequest('/centres');
      if (res.success && res.centres) {
        setCentres(res.centres);
        if (user?.assigned_centre_id) {
          setCentreId(user.assigned_centre_id);
        }
      }
    };
    fetchCentres();
  }, [user]);

  // Quality Inspection Form State
  const [moisturePct, setMoisturePct] = useState(11.4);
  const [foreignMatterPct, setForeignMatterPct] = useState(0.8);
  const [grade, setGrade] = useState('Grade A');
  const [qualityRemarks, setQualityRemarks] = useState('Clean produce, optimal moisture.');

  // Weighment Form State
  const [grossWeightKg, setGrossWeightKg] = useState(6800);
  const [tareWeightKg, setTareWeightKg] = useState(2300);
  const [bagCount, setBagCount] = useState(90);

  // Fetch Centre Queue Data
  const fetchCentreData = async () => {
    const res = await apiRequest(`/queue/centre/${centreId}`);
    if (res.success) {
      setQueueData(res);
      // Auto select first token in inspection if none selected
      if (!selectedTokenForAction && res.currentlyServing && res.currentlyServing.length > 0) {
        setSelectedTokenForAction(res.currentlyServing[0]);
      } else if (!selectedTokenForAction && res.waitingQueue && res.waitingQueue.length > 0) {
        setSelectedTokenForAction(res.waitingQueue[0]);
      }
    }
  };

  useEffect(() => {
    fetchCentreData();
    socket.emit('join_centre', centreId);

    const handleRefresh = () => {
      fetchCentreData();
    };

    socket.on('queue_updated', handleRefresh);
    socket.on('token_called', handleRefresh);
    socket.on('new_token_booked', handleRefresh);

    return () => {
      socket.off('queue_updated', handleRefresh);
      socket.off('token_called', handleRefresh);
      socket.off('new_token_booked', handleRefresh);
    };
  }, [centreId]);

  // Call Next Token
  const handleCallNext = async () => {
    const res = await apiRequest(`/queue/centre/${centreId}/call-next`, 'POST', {
      counter: activeCounter
    });

    if (res.success && res.token) {
      setSelectedTokenForAction(res.token);
      setActionSuccessMsg(lang === 'hi' ? `टोकन ${res.token.token_number} काउंटर #${activeCounter} पर बुलाया गया` : `Called Token ${res.token.token_number} to Counter #${activeCounter}`);
      setActiveDeskTab('quality');
      setTimeout(() => setActionSuccessMsg(''), 4000);
    } else {
      alert(res.message || 'No waiting tokens');
    }
  };

  // Submit Quality Inspection
  const handleSaveQuality = async () => {
    if (!selectedTokenForAction) return;

    const res = await apiRequest('/procurement/quality-inspection', 'POST', {
      token_id: selectedTokenForAction.id,
      moisture_pct: Number(moisturePct),
      foreign_matter_pct: Number(foreignMatterPct),
      grade,
      inspector_name: user?.full_name || 'Priya Sharma (Officer)',
      is_approved: true,
      remarks: qualityRemarks
    });

    if (res.success) {
      setActionSuccessMsg(lang === 'hi' ? 'गुणवत्ता जांच सफल! धर्मकांटा तौल पर भेज दिया गया।' : 'Quality passed! Sent to Weighbridge.');
      setActiveDeskTab('weighment');
      fetchCentreData();
      setTimeout(() => setActionSuccessMsg(''), 4000);
    }
  };

  // Submit Weighment
  const handleSaveWeighment = async () => {
    if (!selectedTokenForAction) return;

    const res = await apiRequest('/procurement/weighment', 'POST', {
      token_id: selectedTokenForAction.id,
      gross_weight_kg: Number(grossWeightKg),
      tare_weight_kg: Number(tareWeightKg),
      bag_count: Number(bagCount),
      weighbridge_operator: 'Digital Weighbridge System'
    });

    if (res.success) {
      setActionSuccessMsg(lang === 'hi' ? `तौल सफल: ${res.net_weight_quintals} क्विंटल। खरीद पुष्टि के लिए तैयार।` : `Weighment recorded: ${res.net_weight_quintals} Qtl. Ready for J-Form.`);
      setActiveDeskTab('jform');
      fetchCentreData();
      setTimeout(() => setActionSuccessMsg(''), 4000);
    }
  };

  // Confirm Procurement & Generate J-Form
  const handleConfirmProcurement = async () => {
    if (!selectedTokenForAction) return;

    const res = await apiRequest('/procurement/confirm', 'POST', {
      token_id: selectedTokenForAction.id,
      deductions: 0
    });

    if (res.success) {
      setGeneratedReceipt({
        ...selectedTokenForAction,
        receipt_number: res.receipt_number,
        net_payable_amount: res.net_payable_amount,
        net_quantity_qtl: res.net_quantity_qtl,
        msp_rate_per_qtl: res.msp_rate
      });
      fetchCentreData();
    }
  };

  const netGrainKg = Math.max(0, grossWeightKg - tareWeightKg);
  const netGrainQtl = (netGrainKg / 100).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Building2 size={28} color="#15803d" />
            {t.centreDeskTitle}
          </h1>
          <p className="page-subtitle">{t.centreDeskSubtitle}</p>
        </div>

        {/* Mandi Centre Selector, Counter & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          
          {/* Mandi Centre Switcher / Allotted Mandi Badge */}
          {user?.role === 'centre_officer' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f0fdf4', padding: '6px 14px', borderRadius: '12px', border: '1.5px solid #16a34a' }}>
              <Building2 size={18} color="#15803d" />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#166534', textTransform: 'uppercase' }}>
                  {lang === 'hi' ? 'आवंटित मंडी (Allotted Mandi)' : 'Allotted Mandi'}
                </span>
                <span style={{ fontSize: '0.92rem', fontWeight: '800', color: '#14532d' }}>
                  {centres.find(c => c.id === centreId)?.centre_name || centres.find(c => c.id === centreId)?.name || user?.assigned_centre_name || 'Assigned Mandi'}
                </span>
              </div>
            </div>
          ) : centres.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', padding: '6px 14px', borderRadius: '12px', border: '1.5px solid #16a34a' }}>
              <Building2 size={18} color="#15803d" />
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#166534' }}>
                {lang === 'hi' ? 'मंडी केंद्र:' : 'Mandi:'}
              </span>
              <select 
                value={centreId} 
                onChange={(e) => {
                  setCentreId(Number(e.target.value));
                  setSelectedTokenForAction(null);
                }}
                style={{ fontWeight: '800', border: 'none', color: '#15803d', fontSize: '0.92rem', outline: 'none', background: 'transparent', cursor: 'pointer' }}
              >
                {centres.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.centre_name || c.name} ({c.district})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {/* Counter Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', padding: '6px 14px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{t.counterSelectLabel}:</span>
            <select 
              value={activeCounter} 
              onChange={(e) => setActiveCounter(Number(e.target.value))}
              style={{ fontWeight: '800', border: 'none', color: '#15803d', fontSize: '0.92rem', outline: 'none', cursor: 'pointer' }}
            >
              <option value="1">Counter #1 (Grain Desk)</option>
              <option value="2">Counter #2 (Pulse Desk)</option>
              <option value="3">Counter #3 (Oilseed Desk)</option>
              <option value="4">Counter #4 (Express Bay)</option>
            </select>
          </div>

          <button className="btn btn-secondary" onClick={() => setShowQRScanner(true)}>
            <QrCode size={18} />
            {t.btnScanQR}
          </button>

          <button className="btn btn-primary" onClick={handleCallNext}>
            <PhoneCall size={18} />
            {t.btnCallNext}
          </button>
        </div>
      </div>

      {actionSuccessMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#dcfce7', color: '#14532d', padding: '14px 20px', borderRadius: '12px', fontWeight: '700', border: '1px solid #86efac' }}>
          <CheckCircle size={20} color="#16a34a" />
          {actionSuccessMsg}
        </div>
      )}

      {/* Main Workspace Layout (Left: Queue List, Right: Active Processing Desk) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '24px' }}>
        {/* Left Column: Today's Arrival & Token List */}
        <div className="card" style={{ padding: '20px' }}>
          <div className="card-header">
            <div className="card-title" style={{ fontSize: '1rem' }}>
              <Layers size={18} color="#15803d" />
              {lang === 'hi' ? 'आज के टोकन (मंडी कतार)' : 'Today\'s Queue Tokens'}
            </div>
            <button className="icon-btn" style={{ width: '32px', height: '32px' }} onClick={fetchCentreData}>
              <RefreshCw size={15} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '560px', overflowY: 'auto' }}>
            {/* Tokens in Service */}
            {queueData?.currentlyServing?.map((tk) => (
              <div 
                key={tk.id}
                onClick={() => { setSelectedTokenForAction(tk); setActiveDeskTab('quality'); }}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  border: selectedTokenForAction?.id === tk.id ? '2px solid #15803d' : '1px solid #86efac',
                  background: selectedTokenForAction?.id === tk.id ? '#f0fdf4' : '#ffffff',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: '#15803d', fontSize: '1rem' }}>{tk.token_number}</strong>
                  <span className="status-badge in-inspection">Counter #{tk.assigned_counter}</span>
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: '700', marginTop: '4px' }}>
                  {tk.farmer_name}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {lang === 'hi' ? tk.crop_name_hi : tk.crop_name_en} • {tk.estimated_quantity_qtl} Qtl
                </div>
              </div>
            ))}

            {/* Waiting / Checked-In Tokens */}
            {queueData?.waitingQueue?.map((tk) => (
              <div 
                key={tk.id}
                onClick={() => { setSelectedTokenForAction(tk); }}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: selectedTokenForAction?.id === tk.id ? '2px solid #0284c7' : '1px solid #e2e8f0',
                  background: selectedTokenForAction?.id === tk.id ? '#f0f9ff' : 'white',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: '#0f172a' }}>{tk.token_number}</strong>
                  <span className={`status-badge ${tk.status === 'CHECKED_IN' ? 'checked-in' : 'booked'}`}>
                    {tk.status === 'CHECKED_IN' ? t.statusCheckedIn : t.statusBooked}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>{tk.farmer_name}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {tk.slot_time_window} • {tk.estimated_quantity_qtl} Qtl
                </div>
              </div>
            ))}

            {/* Empty state if no tokens in this Mandi */}
            {(!queueData?.currentlyServing?.length && !queueData?.waitingQueue?.length) && (
              <div style={{ textAlign: 'center', padding: '30px 16px', color: '#64748b' }}>
                <Layers size={28} style={{ margin: '0 auto 8px', color: '#94a3b8' }} />
                <div style={{ fontSize: '0.9rem', fontWeight: '700' }}>
                  {lang === 'hi' ? 'इस मंडी में आज कोई प्रतीक्षारत टोकन नहीं है' : 'No waiting tokens for this Mandi today'}
                </div>
                <p style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                  {lang === 'hi' ? 'ऊपर से मंडी केंद्र बदलें या किसान QR पास स्कैन करें' : 'Switch Mandi centre above or scan a farmer QR pass'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Multi-Step Officer Desk */}
        <div className="card" style={{ padding: '24px' }}>
          {selectedTokenForAction ? (
            <div>
              {/* Selected Farmer Header */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '16px 20px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                marginBottom: '20px'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                    {lang === 'hi' ? 'सक्रिय प्रोसेसिंग टोकन' : 'Active Processing Token'}
                  </span>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '900', color: '#15803d' }}>
                    {selectedTokenForAction.token_number} — {selectedTokenForAction.farmer_name}
                  </h3>
                  <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: '2px' }}>
                    {lang === 'hi' ? selectedTokenForAction.crop_name_hi : selectedTokenForAction.crop_name_en} • {selectedTokenForAction.estimated_quantity_qtl} Qtl • {t.mobileLabel}: {selectedTokenForAction.farmer_mobile || '9812345678'}
                  </div>
                </div>

                <span className="status-badge booked" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  {selectedTokenForAction.status}
                </span>
              </div>

              {/* Desk Tabs */}
              <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px', marginBottom: '24px' }}>
                <button 
                  className={`btn btn-sm ${activeTab === 'quality' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setActiveDeskTab('quality')}
                >
                  <Award size={16} />
                  {t.tabQuality}
                </button>

                <button 
                  className={`btn btn-sm ${activeTab === 'weighment' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setActiveDeskTab('weighment')}
                >
                  <Scale size={16} />
                  {t.tabWeighment}
                </button>

                <button 
                  className={`btn btn-sm ${activeTab === 'jform' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setActiveDeskTab('jform')}
                >
                  <FileText size={16} />
                  {t.tabJForm}
                </button>
              </div>

              {/* Tab 1: Quality Inspection */}
              {activeTab === 'quality' && (
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '16px', color: '#0f172a' }}>
                    {lang === 'hi' ? 'अनाज गुणवत्ता एवं नमी परीक्षण डेस्क' : 'Grain Quality & Moisture Inspection Desk'}
                  </h4>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">{t.moistureInputLabel}</label>
                      <input 
                        type="number" 
                        step="0.1" 
                        className="form-input" 
                        value={moisturePct} 
                        onChange={(e) => setMoisturePct(e.target.value)}
                      />
                      <span style={{ fontSize: '0.75rem', color: Number(moisturePct) <= 12 ? '#15803d' : '#dc2626' }}>
                        {Number(moisturePct) <= 12 ? '✓ Within permissible limit (≤12%)' : '⚠ High Moisture'}
                      </span>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.foreignMatterLabel}</label>
                      <input 
                        type="number" 
                        step="0.1" 
                        className="form-input" 
                        value={foreignMatterPct} 
                        onChange={(e) => setForeignMatterPct(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">{t.gradeSelectLabel}</label>
                      <select 
                        className="form-select" 
                        value={grade} 
                        onChange={(e) => setGrade(e.target.value)}
                      >
                        <option value="Grade A">Grade A (Premium)</option>
                        <option value="FAQ">FAQ (Fair Average Quality)</option>
                        <option value="Grade B">Grade B</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.inspectorNotesLabel}</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={qualityRemarks} 
                        onChange={(e) => setQualityRemarks(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    <button className="btn btn-primary btn-block" onClick={handleSaveQuality}>
                      <CheckCircle size={18} />
                      {t.btnApproveQuality}
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: Digital Weighbridge */}
              {activeTab === 'weighment' && (
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '16px', color: '#0f172a' }}>
                    {lang === 'hi' ? 'डिजिटल धर्मकांटा (वेब्रिज) तौल प्रविष्टि' : 'Digital Weighbridge Station Entry'}
                  </h4>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">{t.grossWeightLabel}</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        value={grossWeightKg} 
                        onChange={(e) => setGrossWeightKg(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.tareWeightLabel}</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        value={tareWeightKg} 
                        onChange={(e) => setTareWeightKg(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.bagCountLabel}</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      value={bagCount} 
                      onChange={(e) => setBagCount(e.target.value)}
                    />
                  </div>

                  {/* Net Weight Highlight Card */}
                  <div style={{
                    background: '#f0fdf4',
                    border: '1.5px solid #86efac',
                    borderRadius: '12px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#166534', fontWeight: '700' }}>
                        {t.netWeightLabel}:
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#14532d' }}>
                        {netGrainKg} KG
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.8rem', color: '#166534', fontWeight: '700' }}>
                        {t.netQuintalsLabel}:
                      </div>
                      <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#15803d' }}>
                        {netGrainQtl} Quintals
                      </div>
                    </div>
                  </div>

                  <button className="btn btn-primary btn-block" onClick={handleSaveWeighment}>
                    <Scale size={18} />
                    {t.btnSaveWeighment}
                  </button>
                </div>
              )}

              {/* Tab 3: J-Form Confirmation */}
              {activeTab === 'jform' && (
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '16px', color: '#0f172a' }}>
                    {lang === 'hi' ? 'खरीद पूर्ण करें और जे-फॉर्म जारी करें' : 'Confirm MSP Procurement & Generate J-Form'}
                  </h4>

                  <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
                      <div><strong>{t.cropLabel}:</strong> {selectedTokenForAction.crop_name_en}</div>
                      <div><strong>{t.mspLabel}:</strong> ₹{selectedTokenForAction.msp_per_quintal || 2275}/Qtl</div>
                      <div><strong>{t.netProduceLabel}:</strong> {netGrainQtl} Quintals</div>
                      <div><strong>{t.gradeSelectLabel}:</strong> {grade} ({moisturePct}% Moisture)</div>
                    </div>
                    
                    <div style={{ marginTop: '16px', borderTop: '1px solid #cbd5e1', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '700', color: '#166534' }}>{t.totalPayableLabel}:</span>
                      <span style={{ fontSize: '1.6rem', fontWeight: '900', color: '#15803d' }}>
                        ₹{Number(netGrainQtl * (selectedTokenForAction.msp_per_quintal || 2275)).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <button className="btn btn-primary btn-lg btn-block" onClick={handleConfirmProcurement}>
                    <ShieldCheck size={20} />
                    {t.btnConfirmProcurement}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              <Layers size={48} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <h3>{lang === 'hi' ? 'प्रक्रिया प्रारंभ करने हेतु टोकन चुनें' : 'Select a token or click "Call Next Token"'}</h3>
            </div>
          )}
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showQRScanner && (
        <QRScannerModal 
          onClose={() => setShowQRScanner(false)}
          onScanSuccess={(scannedToken) => {
            setSelectedTokenForAction(scannedToken);
            setActiveDeskTab('quality');
            fetchCentreData();
          }}
        />
      )}

      {/* J-Form Receipt Modal */}
      {generatedReceipt && (
        <JFormReceiptModal 
          receipt={generatedReceipt} 
          onClose={() => setGeneratedReceipt(null)} 
        />
      )}
    </div>
  );
};
