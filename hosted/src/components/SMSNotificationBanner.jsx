import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { socket } from '../api/apiClient';
import { MessageSquare, X, CheckCircle, Volume2 } from 'lucide-react';

export const SMSNotificationBanner = () => {
  const { lang } = useLanguage();
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    // Play subtle chime sound if possible
    const playChime = () => {
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      } catch (e) {
        // Audio context blocked or not available
      }
    };

    // Listen to token called
    socket.on('token_called', (data) => {
      playChime();
      setAlert({
        titleEn: `🔔 TOKEN CALLED: ${data.token_number}`,
        titleHi: `🔔 टोकन बुलाया गया: ${data.token_number}`,
        msgEn: `Farmer ${data.farmer_name}, please proceed immediately to Counter #${data.counter} for Inspection.`,
        msgHi: `किसान ${data.farmer_name}, कृपया जांच हेतु तुरंत काउंटर #${data.counter} पर पहुंचें।`,
        type: 'queue'
      });
    });

    // Listen to payment disbursed
    socket.on('payments_disbursed', (data) => {
      playChime();
      setAlert({
        titleEn: `💰 DBT PAYMENT CREDITED!`,
        titleHi: `💰 डीबीटी भुगतान जमा हुआ!`,
        msgEn: `Direct Benefit Transfer (DBT) payout has been processed successfully via RBI Gateway.`,
        msgHi: `आरबीआई ई-कुबेर गेटवे के माध्यम से सीधे बैंक खाते में भुगतान जमा कर दिया गया है।`,
        type: 'payment'
      });
    });

    // Listen to procurement completed
    socket.on('procurement_completed', (data) => {
      playChime();
      setAlert({
        titleEn: `✅ PROCUREMENT COMPLETED: ${data.token_number}`,
        titleHi: `✅ खरीद प्रक्रिया पूर्ण: ${data.token_number}`,
        msgEn: `J-Form ${data.receipt_number} issued. Payable Amount: ₹${Number(data.amount).toLocaleString('en-IN')}`,
        msgHi: `जे-फॉर्म ${data.receipt_number} जारी। देय राशि: ₹${Number(data.amount).toLocaleString('en-IN')}`,
        type: 'procurement'
      });
    });

    return () => {
      socket.off('token_called');
      socket.off('payments_disbursed');
      socket.off('procurement_completed');
    };
  }, []);

  if (!alert) return null;

  return (
    <div className="sms-banner">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ background: '#22c55e', padding: '6px', borderRadius: '50%', color: '#0f392b' }}>
            <MessageSquare size={16} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>
              {lang === 'hi' ? 'मोबाइल एसएमएस संदेश' : 'Simulated Mobile SMS'}
            </div>
            <strong style={{ fontSize: '0.9rem', color: '#ffffff' }}>
              {lang === 'hi' ? alert.titleHi : alert.titleEn}
            </strong>
          </div>
        </div>
        <button onClick={() => setAlert(null)} style={{ color: '#94a3b8', padding: '2px' }}>
          <X size={16} />
        </button>
      </div>
      <p style={{ marginTop: '8px', fontSize: '0.84rem', color: '#e2e8f0', lineHeight: '1.4' }}>
        {lang === 'hi' ? alert.msgHi : alert.msgEn}
      </p>
    </div>
  );
};
