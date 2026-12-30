import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { QrCode, Printer, X, Download, ShieldCheck, MapPin, Calendar, Clock, Truck } from 'lucide-react';

export const DigitalTokenModal = ({ token, onClose }) => {
  const { lang, t } = useLanguage();

  if (!token) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn no-print" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Printable Pass Container */}
        <div className="token-slip">
          {/* Header */}
          <div className="token-slip-header">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#15803d' }}>
              <ShieldCheck size={24} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{t.digitalTokenTitle}</h3>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
              {t.govMinistry} • {t.sihBadge}
            </div>
          </div>

          {/* Big Token Number & QR Code */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '16px 0 20px' }}>
            <div style={{ 
              background: '#f0fdf4', 
              border: '2px solid #16a34a', 
              padding: '6px 20px', 
              borderRadius: '24px', 
              fontSize: '1.6rem', 
              fontWeight: '900', 
              color: '#14532d',
              letterSpacing: '1px'
            }}>
              {token.token_number}
            </div>
            
            {/* QR Code Graphic */}
            <div style={{ margin: '16px 0 8px', padding: '10px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '12px' }}>
              <img 
                src={token.qr_code_hash || `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(token.token_number)}`} 
                alt="QR Pass" 
                style={{ width: '160px', height: '160px', display: 'block' }}
              />
            </div>
            <div style={{ fontSize: '0.8rem', color: '#15803d', fontWeight: '700', textAlign: 'center' }}>
              {t.scanAtGateNote}
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.farmerNameLabel}</span>
              <strong>{token.farmer_name || 'Ramesh Kumar'}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.mobileLabel}</span>
              <strong>{token.farmer_mobile || token.mobile_number || '9812345678'}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.cropLabel}</span>
              <strong>{lang === 'hi' ? (token.crop_name_hi || token.name_hi) : (token.crop_name_en || token.name_en)}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.estimatedQuantity}</span>
              <strong>{token.estimated_quantity_qtl || token.net_weight_quintals} Qtl</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.reportingDateLabel}</span>
              <strong>{token.slot_date ? new Date(token.slot_date).toLocaleDateString('en-IN') : 'Today'}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.reportingWindowLabel}</span>
              <strong style={{ color: '#d97706' }}>{token.slot_time_window}</strong>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.mandiLabel}</span>
              <strong>{token.centre_name} ({token.centre_district || 'Karnal'})</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.assignedCounterLabel}</span>
              <strong style={{ color: '#15803d', fontSize: '1.05rem' }}>Counter #{token.assigned_counter || 1}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>{t.vehicleLabel}</span>
              <strong>{token.vehicle_number || 'HR 05 BA 2940'}</strong>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }} className="no-print">
          <button className="btn btn-primary btn-block" onClick={handlePrint}>
            <Printer size={18} />
            {t.btnPrintSlip}
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            {t.btnClose}
          </button>
        </div>
      </div>
    </div>
  );
};
