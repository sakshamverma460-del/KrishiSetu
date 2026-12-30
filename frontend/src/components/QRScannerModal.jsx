import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../api/apiClient';
import { QrCode, X, Search, CheckCircle, AlertCircle, Camera } from 'lucide-react';

export const QRScannerModal = ({ onClose, onScanSuccess }) => {
  const { lang, t } = useLanguage();
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleVerify = async (tokenVal) => {
    const val = tokenVal || tokenInput;
    if (!val || val.trim() === '') {
      setErrorMsg(lang === 'hi' ? 'कृपया टोकन संख्या दर्ज करें' : 'Please enter Token Number');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await apiRequest('/queue/checkin', 'POST', {
      token_number: val.trim()
    });

    setLoading(false);

    if (res.success) {
      if (onScanSuccess) onScanSuccess(res.token);
      onClose();
    } else {
      setErrorMsg(res.message || (lang === 'hi' ? 'अमान्य टोकन या क्यूआर कोड' : 'Invalid Token or QR Code'));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="card-header">
          <div className="card-title">
            <QrCode size={22} color="#15803d" />
            {lang === 'hi' ? 'किसान क्यूआर टोकन स्कैन करें' : 'Scan Farmer QR Token'}
          </div>
        </div>

        {/* Scanner Simulation Box */}
        <div style={{
          background: '#0f172a',
          borderRadius: '16px',
          padding: '28px 20px',
          textAlign: 'center',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          marginBottom: '20px'
        }}>
          <div style={{
            width: '180px',
            height: '180px',
            margin: '0 auto 16px',
            border: '2px solid #22c55e',
            borderRadius: '12px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(34, 197, 94, 0.05)'
          }}>
            <Camera size={48} color="#22c55e" />
            {/* Animated Laser Scanning Line */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: 0,
              right: 0,
              height: '2px',
              background: '#22c55e',
              boxShadow: '0 0 10px #22c55e',
              animation: 'scanLaser 2s infinite alternate'
            }} />
          </div>

          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            {lang === 'hi' ? 'कैमरे के सामने किसान का क्यूआर पास लाएं' : 'Align Farmer QR Code within the frame'}
          </p>

          <style>{`
            @keyframes scanLaser {
              0% { top: 10px; }
              100% { top: 170px; }
            }
          `}</style>
        </div>

        {/* Quick Demo QR Selector */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
            {lang === 'hi' ? 'त्वरित डेमो टोकन चुनें:' : 'Quick Demo Tokens for Instant Scan:'}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['TK-2026-0804', 'TK-2026-0805', 'TK-2026-0801', 'TK-2026-0802'].map((sample) => (
              <button
                key={sample}
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setTokenInput(sample);
                  handleVerify(sample);
                }}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Input Fallback */}
        <div className="form-group">
          <label className="form-label">{t.tokenNumberLabel}</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. TK-2026-0804"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
            />
            <button className="btn btn-primary" onClick={() => handleVerify()} disabled={loading}>
              <Search size={18} />
              {lang === 'hi' ? 'जांचें' : 'Check In'}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#dc2626', fontSize: '0.85rem', marginTop: '8px' }}>
            <AlertCircle size={16} />
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
};
