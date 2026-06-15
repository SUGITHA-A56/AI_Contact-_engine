import React, { useState, useEffect } from 'react';
import { Target, Calendar, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

export default function StrategyPlanner({ token, activeBusiness }) {
  const [pillars, setPillars] = useState({
    promotion: 40,
    education: 30,
    testimonials: 20,
    offers: 10
  });

  const [schedule, setSchedule] = useState([
    { day: 'Monday', time: '09:00 AM', pillar: 'Education', objective: 'Brand authority & recipes' },
    { day: 'Wednesday', time: '04:00 PM', pillar: 'Testimonials', objective: 'Build customer trust' },
    { day: 'Friday', time: '11:00 AM', pillar: 'Promotion', objective: 'Showcase weekend cake specials' },
    { day: 'Saturday', time: '06:00 PM', pillar: 'Offers', objective: 'Weekend bakery discounts' }
  ]);

  const [learningLog, setLearningLog] = useState([
    { id: 1, date: '2 days ago', description: 'Testimonial posts engagement rate reached 28% (Target: 15%). Increasing Testimonials pillar share by +5%.' },
    { id: 2, date: '5 days ago', description: 'Promotional posts engagement dropped to 12%. Reducing Promotion pillar share by -5%.' }
  ]);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Load from API or LocalStorage on mount
  useEffect(() => {
    const fetchStrategy = async () => {
      if (token) {
        try {
          const res = await fetch('/api/strategy', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setPillars(data.pillars);
            setSchedule(data.schedule || []);
            setLearningLog(data.learningLog || []);
          }
        } catch (err) {
          console.warn('API error, loading strategy from localStorage', err);
          loadFromLocal();
        }
      } else {
        loadFromLocal();
      }
    };
    fetchStrategy();
  }, [token]);

  const loadFromLocal = () => {
    const savedPillars = localStorage.getItem('social_strategy_pillars');
    if (savedPillars) {
      setPillars(JSON.parse(savedPillars));
    }
  };

  const calculateStrokeDash = (percentage) => {
    const circumference = 2 * Math.PI * 50; // Radius = 50
    return (percentage / 100) * circumference;
  };

  const getStrokeOffsets = () => {
    const circumference = 2 * Math.PI * 50;
    const offsets = [];
    let accumulated = 0;

    const values = [pillars.promotion, pillars.education, pillars.testimonials, pillars.offers];
    values.forEach(val => {
      offsets.push(circumference - accumulated);
      accumulated += (val / 100) * circumference;
    });

    return offsets;
  };

  const handlePillarChange = (name, value) => {
    const parsed = Math.max(0, parseInt(value) || 0);
    const updated = { ...pillars, [name]: parsed };
    setPillars(updated);
  };

  const handleSaveStrategy = async () => {
    const total = pillars.promotion + pillars.education + pillars.testimonials + pillars.offers;
    if (total !== 100) {
      setStatusMsg('Error: Content pillar percentages must sum to exactly 100% (Current total: ' + total + '%)');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    localStorage.setItem('social_strategy_pillars', JSON.stringify(pillars));

    if (token) {
      try {
        const res = await fetch('/api/strategy', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ pillars, schedule })
        });
        if (res.ok) {
          setStatusMsg('Strategy and schedule configuration synced to Spring Boot DB successfully!');
        } else {
          setStatusMsg('Saved locally. Server returned error.');
        }
      } catch (err) {
        setStatusMsg('Saved locally. Connect Spring Boot server to persist in PostgreSQL.');
      }
    } else {
      setStatusMsg('Saved strategy locally in browser memory!');
    }
    setSaving(false);
  };

  const strokeOffsets = getStrokeOffsets();
  const circumference = 2 * Math.PI * 50;

  return (
    <div className="grid-2">
      {/* Left Column: Pillar Allocator & SVG Ring Chart */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Marketing Strategy Engine</h2>
          <p className="card-subtitle">Define target proportions for content categories for {activeBusiness || 'your business'}</p>
        </div>

        {/* Ring Chart */}
        <div className="donut-chart-container" style={{ justifyContent: 'center', marginBottom: '2.5rem' }}>
          <svg width="180" height="180" className="chart-svg">
            <circle cx="90" cy="90" r="50" className="chart-ring-bg" />
            
            {/* Promotion segment (Orange) */}
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="var(--accent-orange)"
              strokeDasharray={`${calculateStrokeDash(pillars.promotion)} ${circumference}`}
              strokeDashoffset={strokeOffsets[0]}
            />
            {/* Education segment (Purple) */}
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="var(--accent-purple)"
              strokeDasharray={`${calculateStrokeDash(pillars.education)} ${circumference}`}
              strokeDashoffset={strokeOffsets[1]}
            />
            {/* Testimonials segment (Cyan) */}
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="var(--accent-cyan)"
              strokeDasharray={`${calculateStrokeDash(pillars.testimonials)} ${circumference}`}
              strokeDashoffset={strokeOffsets[2]}
            />
            {/* Offers segment (Yellow/White) */}
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="#e5e7eb"
              strokeDasharray={`${calculateStrokeDash(pillars.offers)} ${circumference}`}
              strokeDashoffset={strokeOffsets[3]}
            />
            
            {/* Inner Ring Text */}
            <text x="90" y="85" textAnchor="middle" fill="#9ca3af" fontSize="11" fontFamily="var(--font-heading)" fontWeight="500">MARKETING</text>
            <text x="90" y="105" textAnchor="middle" fill="#ffffff" fontSize="18" fontFamily="var(--font-heading)" fontWeight="800">RATIOS</text>
          </svg>

          {/* Legend + Inputs */}
          <div className="chart-legend">
            <div className="legend-item" style={{ borderLeft: '4px solid var(--accent-orange)' }}>
              <span className="legend-color-label">Promotion</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <input type="number" min="0" max="100" className="form-input" style={{ width: '60px', padding: '0.3rem 0.5rem', textAlign: 'center' }} value={pillars.promotion} onChange={(e) => handlePillarChange('promotion', e.target.value)} />
                <span className="legend-value">%</span>
              </div>
            </div>
            <div className="legend-item" style={{ borderLeft: '4px solid var(--accent-purple)' }}>
              <span className="legend-color-label">Education</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <input type="number" min="0" max="100" className="form-input" style={{ width: '60px', padding: '0.3rem 0.5rem', textAlign: 'center' }} value={pillars.education} onChange={(e) => handlePillarChange('education', e.target.value)} />
                <span className="legend-value">%</span>
              </div>
            </div>
            <div className="legend-item" style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
              <span className="legend-color-label">Testimonials</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <input type="number" min="0" max="100" className="form-input" style={{ width: '60px', padding: '0.3rem 0.5rem', textAlign: 'center' }} value={pillars.testimonials} onChange={(e) => handlePillarChange('testimonials', e.target.value)} />
                <span className="legend-value">%</span>
              </div>
            </div>
            <div className="legend-item" style={{ borderLeft: '4px solid #e5e7eb' }}>
              <span className="legend-color-label">Offers</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <input type="number" min="0" max="100" className="form-input" style={{ width: '60px', padding: '0.3rem 0.5rem', textAlign: 'center' }} value={pillars.offers} onChange={(e) => handlePillarChange('offers', e.target.value)} />
                <span className="legend-value">%</span>
              </div>
            </div>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSaveStrategy} style={{ width: '100%' }} disabled={saving}>
          <Target size={18} />
          {saving ? 'Saving...' : 'Lock in Content Ratios'}
        </button>

        {statusMsg && (
          <div style={{ 
            marginTop: '1.5rem', 
            padding: '1rem', 
            borderRadius: '8px', 
            backgroundColor: statusMsg.includes('Error') ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)', 
            border: statusMsg.includes('Error') ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(16, 185, 129, 0.2)', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            color: statusMsg.includes('Error') ? '#ef4444' : '#10b981', 
            fontSize: '0.85rem' 
          }}>
            <AlertCircle size={16} />
            {statusMsg}
          </div>
        )}
      </div>

      {/* Right Column: Posting Schedules & Feedback Optimizer Logs */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Schedule & Continuous Loop</h2>
          <p className="card-subtitle">Calendar allocation rules and feedback adjustments</p>
        </div>

        <h3 style={{ fontSize: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Calendar size={16} style={{ color: 'var(--accent-orange)' }} />
          Auto-Posting Schedule (Calculated by AI Engine)
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2.5rem' }}>
          {schedule.map((item, index) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1.25rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.day} @ {item.time}</span>
                <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: '600' }}>{item.objective}</h4>
              </div>
              <span className={`badge ${
                item.pillar === 'Promotion' ? 'badge-orange' : 
                item.pillar === 'Education' ? 'badge-purple' : 
                item.pillar === 'Testimonials' ? 'badge-cyan' : 'badge-secondary'
              }`} style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}>
                {item.pillar}
              </span>
            </div>
          ))}
        </div>

        <h3 style={{ fontSize: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Sparkles size={16} style={{ color: 'var(--accent-purple)' }} />
          Continuous Learning Feedback Logs
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {learningLog.map((log) => (
            <div key={log.id} style={{ padding: '1rem', backgroundColor: 'rgba(139, 92, 246, 0.03)', border: '1px solid rgba(139, 92, 246, 0.12)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.75rem' }}>
              <RefreshCw size={18} style={{ color: 'var(--accent-purple)', flexShrink: 0, marginTop: '0.1rem' }} />
              <div>
                <p style={{ fontSize: '0.85rem', color: '#f3f4f6', lineHeight: '1.4' }}>{log.description}</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.3rem' }}>{log.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
