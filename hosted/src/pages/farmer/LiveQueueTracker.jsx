import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, socket } from '../../api/apiClient';
import { 
  Radio, 
  Clock, 
  Users, 
  Building2, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  Volume2, 
  Sparkles,
  MapPin,
  RefreshCw
} from 'lucide-react';

export const LiveQueueTracker = ({ preSelectedToken, openAuthModal }) => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState(preSelectedToken?.centre_id || 1);
  const [response, setQueueData] = useState(null);
  const queueData = response?.centre?.id === selectedCentreId ? response : null;
  const sequence = React.useRef(0);
  const [myQueueStatus, setMyQueueStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTokenId, setActiveTokenId] = useState(preSelectedToken?.token_number || '');

  // Auto-fetch logged in user's active token from database
  useEffect(() => {
    if (preSelectedToken?.token_number) {
      setActiveTokenId(preSelectedToken.token_number);
    } else if (user) {
      const fetchFarmerActiveToken = async () => {
        const res = await apiRequest('/tokens/my-tokens');
        if (res.success && res.tokens && res.tokens.length > 0) {
          const active = res.tokens.find(t => ['BOOKED', 'CHECKED_IN', 'IN_INSPECTION', 'WEIGHED'].includes(t.status)) || res.tokens[0];
          if (active) {
            setActiveTokenId(active.token_number);
            setSelectedCentreId(active.centre_id);
          }
        }
      };
      fetchFarmerActiveToken();
    }
  }, [user, preSelectedToken]);

  // Fetch Mandis list
  useEffect(() => {
    const fetchCentres = async () => {
      const res = await apiRequest('/centres');
      if (res.success && res.centres) {
        setCentres(res.centres);
      }
    };
    fetchCentres();
  }, []);

  // Fetch Centre Queue Data
  const fetchQueueData = async () => {
    if (!selectedCentreId) return;
    const request = ++sequence.current;
    setLoading(true);
    const res = await apiRequest(`/queue/centre/${selectedCentreId}`);
    if (request !== sequence.current) return;
    setQueueData(res.success ? res : null);
    setLoading(false);
  };

  // Fetch Farmer Personal Status
  const personalRequest = React.useRef(0);
  const fetchMyStatus = async () => {
    const request = ++personalRequest.current;
    const token = activeTokenId.trim().toUpperCase();
    if (!user || !/^(KS-\d{6,}|\d+)$/.test(token)) {
      setMyQueueStatus(null);
      return;
    }
    const res = await apiRequest(`/queue/farmer/${token}`);
    if (request !== personalRequest.current) return;
    if (res.success && res.token.centre_id === selectedCentreId) {
      setMyQueueStatus(res);
    } else {
      setMyQueueStatus(null);
    }
  };

  useEffect(() => {
    fetchQueueData();

    // Join Socket room for this centre
    socket.emit('join_centre', selectedCentreId);

    // Socket Event Listeners for Live Updates
    const handleUpdate = () => {
      fetchQueueData();
    };

    socket.on('queue_updated', handleUpdate);
    socket.on('token_called', handleUpdate);
    socket.on('new_token_booked', handleUpdate);

    return () => {
      socket.off('queue_updated', handleUpdate);
      socket.off('token_called', handleUpdate);
      socket.off('new_token_booked', handleUpdate);
      socket.emit('leave_centre', selectedCentreId);
    };
  }, [selectedCentreId, user?.id]);

  useEffect(() => {
    setMyQueueStatus(null);
    const timer = setTimeout(fetchMyStatus, 300);
    socket.on('queue_updated', fetchMyStatus);
    return () => {
      clearTimeout(timer);
      personalRequest.current++;
      socket.off('queue_updated', fetchMyStatus);
    };
  }, [selectedCentreId, activeTokenId, user?.id]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header & Centre Filter */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Radio size={28} color="#ef4444" />
            {t.liveQueueTitle}
          </h1>
          <p className="page-subtitle">{lang === 'hi' ? 'डेमो • अनुमानित प्रतीक्षा हर टोकन के लिए 10 मिनट पर आधारित है।' : 'Demo • Estimated waits assume 10 minutes per token.'}</p>
        </div>

        {/* Centre Dropdown & Refresh */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <select
            className="form-select"
            style={{ fontWeight: '700', padding: '10px 16px', borderRadius: '12px' }}
            value={selectedCentreId}
            onChange={(e) => setSelectedCentreId(Number(e.target.value))}
          >
            {centres.map((c) => (
              <option key={c.id} value={c.id}>
                🏢 {c.centre_name} ({c.district})
              </option>
            ))}
          </select>
          <button 
            className="icon-btn" 
            onClick={() => { fetchQueueData(); fetchMyStatus(); }}
            title="Refresh Queue"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {!queueData ? <p role="status">{loading ? t.loading :
        (lang === 'hi' ? 'कतार की जानकारी नहीं मिली। फिर जाँचें।' : 'Queue unavailable. Please refresh.')}</p> : <>
      {/* Hero Live Queue Board (Mandi Digital Display) */}
      <div className="queue-hero-board">
        <div className="queue-hero-header">
          <div>
            <span className="live-badge">
              <span className="live-pulse"></span>
              {lang === 'hi' ? 'लाइव मंडी प्रसारण' : 'LIVE MANDI FEED'}
            </span>
            <h2 style={{ fontSize: '1.7rem', fontWeight: '900', marginTop: '6px' }}>
              {queueData?.centre?.centre_name || (lang === 'hi' ? 'जानकारी की प्रतीक्षा' : 'Awaiting centre data')}
            </h2>
            <div style={{ fontSize: '0.85rem', color: '#a7f3d0' }}>
              {queueData?.centre?.district}, {queueData?.centre?.state} • {queueData?.centre?.total_counters} {lang === 'hi' ? 'सक्रिय काउंटर' : 'Active Counters'}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: '#a7f3d0', textTransform: 'uppercase', fontWeight: '700' }}>
              {lang === 'hi' ? 'आज की कुल आवाजाही' : 'Today\'s Total Flow'}
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#ffffff' }}>
              {queueData?.stats?.total_tokens || 0} {lang === 'hi' ? 'किसान' : 'Farmers'}
            </div>
          </div>
        </div>

        {/* 3 Column Grid */}
        <div className="queue-hero-grid">
          {/* Box 1: Currently Serving */}
          <div className="serving-display-box">
            <div style={{ fontSize: '0.85rem', color: '#dcfce7', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {t.currentServing}
            </div>
            
            {queueData?.currentlyServing && queueData.currentlyServing.length > 0 ? (
              <div>
                <div className="serving-token-number">
                  {queueData.currentlyServing[0].token_number}
                </div>
                <div style={{ display: 'inline-block', background: '#22c55e', color: '#064e3b', padding: '4px 14px', borderRadius: '20px', fontWeight: '800', fontSize: '0.9rem' }}>
                  Counter #{queueData.currentlyServing[0].assigned_counter || 1} • {queueData.currentlyServing[0].crop_name_en}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#e2e8f0', marginTop: '6px' }}>
                  {queueData.currentlyServing[0].slot_time_window} IST
                </div>
              </div>
            ) : (
              <div style={{ padding: '20px 0', color: '#dcfce7', fontSize: '1.2rem', fontWeight: '700' }}>
                {lang === 'hi' ? 'सभी काउंटर तैयार' : 'Counters Ready'}
              </div>
            )}
          </div>

          {/* Box 2: Waiting in Queue */}
          <div className="eta-display-box">
            <div style={{ fontSize: '0.85rem', color: '#dcfce7', fontWeight: '700', textTransform: 'uppercase' }}>
              {t.waitingQueueLength}
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#ffffff', margin: '4px 0' }}>
              {queueData?.stats?.waiting_count || 0}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>
              {lang === 'hi' ? 'किसान अपनी बारी के इंतजार में' : 'Farmers waiting in entry bay'}
            </div>
          </div>

          {/* Box 3: Completed Today */}
          <div className="eta-display-box">
            <div style={{ fontSize: '0.85rem', color: '#dcfce7', fontWeight: '700', textTransform: 'uppercase' }}>
              {lang === 'hi' ? 'आज संपन्न खरीद' : 'Completed Today'}
            </div>
            <div className="eta-minutes">
              {queueData?.stats?.completed_count || 0}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>
              {lang === 'hi' ? 'सफलतापूर्वक तौली गई गाड़ियां' : 'Vehicles weighed & J-Form issued'}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Farmer Queue Position Card */}
      <div className="card" style={{ border: '2px solid #15803d', background: 'linear-gradient(135deg, #ffffff, #f0fdf4)' }}>
        <div className="card-header">
          <div className="card-title">
            <Radio size={22} color="#15803d" />
            {t.yourQueueStatus}
          </div>
          {!user ? <button className="btn btn-secondary" onClick={() => openAuthModal('login')}>
            {lang === 'hi' ? 'अपने टोकन के लिए लॉगिन करें' : 'Sign in for your token'}
          </button> : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{lang === 'hi' ? 'मेरा टोकन:' : 'My Token:'}</span>
            <input 
              type="text" 
              className="form-input" 
              style={{ width: '150px', padding: '4px 10px', fontSize: '0.85rem', fontWeight: '700' }}
              value={activeTokenId}
              onChange={(e) => setActiveTokenId(e.target.value)}
              placeholder="KS-000001"
            />
          </div>)}
        </div>

        {user && myQueueStatus ? (
          <div>
            {/* Status Alert Highlight */}
            {myQueueStatus.queuePosition?.isMyTurnSoon && (
              <div style={{
                background: '#fef3c7',
                border: '1.5px solid #f59e0b',
                color: '#b45309',
                borderRadius: '12px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontWeight: '700',
                marginBottom: '20px'
              }}>
                <Volume2 size={24} color="#d97706" />
                <div>
                  {t.yourTurnSoonMsg}
                  <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '500' }}>
                    Counter #{myQueueStatus.queuePosition?.counter} • {myQueueStatus.token?.centre_name}
                  </span>
                </div>
              </div>
            )}

            {/* Grid of Personal ETA Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  {t.tokenNumberLabel}
                </span>
                <div style={{ fontSize: '1.4rem', fontWeight: '900', color: '#15803d', margin: '4px 0' }}>
                  {myQueueStatus.token?.token_number}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {lang === 'hi' ? myQueueStatus.token?.crop_name_hi : myQueueStatus.token?.crop_name_en}
                </div>
              </div>

              <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  {t.farmersAheadOfYou}
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#0f172a', margin: '4px 0' }}>
                  {myQueueStatus.queuePosition?.farmersAhead} {lang === 'hi' ? 'किसान' : 'Farmers'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {lang === 'hi' ? 'आपसे पहले कतार में' : 'Ahead of you in queue'}
                </div>
              </div>

              <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  {t.estimatedWaitTime}
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#d97706', margin: '4px 0' }}>
                  ~{myQueueStatus.queuePosition?.etaMinutes} {t.minutesShort}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {lang === 'hi' ? 'अनुमानित आगमन समय' : 'Estimated time to counter'}
                </div>
              </div>

              <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  {t.assignedCounterLabel}
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#0284c7', margin: '4px 0' }}>
                  Counter #{myQueueStatus.queuePosition?.counter}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {lang === 'hi' ? 'जांच एवं तौल काउंटर' : 'Assigned inspection lane'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '36px 20px', color: '#64748b' }}>
            <Clock size={32} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
            <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>
              {user
                ? (lang === 'hi' ? 'आज के लिए इस मंडी का सक्रिय टोकन दर्ज करें।' : 'Enter an active token for this mandi and date.')
                : (lang === 'hi' ? 'अपनी बारी देखने के लिए लॉगिन करें।' : 'Your queue position is available after sign-in.')}
            </h4>
            <p style={{ fontSize: '0.82rem', marginTop: '4px' }}>
              {lang === 'hi' ? 'मंडी में अपनी बारी प्राप्त करने के लिए "स्लॉट बुक करें" पर जाएं।' : 'Book a slot to receive your live digital token and queue ETA.'}
            </p>
          </div>
        )}
      </div>

      {/* Live Stream Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Users size={20} color="#15803d" />
            {t.allMandiTokens}
          </div>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>{t.tokenNumberLabel}</th>

                <th>{t.cropLabel}</th>
                <th>{t.reportingWindowLabel}</th>
                <th>{t.assignedCounterLabel}</th>
                <th>{lang === 'hi' ? 'प्रतीक्षा समय (ETA)' : 'Queue ETA'}</th>
                <th>{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {queueData?.waitingQueue && queueData.waitingQueue.length > 0 ? (
                queueData.waitingQueue.map((item, idx) => (
                  <tr key={item.id} style={{ background: item.token_number === activeTokenId ? '#f0fdf4' : undefined }}>
                    <td>
                      <strong style={{ color: '#15803d' }}>{item.token_number}</strong>
                    </td>

                    <td>{lang === 'hi' ? item.crop_name_hi : item.crop_name_en} ({item.estimated_quantity_qtl} Qtl)</td>
                    <td>{item.slot_time_window}</td>
                    <td>Counter #{item.assigned_counter}</td>
                    <td>
                      <strong style={{ color: '#d97706' }}>~{item.eta_minutes} {t.minutesShort}</strong>
                    </td>
                    <td>
                      <span className={`status-badge ${item.status.toLowerCase().replace('_', '-')}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    {lang === 'hi' ? 'कतार में कोई प्रतीक्षा नहीं है।' : 'No tokens in queue at this moment.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>}
    </div>
  );
};
