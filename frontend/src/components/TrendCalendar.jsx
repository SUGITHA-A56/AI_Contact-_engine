import React from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';

export default function TrendCalendar({ onSelectTrend }) {
  const upcomingTrends = [
    { id: 1, name: 'Diwali Celebration', date: 'October/November', type: 'Festival', severity: 'High Impact', description: 'Major sweet-giving and family gathering festival across India. Demand for bakery boxes and gift hampers peaks.', placeholderPrompt: 'Diwali Sweets & Gift Box Hamper Promotion' },
    { id: 2, name: 'Pongal / Makar Sankranti', date: 'January 14', type: 'Festival', severity: 'High Impact', description: 'Traditional harvest festival in Chennai and South India. Focus on sweet puddings and traditional flavors.', placeholderPrompt: 'Pongal Traditional Cake & Savories Bundle Offer' },
    { id: 3, name: 'Holi Festival of Colors', date: 'March', type: 'Festival', severity: 'Medium Impact', description: 'Spring festival of colors. High social media engagement potential with bright colorful creative graphics.', placeholderPrompt: 'Holi Colors Celebration Splashed Cookie Pack' },
    { id: 4, name: 'Independence Day', date: 'August 15', type: 'National holiday', severity: 'Medium Impact', description: 'Tri-color cupcakes, cakes, and social campaigns highlighting unity and community catering.', placeholderPrompt: 'Independence Day Tri-Color Cupcake Box Special' }
  ];

  return (
    <div className="glass-card">
      <div className="card-header">
        <h2 className="card-title">Trend Intelligence Module</h2>
        <p className="card-subtitle">Auto-discover upcoming Indian festivals and local events to trigger seasonal marketing campaigns</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '2rem', padding: '1rem', border: '1px solid rgba(255, 122, 0, 0.2)', backgroundColor: 'var(--accent-orange-glow)', borderRadius: 'var(--radius-md)' }}>
        <Sparkles size={18} style={{ color: 'var(--accent-orange)' }} />
        <p style={{ fontSize: '0.85rem', color: '#fff', fontWeight: '500' }}>
          <strong>Seasonal Alert:</strong> Chennai bakers traditionally see a 40% increase in order volume during the Diwali and Pongal seasons. Tap a card to auto-compile a custom campaign!
        </p>
      </div>

      <div className="calendar-grid">
        {upcomingTrends.map((trend) => (
          <div 
            key={trend.id} 
            className="glass-card trend-card"
            onClick={() => onSelectTrend(trend.placeholderPrompt)}
            style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.01)', 
              borderColor: 'var(--border-glass)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyCenter: 'space-between', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <span className="trend-date">{trend.date}</span>
                <span className={`badge ${trend.severity === 'High Impact' ? 'badge-orange' : 'badge-purple'}`} style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem' }}>
                  {trend.severity}
                </span>
              </div>
              <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '0.75rem' }}>{trend.name}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginBottom: '1.5rem' }}>
                {trend.description}
              </p>
            </div>
            
            <div style={{ 
              marginTop: 'auto', 
              paddingTop: '1rem', 
              borderTop: '1px solid var(--border-glass)', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              color: 'var(--accent-orange)',
              fontWeight: '600',
              fontSize: '0.85rem'
            }}>
              <span>Compile Campaign</span>
              <ChevronRight size={16} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
