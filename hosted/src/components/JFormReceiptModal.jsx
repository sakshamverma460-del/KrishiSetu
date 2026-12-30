import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FileText, Printer, X, CheckCircle, Award, Landmark } from 'lucide-react';

export const JFormReceiptModal = ({ receipt, onClose }) => {
  const { lang, t } = useLanguage();

  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn no-print" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Printable J-Form */}
        <div style={{ border: '2px solid #0f766e', borderRadius: '16px', padding: '24px', background: 'white' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px dashed #cbd5e1', paddingBottom: '16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#0f766e' }}>
              <Landmark size={24} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>
                {lang === 'hi' ? 'फार्म-जे : कृषि उपज खरीद रसीद एवं प्रमाण-पत्र' : 'FORM-J : MANDI CROP PROCUREMENT VOUCHER'}
              </h3>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
              {t.govMinistry}
            </div>
            <div style={{ 
              display: 'inline-block', 
              background: '#ecfdf5', 
              color: '#065f46', 
              padding: '3px 14px', 
              borderRadius: '20px', 
              fontWeight: '700', 
              fontSize: '0.82rem',
              marginTop: '8px'
            }}>
              {receipt.receipt_number || 'JFORM-HAR-2026-00912'}
            </div>
          </div>

          {/* Details Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', marginBottom: '16px' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.farmerNameLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700' }}>{receipt.farmer_name || 'Ramesh Kumar'}</td>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.mobileLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700' }}>{receipt.farmer_mobile || '9812345678'}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.mandiLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700' }}>{receipt.centre_name || 'Karnal Grain Mandi'}</td>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.tokenNumberLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700', color: '#15803d' }}>{receipt.token_number || 'TK-2026-0801'}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.cropLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700' }}>{lang === 'hi' ? (receipt.crop_name_hi || 'गेहूं') : (receipt.crop_name_en || 'Wheat')}</td>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.gradeSelectLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700', color: '#0369a1' }}>{receipt.grade || 'Grade A'} ({receipt.moisture_pct || 11.2}% Moisture)</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.netProduceLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '800', fontSize: '1rem', color: '#0f172a' }}>{receipt.net_quantity_qtl || receipt.net_weight_quintals || 45.00} Quintals</td>
                <td style={{ padding: '8px', color: '#64748b' }}>{t.mspLabel}:</td>
                <td style={{ padding: '8px', fontWeight: '700' }}>₹{receipt.msp_rate_per_qtl || 2275} / Qtl</td>
              </tr>
            </tbody>
          </table>

          {/* Amount Box */}
          <div style={{ 
            background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', 
            border: '2px solid #86efac', 
            borderRadius: '12px', 
            padding: '16px', 
            textAlign: 'center',
            marginBottom: '16px'
          }}>
            <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: '700' }}>
              {t.totalPayableLabel}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: '900', color: '#14532d', margin: '4px 0' }}>
              ₹{Number(receipt.net_payable_amount || receipt.gross_amount || 102375).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#15803d' }}>
              {lang === 'hi' ? 'सीधा बैंक खाता अंतरण (DBT) प्रक्रियाधीन' : 'Direct Benefit Transfer (DBT) Sanctioned'}
            </div>
          </div>

          {/* Bank & Seal Info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '14px', fontSize: '0.8rem', color: '#64748b' }}>
            <div>
              <div><strong>{t.bankNameLabel}:</strong> {receipt.bank_name || 'State Bank of India'}</div>
              <div><strong>{t.accountNumberLabel}:</strong> {receipt.account_number_masked || 'XXXX-XXXX-3451'}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#059669', fontWeight: '700' }}>✓ {lang === 'hi' ? 'डिजिटल रूप से सत्यापित' : 'Digitally Verified'}</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{receipt.officer_signature_hash || 'SIG-MND-SECURE-991'}</div>
            </div>
          </div>
        </div>

        {/* Buttons */}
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
