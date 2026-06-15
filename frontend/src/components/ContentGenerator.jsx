import React, { useState, useEffect, useRef } from 'react';
import { Send, FileText, Image, Copy, Check, Download } from 'lucide-react';

export default function ContentGenerator({ token, businessProfile }) {
  const [prompt, setPrompt] = useState('Diwali Special Celebration');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ragContext, setRagContext] = useState(null);
  
  const [postData, setPostData] = useState({
    caption: '✨ Bring sweetness to your Diwali celebrations with Chennai Bakers! 🪔\n\nWe are excited to share our festive special: Premium Chocolate Fudge Cake and chewy Butter Chocolate Chip Cookies. Perfect for gifting your loved ones or sharing with family during this festive season! 🎁\n\nOrder today to get freshly baked, premium treats delivered right to your home in Chennai. Happy Diwali! 🪔✨',
    hashtags: '#DiwaliSpecials #ChennaiBakers #FreshlyBaked #DiwaliCakes #ChennaiFoodie #FestiveTreats #IndianFestivals',
    creativeTitle: 'Diwali Special Offer',
    creativeSubtitle: 'Chennai Bakers',
    cardBackground: '#1e1b4b',
    cardTextColor: '#ffffff',
    cardAccentColor: '#ff7a00',
    cardShapeType: 'circles'
  });

  const svgRef = useRef(null);

  // Sync temp prompt if set by Trend Calendar
  useEffect(() => {
    const tempPrompt = localStorage.getItem('social_temp_prompt');
    if (tempPrompt) {
      setPrompt(tempPrompt);
      localStorage.removeItem('social_temp_prompt');
    }
  }, []);

  // Generate content from API or mock locally
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt) return;
    setLoading(true);
    setRagContext(null);

    // Mock a quick semantic retrieve for demo visibility
    const catalogData = localStorage.getItem('social_business_products');
    const catalog = catalogData ? JSON.parse(catalogData) : [];
    
    // Simple mock RAG term matching
    const matchingProducts = catalog.filter(p => 
      p.name.toLowerCase().includes(prompt.toLowerCase()) ||
      p.description.toLowerCase().includes(prompt.toLowerCase()) ||
      (prompt.toLowerCase().includes('diwali') && (p.name.includes('Chocolate') || p.name.includes('Cookie')))
    );

    const contextSnippet = matchingProducts.length > 0 
      ? matchingProducts.map(p => `[Product Memory: ${p.name} - ${p.description}]`).join('\n')
      : '[General Context Memory: Standard high-quality family bakery catering located in Chennai]';

    if (token) {
      try {
        const res = await fetch('/api/content/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ prompt, context: contextSnippet })
        });
        if (res.ok) {
          const data = await res.json();
          setPostData(data.post);
          setRagContext(data.ragContext);
        } else {
          runLocalMockGeneration(contextSnippet);
        }
      } catch (err) {
        runLocalMockGeneration(contextSnippet);
      }
    } else {
      setTimeout(() => {
        runLocalMockGeneration(contextSnippet);
      }, 1500); // simulate delay
    }
  };

  const runLocalMockGeneration = (contextSnippet) => {
    setRagContext({
      source: 'Local Catalog Vector DB Search',
      retrievedItems: contextSnippet,
      tokensUsed: 142
    });

    const isChocolate = prompt.toLowerCase().includes('chocolate') || prompt.toLowerCase().includes('diwali');
    const businessName = businessProfile?.businessName || 'Chennai Bakers';
    const location = businessProfile?.location || 'Chennai';

    setPostData({
      caption: `✨ Celebrate ${prompt} with the finest treats from ${businessName}! 🧁\n\nFreshly crafted with love and premium ingredients. ${isChocolate ? 'Our delicious Chocolate Fudge Cake and Butter Chocolate Chip Cookies are waiting to make your day special!' : 'Experience our wide range of handcrafted cakes and savories.'}\n\nAvailable today at our main store in ${location}. Contact us to place your custom order! 📞🎉`,
      hashtags: `#${prompt.replace(/\s+/g, '')} #${businessName.replace(/\s+/g, '')} #FreshlyBaked #Handcrafted #${location}Foodie #SupportLocal`,
      creativeTitle: prompt.toUpperCase(),
      creativeSubtitle: businessName,
      cardBackground: businessProfile?.backgroundColor || '#0a0c10',
      cardTextColor: '#ffffff',
      cardAccentColor: businessProfile?.primaryColor || '#ff7a00',
      cardShapeType: prompt.toLowerCase().includes('diwali') ? 'stars' : 'circles'
    });
    setLoading(false);
  };

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(`${postData.caption}\n\n${postData.hashtags}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `${postData.creativeTitle.replace(/\s+/g, '_')}_post.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handleDownloadPNG = () => {
    if (!svgRef.current) return;

    const svgElement = svgRef.current;
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    
    const URLObject = window.URL || window.webkitURL || window;
    const blobURL = URLObject.createObjectURL(svgBlob);
    
    const image = new window.Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, 1080, 1080);
      
      const pngURL = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngURL;
      downloadLink.download = `${postData.creativeTitle.replace(/\s+/g, '_')}_post.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    image.src = blobURL;
  };


  return (
    <div className="grid-2">
      {/* Left Column: Input Prompt & LLM Content Outputs */}
      <div className="glass-card" style={{ position: 'relative' }}>
        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p style={{ fontFamily: 'var(--font-heading)', fontWeight: '600' }}>AI Context Engine compiling RAG prompt...</p>
          </div>
        )}

        <div className="card-header">
          <h2 className="card-title">Content Engine</h2>
          <p className="card-subtitle">Generate optimized captions and creative visuals via Google Gemini</p>
        </div>

        {/* Prompt Input Form */}
        <form onSubmit={handleGenerate} style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1 }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Christmas Special Cookies discount" 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Send size={16} />
            Generate
          </button>
        </form>

        {/* RAG Context Monitor */}
        {ragContext && (
          <div style={{ padding: '1rem', border: '1px solid rgba(6, 182, 212, 0.2)', backgroundColor: 'rgba(6, 182, 212, 0.03)', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>
              <FileText size={14} />
              AI Context Engine - Active RAG Injections
            </h4>
            <pre style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', fontFamily: 'monospace', lineHeight: '1.4' }}>
              {ragContext.retrievedItems}
            </pre>
          </div>
        )}

        {/* Copy Outputs */}
        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label className="form-label">Generated Instagram/Social Caption</label>
          <textarea 
            className="form-textarea" 
            readOnly 
            value={postData.caption}
            style={{ minHeight: '180px', color: '#f3f4f6', backgroundColor: 'rgba(0, 0, 0, 0.15)' }}
          ></textarea>
        </div>

        <div className="form-group" style={{ marginBottom: '2rem' }}>
          <label className="form-label">Suggested Hashtags</label>
          <input 
            type="text" 
            className="form-input" 
            readOnly 
            value={postData.hashtags}
            style={{ color: 'var(--accent-purple)', backgroundColor: 'rgba(0, 0, 0, 0.15)' }}
          />
        </div>

        <button className="btn btn-primary" onClick={handleCopyCaption} style={{ width: '100%' }}>
          {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} />}
          {copied ? 'Caption Copied!' : 'Copy Caption'}
        </button>
      </div>

      {/* Right Column: Creative Visual SVG Template Editor & Exporter */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Creative Generation Engine</h2>
          <p className="card-subtitle">Zero-cost vector template generator using brand aesthetics</p>
        </div>

        {/* Creative Canvas Container */}
        <div className="creative-canvas-container">
          <div className="canvas-preview">
            <svg 
              ref={svgRef} 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 1080 1080" 
              className="svg-render-element"
            >
              {/* Outer Background */}
              <rect width="1080" height="1080" fill={postData.cardBackground} />
              
              {/* Subtle Shapes background */}
              {postData.cardShapeType === 'circles' && (
                <>
                  <circle cx="200" cy="200" r="300" fill={postData.cardAccentColor} opacity="0.15" />
                  <circle cx="900" cy="800" r="400" fill={postData.cardAccentColor} opacity="0.08" />
                  <circle cx="850" cy="150" r="150" fill={postData.cardAccentColor} opacity="0.12" />
                </>
              )}
              
              {postData.cardShapeType === 'stars' && (
                <>
                  <path d="M 540,100 L 580,250 L 730,250 L 610,340 L 650,490 L 540,400 L 430,490 L 470,340 L 350,250 L 500,250 Z" fill={postData.cardAccentColor} opacity="0.15" transform="translate(-300, -100) scale(0.6)" />
                  <path d="M 540,100 L 580,250 L 730,250 L 610,340 L 650,490 L 540,400 L 430,490 L 470,340 L 350,250 L 500,250 Z" fill={postData.cardAccentColor} opacity="0.1" transform="translate(600, 400) scale(0.8)" />
                  <path d="M 540,100 L 580,250 L 730,250 L 610,340 L 650,490 L 540,400 L 430,490 L 470,340 L 350,250 L 500,250 Z" fill={postData.cardAccentColor} opacity="0.12" transform="translate(100, 700) scale(0.5)" />
                </>
              )}

              {/* Decorative Border line */}
              <rect x="50" y="50" width="980" height="980" fill="none" stroke={postData.cardAccentColor} strokeWidth="10" opacity="0.3" rx="20" />

              {/* Slogan Title */}
              <text 
                x="540" 
                y="540" 
                textAnchor="middle" 
                fill={postData.cardTextColor} 
                fontSize="68" 
                fontFamily="Outfit" 
                fontWeight="800"
                letterSpacing="-0.02em"
              >
                {postData.creativeTitle.toUpperCase()}
              </text>

              {/* Subtitle / Brand Name */}
              <text 
                x="540" 
                y="630" 
                textAnchor="middle" 
                fill={postData.cardAccentColor} 
                fontSize="36" 
                fontFamily="Outfit" 
                fontWeight="600"
                letterSpacing="0.1em"
              >
                {postData.creativeSubtitle.toUpperCase()}
              </text>

              {/* Tagline Footer */}
              <rect x="340" y="860" width="400" height="80" rx="40" fill={postData.cardAccentColor} opacity="0.9" />
              <text 
                x="540" 
                y="910" 
                textAnchor="middle" 
                fill="#ffffff" 
                fontSize="28" 
                fontFamily="Inter" 
                fontWeight="700"
              >
                ORDER FRESH TODAY
              </text>

              {/* Stamp Logo icon */}
              <g transform="translate(490, 260) scale(1.5)">
                <rect width="66" height="66" rx="14" fill={postData.cardAccentColor} />
                <path d="M 18,33 Q 33,18 48,33 T 48,50" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                <circle cx="33" cy="25" r="5" fill="#ffffff" />
              </g>
            </svg>
          </div>

          {/* Color & Accent selectors */}
          <div style={{ width: '100%', maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '1rem', border: '1px solid var(--border-glass)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '0.95rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Image size={16} />
              Aesthetics Customizer
            </h4>
            
            <div className="grid-3" style={{ gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>BG Color</label>
                <input type="color" className="form-input" style={{ padding: '0.2rem', height: '36px' }} value={postData.cardBackground} onChange={(e) => setPostData({ ...postData, cardBackground: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Text Color</label>
                <input type="color" className="form-input" style={{ padding: '0.2rem', height: '36px' }} value={postData.cardTextColor} onChange={(e) => setPostData({ ...postData, cardTextColor: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Accent Color</label>
                <input type="color" className="form-input" style={{ padding: '0.2rem', height: '36px' }} value={postData.cardAccentColor} onChange={(e) => setPostData({ ...postData, cardAccentColor: e.target.value })} />
              </div>
            </div>

            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Card Title</label>
                <input type="text" className="form-input" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} value={postData.creativeTitle} onChange={(e) => setPostData({ ...postData, creativeTitle: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Shapes Type</label>
                <select className="form-select" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} value={postData.cardShapeType} onChange={(e) => setPostData({ ...postData, cardShapeType: e.target.value })}>
                  <option value="circles">Abstract Circles</option>
                  <option value="stars">Celebration Stars</option>
                </select>
              </div>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="canvas-controls">
            <button className="btn btn-secondary" onClick={handleDownloadSVG} style={{ flex: 1 }}>
              <Download size={16} />
              SVG Vector
            </button>
            <button className="btn btn-primary" onClick={handleDownloadPNG} style={{ flex: 1 }}>
              <Download size={16} />
              PNG Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
