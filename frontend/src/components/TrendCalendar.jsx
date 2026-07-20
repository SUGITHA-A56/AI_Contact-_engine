import React, { useState, useEffect } from 'react';
import { ChevronRight, Sparkles, Briefcase, Layers, Package, Target, TrendingUp } from 'lucide-react';

export default function TrendCalendar({ businessProfile, onSelectTrend, username }) {
  const bizName = businessProfile?.businessName || 'My Business';
  const industry = (businessProfile?.industry || 'Business').toLowerCase();
  const location = businessProfile?.location || '';
  const targetAudience = businessProfile?.targetAudience || '';

  const [products, setProducts] = useState([]);
  const [pillars, setPillars] = useState({ promotion: 40, education: 30, testimonials: 20, offers: 10 });

  const getStorageKey = (base) => {
    return username ? `${base}_${username}` : base;
  };

  // Load products and strategy pillars from localStorage
  useEffect(() => {
    const savedProducts = localStorage.getItem(getStorageKey('social_business_products'));
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
    const savedPillars = localStorage.getItem(getStorageKey('social_strategy_pillars'));
    if (savedPillars) {
      setPillars(JSON.parse(savedPillars));
    }
  }, [username, businessProfile]);

  const isBakery = industry.includes('bakery') || industry.includes('cake') || industry.includes('food') || bizName.toLowerCase().includes('baker') || bizName.toLowerCase().includes('cake');
  const isFashion = industry.includes('cloth') || industry.includes('shop') || industry.includes('boutique') || industry.includes('fashion') || industry.includes('wear') || bizName.toLowerCase().includes('cloth') || bizName.toLowerCase().includes('boutique') || bizName.toLowerCase().includes('wear') || bizName.toLowerCase().includes('prince');

  let seasonalAlertText = '';
  let upcomingTrends = [];
  let businessSpecificTips = [];

  if (isBakery) {
    seasonalAlertText = `${bizName} traditionally sees a 40% increase in order volume during the Diwali and Pongal seasons. Tap a card to auto-compile a custom campaign!`;
    upcomingTrends = [
      { id: 1, name: 'Diwali Celebration', date: 'October/November', type: 'Festival', severity: 'High Impact', description: 'Major sweet-giving and family gathering festival across India. Demand for bakery boxes and gift hampers peaks.', placeholderPrompt: 'Diwali Festive Cookies & Cakes' },
      { id: 2, name: 'Pongal / Makar Sankranti', date: 'January 14', type: 'Festival', severity: 'High Impact', description: 'Traditional harvest festival in Chennai and South India. Focus on sweet puddings and traditional flavors.', placeholderPrompt: 'Pongal Harvest Feast Cakes' },
      { id: 3, name: 'Holi Festival of Colors', date: 'March', type: 'Festival', severity: 'Medium Impact', description: 'Spring festival of colors. High social media engagement potential with bright colorful creative graphics.', placeholderPrompt: 'Holi Colorful Cupcake Box' },
      { id: 4, name: 'Independence Day', date: 'August 15', type: 'National holiday', severity: 'Medium Impact', description: 'Tri-color cupcakes, cakes, and social campaigns highlighting unity and community catering.', placeholderPrompt: 'Independence Day Tri-Color Cupcake Box Special' }
    ];
    businessSpecificTips = [
      { id: 'b1', title: 'Weekend Fresh Batch Promo', pillar: 'Promotion', description: 'Highlight your freshly baked weekend specials. Feature your best-selling cakes and cookies with a "fresh out of oven" angle.' },
      { id: 'b2', title: 'Baking Tips & Recipes', pillar: 'Education', description: 'Share behind-the-scenes baking tips, ingredient quality stories, or quick dessert recipes using your products.' },
      { id: 'b3', title: 'Customer Review Spotlight', pillar: 'Testimonials', description: 'Feature a happy customer review with their order photo. Build trust through social proof and user-generated content.' },
      { id: 'b4', title: 'Combo Offer & Festive Boxes', pillar: 'Offers', description: 'Create curated combo boxes for festivals. Bundle cakes, cookies, and savories at a special discounted price.' }
    ];
  } else if (isFashion) {
    seasonalAlertText = `${bizName} traditionally sees a 55% increase in apparel shopping and styling visits during the Diwali and Pongal seasons. Tap a card to compile a campaign!`;
    upcomingTrends = [
      { id: 1, name: 'Diwali Celebration', date: 'October/November', type: 'Festival', severity: 'High Impact', description: 'Major shopping and clothing gifting festival across India. High demand for custom designer sarees and boutique kurtas.', placeholderPrompt: 'Diwali Designer Festive Wear' },
      { id: 2, name: 'Pongal / Makar Sankranti', date: 'January 14', type: 'Festival', severity: 'High Impact', description: 'Traditional harvest festival. Focus on traditional silk dhotis, cotton sarees, and family shopping discount offers.', placeholderPrompt: 'Pongal Traditional Silk Dhoti & Sarees' },
      { id: 3, name: 'Holi Festival of Colors', date: 'March', type: 'Festival', severity: 'Medium Impact', description: 'Spring festival of colors. High potential for white ethnic kurtas, splash-resistant fabrics, and designer wear sales.', placeholderPrompt: 'Holi Vibrant Colors Kurtas' },
      { id: 4, name: 'Independence Day', date: 'August 15', type: 'National holiday', severity: 'Medium Impact', description: 'Tri-color apparel designs, local flags styling highlights, and national holiday sales.', placeholderPrompt: 'Independence Day Tri-Color Special Apparel' }
    ];
    businessSpecificTips = [
      { id: 'b1', title: 'New Arrival Showcase', pillar: 'Promotion', description: 'Feature your latest collection arrivals with high-quality visual lookbooks and model styling shots.' },
      { id: 'b2', title: 'Style Guide & Trends', pillar: 'Education', description: 'Share seasonal fashion tips, outfit pairing ideas, and fabric care guides that educate your audience.' },
      { id: 'b3', title: 'Customer Style Spotlight', pillar: 'Testimonials', description: 'Feature customer photos wearing your outfits. Encourage user-generated content with a dedicated hashtag.' },
      { id: 'b4', title: 'Flash Sale & Discounts', pillar: 'Offers', description: 'Run limited-time flash sales on select categories. Create urgency with countdown offers and bundle deals.' }
    ];
  } else {
    seasonalAlertText = `${bizName} traditionally sees a 30% increase in client outreach and inquiries during major holidays. Tap a card to compile a campaign!`;
    upcomingTrends = [
      { id: 1, name: 'Diwali Celebration', date: 'October/November', type: 'Festival', severity: 'High Impact', description: 'Major holiday and corporate gifting season. High customer reach with customized seasonal brand packages and greetings.', placeholderPrompt: 'Diwali Seasonal Brand Special' },
      { id: 2, name: 'Pongal / Makar Sankranti', date: 'January 14', type: 'Festival', severity: 'High Impact', description: 'Traditional South Indian harvest holiday. Focus on local service incentives, corporate sponsorships, and client gifts.', placeholderPrompt: 'Pongal Community Outreach Offer' },
      { id: 3, name: 'Holi Festival of Colors', date: 'March', type: 'Festival', severity: 'Medium Impact', description: 'Spring festival. Vibrant marketing campaigns, custom seasonal packages, and customer discount offers.', placeholderPrompt: 'Holi Color Burst Campaign' },
      { id: 4, name: 'Independence Day', date: 'August 15', type: 'National holiday', severity: 'Medium Impact', description: 'National holiday specials, community initiatives, and corporate client celebrations.', placeholderPrompt: 'Independence Day Brand Special Campaign' }
    ];
    businessSpecificTips = [
      { id: 'b1', title: 'Service Spotlight', pillar: 'Promotion', description: 'Highlight your core services with detailed benefits, use cases, and client success metrics.' },
      { id: 'b2', title: 'How-To Guides', pillar: 'Education', description: 'Share educational content about your industry, best practices, and tips that position you as an authority.' },
      { id: 'b3', title: 'Client Success Stories', pillar: 'Testimonials', description: 'Feature detailed case studies and testimonials that demonstrate real results for your clients.' },
      { id: 'b4', title: 'Seasonal Packages', pillar: 'Offers', description: 'Create bundled service packages for holidays with exclusive pricing and added value incentives.' }
    ];
  }

  return (
    <div className="grid-2">
      {/* Left Column: Business Context & Product-Centric Recommendations */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Business Context Intelligence</h2>
          <p className="card-subtitle">Your business profile, product catalog, and recommended content pillars</p>
        </div>

        {/* Business Summary Card */}
        <div style={{ 
          padding: '1.25rem', 
          border: '1px solid var(--border-glass)', 
          borderRadius: 'var(--radius-md)', 
          backgroundColor: 'rgba(37, 99, 235, 0.03)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Briefcase size={20} style={{ color: 'var(--accent-blue)' }} />
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: '700' }}>Business Profile</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Business Name</span>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600', marginTop: '0.2rem' }}>{bizName}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Industry</span>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600', marginTop: '0.2rem', textTransform: 'capitalize' }}>{industry || 'Not set'}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Location</span>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600', marginTop: '0.2rem' }}>{location || 'Not set'}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target Audience</span>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600', marginTop: '0.2rem' }}>{targetAudience || 'Not set'}</p>
            </div>
          </div>
        </div>

        {/* Content Pillar Ratios */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Target size={18} style={{ color: 'var(--accent-purple)' }} />
            <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: '700' }}>Content Pillar Strategy (current ratios)</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="badge badge-orange" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Promotion: {pillars.promotion}%</span>
            <span className="badge badge-purple" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Education: {pillars.education}%</span>
            <span className="badge badge-cyan" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Testimonials: {pillars.testimonials}%</span>
            <span className="badge badge-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', border: '1px solid var(--border-glass)' }}>Offers: {pillars.offers}%</span>
          </div>
        </div>

        {/* Product Catalog Summary */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Package size={18} style={{ color: 'var(--accent-orange)' }} />
            <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: '700' }}>Product Catalog ({products.length} items)</h3>
          </div>
          {products.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              No products in catalog yet. Go to Business Profile to add products for better AI context.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '240px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {products.map((product) => (
                <div key={product.id} style={{ 
                  padding: '0.75rem 1rem', 
                  border: '1px solid var(--border-glass)', 
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600' }}>{product.name}</span>
                    <span className="badge badge-orange" style={{ padding: '0.1rem 0.5rem', fontSize: '0.65rem' }}>{product.category}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.3' }}>{product.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Business-Specific Campaign Recommendations */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: '700' }}>Recommended Campaigns for {bizName}</h3>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: '1.4' }}>
            These content ideas are tailored to your business type and aligned with your content pillar strategy:
          </p>
          {businessSpecificTips.map((tip) => (
            <div 
              key={tip.id}
              className="glass-card trend-card"
              onClick={() => onSelectTrend(tip.title)}
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.01)', 
                borderColor: 'var(--border-glass)',
                padding: '1rem',
                marginBottom: '0.75rem',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: '600' }}>{tip.title}</h4>
                <span className={`badge ${
                  tip.pillar === 'Promotion' ? 'badge-orange' : 
                  tip.pillar === 'Education' ? 'badge-purple' : 
                  tip.pillar === 'Testimonials' ? 'badge-cyan' : 'badge-secondary'
                }`} style={{ padding: '0.1rem 0.5rem', fontSize: '0.65rem', border: '1px solid var(--border-glass)' }}>
                  {tip.pillar}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{tip.description}</p>
              <div style={{ 
                marginTop: '0.75rem',
                display: 'flex', 
                justifyContent: 'flex-end', 
                alignItems: 'center',
                color: 'var(--accent-blue)',
                fontWeight: '600',
                fontSize: '0.8rem',
                gap: '0.3rem'
              }}>
                <TrendingUp size={14} />
                <span>Use as Campaign</span>
                <ChevronRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Seasonal Trends Calendar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-card">
          <div className="card-header">
            <h2 className="card-title">Trend Intelligence Calendar</h2>
            <p className="card-subtitle">Auto-discover upcoming Indian festivals and local events to trigger seasonal marketing campaigns</p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '2rem', padding: '1rem', border: '1px solid rgba(37, 99, 235, 0.2)', backgroundColor: 'var(--accent-blue-glow)', borderRadius: 'var(--radius-md)' }}>
            <Sparkles size={18} style={{ color: 'var(--accent-blue)' }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '500' }}>
              <strong>Seasonal Alert:</strong> {seasonalAlertText}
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
                  justifyContent: 'space-between',
                  padding: '1.25rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <span className="trend-date">{trend.date}</span>
                    <span className={`badge ${trend.severity === 'High Impact' ? 'badge-orange' : 'badge-purple'}`} style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem' }}>
                      {trend.severity}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>{trend.name}</h3>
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
                  color: 'var(--accent-blue)',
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

        {/* Industry-specific Product Prompts */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Layers size={18} style={{ color: 'var(--accent-purple)' }} />
            <div>
              <h3 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: '700' }}>Quick Campaign Prompts</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>One-click prompts to generate content for your products</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {products.length > 0 ? (
              products.slice(0, 4).map((product) => (
                <div 
                  key={product.id}
                  onClick={() => onSelectTrend(`Promote ${product.name} - ${product.category}`)}
                  style={{ 
                    padding: '0.75rem 1rem', 
                    border: '1px solid var(--border-glass)', 
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'var(--transition-smooth)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-glass)'}
                >
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '500' }}>{product.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>({product.category})</span>
                  </div>
                  <ChevronRight size={14} style={{ color: 'var(--accent-blue)' }} />
                </div>
              ))
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '0.5rem 0' }}>
                Add products in Business Profile to see quick campaign prompts here.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
