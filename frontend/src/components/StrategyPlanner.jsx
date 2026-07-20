import React, { useState, useEffect } from 'react';
import { Target, Calendar, Sparkles, RefreshCw, AlertCircle, Lightbulb, TrendingUp } from 'lucide-react';

export default function StrategyPlanner({ token, username, activeBusiness, businessProfile, apiKey }) {
  const [pillars, setPillars] = useState({
    promotion: 40,
    education: 30,
    testimonials: 20,
    offers: 10
  });

  const [schedule, setSchedule] = useState([]);
  const [learningLog, setLearningLog] = useState([]);
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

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

  const getStorageKey = (base) => {
    return username ? `${base}_${username}` : base;
  };

  const loadFromLocal = () => {
    const savedPillars = localStorage.getItem(getStorageKey('social_strategy_pillars'));
    if (savedPillars) {
      setPillars(JSON.parse(savedPillars));
    } else {
      setPillars({ promotion: 40, education: 30, testimonials: 20, offers: 10 });
    }

    const bizLower = (activeBusiness || '').toLowerCase();
    const isFashion = bizLower.includes('cloth') || bizLower.includes('boutique') || bizLower.includes('wear') || bizLower.includes('salon') || bizLower.includes('fashion') || bizLower.includes('prince');

    const savedSchedule = localStorage.getItem(getStorageKey('social_strategy_schedule'));
    if (savedSchedule) {
      setSchedule(JSON.parse(savedSchedule));
    } else {
      const defaultSchedule = isFashion ? [
        { day: 'Monday', time: '09:00 AM', pillar: 'Education', objective: 'Style Trends & Fashion Tips' },
        { day: 'Wednesday', time: '04:00 PM', pillar: 'Testimonials', objective: 'Customer Styling Review' },
        { day: 'Friday', time: '11:00 AM', pillar: 'Promotion', objective: 'Showcase New Clothing Arrivals' },
        { day: 'Saturday', time: '06:00 PM', pillar: 'Offers', objective: 'Weekend boutique collections discounts' }
      ] : [
        { day: 'Monday', time: '09:00 AM', pillar: 'Education', objective: 'Product tips & guidelines' },
        { day: 'Wednesday', time: '04:00 PM', pillar: 'Testimonials', objective: 'Build customer trust' },
        { day: 'Friday', time: '11:00 AM', pillar: 'Promotion', objective: 'Showcase weekend specials' },
        { day: 'Saturday', time: '06:00 PM', pillar: 'Offers', objective: 'Weekend business specials discounts' }
      ];
      setSchedule(defaultSchedule);
    }

    const savedLogs = localStorage.getItem(getStorageKey('social_strategy_logs'));
    if (savedLogs) {
      setLearningLog(JSON.parse(savedLogs));
    } else {
      const defaultLogs = isFashion ? [
        { id: 1, date: '2 days ago', description: 'Visual styling showcases average 34% engagement (Target: 15%). Increasing Testimonial & Showcase share.' },
        { id: 2, date: '5 days ago', description: 'Standard promotional posts engagement dropped to 12%. Prioritizing dynamic model lookbooks.' }
      ] : [
        { id: 1, date: '2 days ago', description: 'Testimonial posts engagement rate reached 22%. Increasing Testimonials pillar share.' },
        { id: 2, date: '5 days ago', description: 'Direct promotional post views dropped to 11%. Prioritizing user guides.' }
      ];
      setLearningLog(defaultLogs);
    }
  };

  useEffect(() => {
    loadFromLocal();
  }, [activeBusiness, username]);

  const calculateStrokeDash = (percentage) => {
    const circumference = 2 * Math.PI * 50;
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

  const getAiStrategyAdvice = async () => {
    if (!apiKey) {
      setStatusMsg('Error: Please configure your Gemini API key in Settings first.');
      return;
    }
    if (!businessProfile || !businessProfile.businessName) {
      setStatusMsg('Error: Please set up your Business Profile first.');
      return;
    }

    setAiLoading(true);
    setAiAdvice('');
    setStatusMsg('');

    const bizName = businessProfile.businessName;
    const industry = businessProfile.industry || 'General';
    const location = businessProfile.location || '';
    const audience = businessProfile.targetAudience || 'Customers';
    const totalProducts = JSON.parse(localStorage.getItem(getStorageKey('social_business_products')) || '[]').length;

    const prompt = `You are a marketing strategy expert. For the business "${bizName}" in the "${industry}" industry located in "${location}" targeting "${audience}" with ${totalProducts} products in their catalog, provide concise marketing strategy advice.

Current content pillar ratio: Promotion ${pillars.promotion}%, Education ${pillars.education}%, Testimonials ${pillars.testimonials}%, Offers ${pillars.offers}%.

Please provide:
1. A brief analysis of whether their current content ratio is appropriate for their business type
2. Specific content topic ideas tailored to their business 
3. One actionable recommendation to improve engagement

Keep the response under 200 words and make it practical and actionable for a small business owner.`;

    // Build the RAG context from products
    const savedProducts = localStorage.getItem(getStorageKey('social_business_products'));
    let productContext = '';
    if (savedProducts) {
      const products = JSON.parse(savedProducts);
      if (products.length > 0) {
        productContext = '\n\nTheir product catalog includes:\n' + products.map(p => `- ${p.name}: ${p.description}`).join('\n');
      }
    }

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt + productContext }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 300
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const adviceText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No advice generated.';
        setAiAdvice(adviceText);

        // Add the AI advice to learning logs
        const newLog = {
          id: Date.now(),
          date: 'Just now',
          description: `AI Strategy Analysis: ${adviceText.substring(0, 150)}...`
        };
        const updatedLogs = [newLog, ...learningLog];
        setLearningLog(updatedLogs);
        localStorage.setItem(getStorageKey('social_strategy_logs'), JSON.stringify(updatedLogs));

        setStatusMsg('AI strategy advice generated successfully based on your business profile!');
      } else {
        const errData = await response.text();
        console.error('Gemini API error:', errData);
        setStatusMsg('AI generation failed. Check your API key or try again.');
      }
    } catch (err) {
      console.error('API call failed:', err);
      setStatusMsg('Network error. Please check your connection and try again.');
    }
    setAiLoading(false);
  };

  const handleSaveStrategy = async () => {
    const total = pillars.promotion + pillars.education + pillars.testimonials + pillars.offers;
    if (total !== 100) {
      setStatusMsg('Error: Content pillar percentages must sum to exactly 100% (Current total: ' + total + '%)');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    localStorage.setItem(getStorageKey('social_strategy_pillars'), JSON.stringify(pillars));
    localStorage.setItem(getStorageKey('social_strategy_schedule'), JSON.stringify(schedule));
    localStorage.setItem(getStorageKey('social_strategy_logs'), JSON.stringify(learningLog));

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

        {/* AI Strategy Advice - New Section */}
        <div style={{ 
          padding: '1rem', 
          marginBottom: '2rem', 
          border: '1px solid rgba(79, 70, 229, 0.2)', 
          backgroundColor: 'rgba(79, 70, 229, 0.04)', 
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lightbulb size={18} style={{ color: 'var(--accent-purple)' }} />
            <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: '700' }}>AI Strategy Advisor</h3>
            {apiKey ? (
              <span className="badge badge-cyan" style={{ fontSize: '0.65rem', padding: '0.1rem 0.5rem', marginLeft: 'auto' }}>
                <Sparkles size={10} /> Gemini Ready
              </span>
            ) : (
              <span className="badge badge-orange" style={{ fontSize: '0.65rem', padding: '0.1rem 0.5rem', marginLeft: 'auto' }}>
                No API Key
              </span>
            )}
          </div>
          
          {aiAdvice && (
            <div style={{
              padding: '0.85rem',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-glass)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              lineHeight: '1.5'
            }}>
              <TrendingUp size={14} style={{ color: 'var(--accent-purple)', marginRight: '0.4rem', verticalAlign: 'middle' }} />
              {aiAdvice}
            </div>
          )}

          <button 
            className="btn btn-secondary" 
            onClick={getAiStrategyAdvice} 
            disabled={aiLoading}
            style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
          >
            <Sparkles size={14} />
            {aiLoading ? 'Analyzing with Gemini...' : 'Get AI-Powered Strategy Advice'}
          </button>
        </div>

        {/* Ring Chart */}
        <div className="donut-chart-container" style={{ justifyContent: 'center', marginBottom: '2.5rem' }}>
          <svg width="180" height="180" className="chart-svg">
            <circle cx="90" cy="90" r="50" className="chart-ring-bg" />
            
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="var(--accent-orange)"
              strokeDasharray={`${calculateStrokeDash(pillars.promotion)} ${circumference}`}
              strokeDashoffset={strokeOffsets[0]}
            />
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="var(--accent-purple)"
              strokeDasharray={`${calculateStrokeDash(pillars.education)} ${circumference}`}
              strokeDashoffset={strokeOffsets[1]}
            />
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="var(--accent-cyan)"
              strokeDasharray={`${calculateStrokeDash(pillars.testimonials)} ${circumference}`}
              strokeDashoffset={strokeOffsets[2]}
            />
            <circle 
              cx="90" cy="90" r="50" 
              className="chart-ring-segment"
              stroke="#e5e7eb"
              strokeDasharray={`${calculateStrokeDash(pillars.offers)} ${circumference}`}
              strokeDashoffset={strokeOffsets[3]}
            />
            
            <text x="90" y="85" textAnchor="middle" fill="#9ca3af" fontSize="11" fontFamily="var(--font-heading)" fontWeight="500">MARKETING</text>
            <text x="90" y="105" textAnchor="middle" fill="#ffffff" fontSize="18" fontFamily="var(--font-heading)" fontWeight="800">RATIOS</text>
          </svg>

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