import React, { useState, useEffect, useRef } from 'react';
import { Send, FileText, Image, Copy, Check, Download, Sparkles } from 'lucide-react';

export default function ContentGenerator({ token, username, businessProfile, apiKey }) {
  const [prompt, setPrompt] = useState('Diwali Special Celebration');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ragContext, setRagContext] = useState(null);
  const [aiGenerated, setAiGenerated] = useState(false);

  const svgRef = useRef(null);
  const matchingProducts = useRef([]);

  const getStorageKey = (base) => {
    return username ? base + '_' + username : base;
  };

  // Get dynamic CTA based on business industry
  const getBusinessCTA = () => {
    const industry = (businessProfile?.industry || '').toLowerCase();
    const bizName = (businessProfile?.businessName || '').toLowerCase();
    if (industry.includes('jewel') || industry.includes('gem') || industry.includes('diamond') || industry.includes('gold') ||
        bizName.includes('jewel') || bizName.includes('gem') || bizName.includes('diamond') || bizName.includes('gold') ||
        bizName.includes('royal')) {
      return 'SHOP THE COLLECTION';
    }
    if (industry.includes('bakery') || industry.includes('cake') || industry.includes('food') ||
        bizName.includes('baker') || bizName.includes('cake')) {
      return 'ORDER FRESH TODAY';
    }
    if (industry.includes('cloth') || industry.includes('fashion') || industry.includes('boutique') || industry.includes('wear')) {
      return 'SHOP NOW';
    }
    return 'VISIT US TODAY';
  };

  // Get default industry-specific content
  const getDefaultContent = () => {
    const industry = (businessProfile?.industry || '').toLowerCase();
    const bizName = businessProfile?.businessName || 'My Business';

    if (industry.includes('jewel') || industry.includes('gem') || industry.includes('diamond') || industry.includes('gold') ||
        bizName.toLowerCase().includes('jewel') || bizName.toLowerCase().includes('gem') || bizName.toLowerCase().includes('royal')) {
      return {
        caption: '✨ Sparkle this festive season with ' + bizName + ' exquisite jewellery collection! 💎\n\nDiscover handcrafted gold, diamond, and gemstone pieces designed to make every moment special. Perfect for Diwali celebrations, weddings, and everyday elegance.\n\nVisit our store today and explore timeless designs crafted just for you! 🌟👑',
        hashtags: '#RoyalGems #JewelleryCollection #FestiveSpecial #GoldJewellery #DiamondJewellery #Handcrafted #ChennaiJewellery',
        creativeTitle: 'FESTIVE SPECIAL',
        creativeSubtitle: bizName,
        cardBackground: '#1a0a2e',
        cardTextColor: '#ffffff',
        cardAccentColor: '#ffd700',
        cardShapeType: 'stars'
      };
    }
    if (industry.includes('bakery') || industry.includes('cake') || industry.includes('food') ||
        bizName.toLowerCase().includes('baker') || bizName.toLowerCase().includes('cake')) {
      return {
        caption: '✨ Bring sweetness to your Diwali celebrations with ' + bizName + '! 🪔\n\nWe are excited to share our festive special treats. Perfect for gifting your loved ones or sharing with family during this festive season! 🎁\n\nOrder today to get freshly baked, premium treats delivered right to your home. Happy Diwali! 🪔✨',
        hashtags: '#DiwaliSpecials #FreshlyBaked #DiwaliCakes #ChennaiFoodie #FestiveTreats #BakingLove',
        creativeTitle: 'DIWALI SPECIAL',
        creativeSubtitle: bizName,
        cardBackground: '#1e1b4b',
        cardTextColor: '#ffffff',
        cardAccentColor: '#ff7a00',
        cardShapeType: 'stars'
      };
    }
    if (industry.includes('cloth') || industry.includes('fashion') || industry.includes('boutique') || industry.includes('wear')) {
      return {
        caption: '✨ Elevate your style this season with exclusive collections from ' + bizName + '! 👗👔\n\nCrafted with premium fabrics, perfect fits, and modern trends. Upgrade your wardrobe with our latest wear designed for every celebration!\n\nVisit us today at our boutique to discover your perfect look. 🛍️✨',
        hashtags: '#FashionStyle #WardrobeGoals #BoutiqueShopping #NewArrivals #FestiveFashion',
        creativeTitle: 'NEW ARRIVALS',
        creativeSubtitle: bizName,
        cardBackground: '#0a0c10',
        cardTextColor: '#ffffff',
        cardAccentColor: '#ff7a00',
        cardShapeType: 'circles'
      };
    }
    return {
      caption: '✨ Special celebration powered by ' + bizName + '! 🌟\n\nProviding premium solutions tailored to your needs.\n\nConnect with us to find out more! 📞💼',
      hashtags: '#PremiumQuality #BusinessSolutions #CustomerFirst #LocalBusiness',
      creativeTitle: 'SPECIAL OFFER',
      creativeSubtitle: bizName,
      cardBackground: '#0a0c10',
      cardTextColor: '#ffffff',
      cardAccentColor: '#ff7a00',
      cardShapeType: 'circles'
    };
  };

  const defaultContent = getDefaultContent();

  const [postData, setPostData] = useState({
    ...defaultContent
  });

  // Sync temp prompt if set by Trend Calendar
  useEffect(() => {
    const tempPrompt = localStorage.getItem('social_temp_prompt');
    if (tempPrompt) {
      setPrompt(tempPrompt);
      localStorage.removeItem('social_temp_prompt');
    }
  }, []);

  // Sync canvas subtitle with current business name automatically
  useEffect(() => {
    if (businessProfile?.businessName) {
      setPostData(function(prev) {
        return { ...prev, creativeSubtitle: businessProfile.businessName };
      });
    }
  }, [businessProfile]);

  // Build RAG context from catalog
  const buildRagContext = () => {
    const catalogData = localStorage.getItem(getStorageKey('social_business_products'));
    const catalog = catalogData ? JSON.parse(catalogData) : [];
    var promptText = prompt.toLowerCase();
    matchingProducts.current = catalog.filter(function(p) {
      return p.name.toLowerCase().includes(promptText) ||
        p.description.toLowerCase().includes(promptText) ||
        (promptText.includes('diwali') && (p.name.includes('Chocolate') || p.name.includes('Cookie')));
    });
    if (matchingProducts.current.length > 0) {
      return matchingProducts.current.map(function(p) {
        return '[Product Memory: ' + p.name + ' (' + p.category + ') - ' + p.description + ']';
      }).join('\n');
    }
    if (catalog.length > 0) {
      return '[Catalog: Business has ' + catalog.length + ' products]\n' + catalog.map(function(p) {
        return '- ' + p.name + ': ' + p.description;
      }).join('\n');
    }
    return '[General Context Memory: High-quality ' + (businessProfile?.industry || 'Retail') + ' brand ' + (businessProfile?.businessName || 'My Business') + ' catering to ' + (businessProfile?.targetAudience || 'Customers') + ' in ' + (businessProfile?.location || 'our store') + ']';
  };

  // Generate content using Gemini API
  const generateWithGemini = async (contextSnippet) => {
    if (!apiKey) {
      return null;
    }
    var bizName = businessProfile?.businessName || 'My Business';
    var industry = businessProfile?.industry || 'Business';
    var location = businessProfile?.location || 'our location';
    var audience = businessProfile?.targetAudience || 'our customers';
    var promptText = 'You are a creative social media marketing expert for "' + bizName + '", a ' + industry + ' business based in ' + location + ' targeting ' + audience + '.\n\nMarketing campaign topic: "' + prompt + '"\n\nContext from business knowledge base:\n' + contextSnippet + '\n\nGenerate a social media post with the following JSON structure (no markdown, just pure JSON):\n{\n  "caption": "A compelling Instagram/Facebook caption (2-3 sentences with emojis, mentioning specific products when relevant)",\n  "hashtags": "5-7 relevant hashtags separated by spaces starting with #",\n  "creativeTitle": "A short, catchy title for the post graphic (all caps, max 5 words)",\n  "creativeSubtitle": "' + bizName + '"\n}\n\nMake sure the caption includes specific product mentions, emojis, and ' + bizName + ' details. Make it actionable.';
    try {
      var response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.8, maxOutputTokens: 500 }
        })
      });
      if (!response.ok) return null;
      var data = await response.json();
      var text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      var jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try { return JSON.parse(jsonMatch[0]); } catch (e) { }
      }
      return {
        caption: text.substring(0, 500),
        hashtags: '#AI #Generated #Content',
        creativeTitle: prompt.toUpperCase(),
        creativeSubtitle: bizName
      };
    } catch (err) {
      console.error('Gemini API call failed:', err);
      return null;
    }
  };

  // Get industry-specific hashtags
  const getIndustryHashtags = () => {
    var industry = (businessProfile?.industry || '').toLowerCase();
    var bizName = (businessProfile?.businessName || '').toLowerCase();
    if (industry.includes('jewel') || industry.includes('gem') || industry.includes('diamond') || industry.includes('gold') ||
        bizName.includes('jewel') || bizName.includes('gem') || bizName.includes('royal')) {
      return '#JewelleryCollection #FestiveSpecial #GoldJewellery #DiamondJewellery #Handcrafted #FamilyBusiness';
    }
    if (industry.includes('bakery') || industry.includes('cake') || industry.includes('food') ||
        bizName.includes('baker') || bizName.includes('cake')) {
      return '#FreshlyBaked #BakingLove #SupportLocal #FestiveTreats #HomemadeGoodness';
    }
    if (industry.includes('cloth') || industry.includes('fashion') || industry.includes('boutique') || industry.includes('wear')) {
      return '#FashionStyle #WardrobeGoals #BoutiqueShopping #NewArrivals #FestiveFashion';
    }
    return '#PremiumQuality #BusinessSolutions #CustomerFirst #LocalBusiness';
  };

  // Generate content
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt) return;
    setLoading(true);
    setRagContext(null);
    setAiGenerated(false);
    var contextSnippet = buildRagContext();
    if (apiKey) {
      var geminiResult = await generateWithGemini(contextSnippet);
      if (geminiResult) {
        setRagContext({
          source: 'Google Gemini AI (RAG with Catalog)',
          retrievedItems: contextSnippet,
          tokensUsed: 'AI generated'
        });
        setPostData({
          caption: geminiResult.caption || 'AI generated caption',
          hashtags: geminiResult.hashtags || getIndustryHashtags(),
          creativeTitle: geminiResult.creativeTitle || prompt.toUpperCase(),
          creativeSubtitle: geminiResult.creativeSubtitle || (businessProfile?.businessName || 'My Business'),
          cardBackground: businessProfile?.backgroundColor || '#0a0c10',
          cardTextColor: '#ffffff',
          cardAccentColor: businessProfile?.primaryColor || '#ff7a00',
          cardShapeType: prompt.toLowerCase().includes('diwali') || prompt.toLowerCase().includes('festival') || prompt.toLowerCase().includes('holi') ? 'stars' : 'circles'
        });
        setAiGenerated(true);
        setLoading(false);
        return;
      }
    }
    if (token) {
      try {
        var res = await fetch('/api/content/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ prompt: prompt, context: contextSnippet })
        });
        if (res.ok) {
          var data = await res.json();
          setPostData(data.post);
          setRagContext(data.ragContext);
        } else {
          runLocalMockGeneration(contextSnippet);
        }
      } catch (err) {
        runLocalMockGeneration(contextSnippet);
      }
    } else {
      setTimeout(function() { runLocalMockGeneration(contextSnippet); }, 1500);
    }
  };

  const runLocalMockGeneration = (contextSnippet) => {
    setRagContext({
      source: 'Local Catalog Vector DB Search',
      retrievedItems: contextSnippet,
      tokensUsed: 142
    });
    var businessName = businessProfile?.businessName || 'My Business';
    var industry = (businessProfile?.industry || 'Business').toLowerCase();
    var location = businessProfile?.location || 'our boutique';
    var captionText, hashtagText;
    if (industry.includes('jewel') || industry.includes('gem') || industry.includes('diamond') || industry.includes('gold') ||
        businessName.toLowerCase().includes('jewel') || businessName.toLowerCase().includes('gem') || businessName.toLowerCase().includes('diamond') || businessName.toLowerCase().includes('gold') ||
        businessName.toLowerCase().includes('royal')) {
      captionText = '✨ Celebrate ' + prompt + ' with exquisite jewellery from ' + businessName + '! 💎\n\nDiscover our exclusive collection of handcrafted gold, diamond, and gemstone pieces. Perfect for adding elegance to every celebration — whether it is a wedding, festival, or special occasion.\n\nVisit our showroom in ' + location + ' today and find the perfect piece that tells your story. 🌟👑';
      hashtagText = '#' + prompt.replace(/\s+/g, '') + ' #' + businessName.replace(/\s+/g, '') + ' #JewelleryCollection #FestiveSpecial #GoldJewellery #DiamondJewellery #Handcrafted #FamilyBusiness';
    } else if (industry.includes('bakery') || industry.includes('cake') || industry.includes('food') || businessName.toLowerCase().includes('baker') || businessName.toLowerCase().includes('cake')) {
      captionText = '✨ Celebrate ' + prompt + ' with the finest treats from ' + businessName + '! 🧁\n\nFreshly crafted with love and premium ingredients. Experience our wide range of handcrafted treats.\n\nAvailable today at our main store in ' + location + '. Contact us to place your custom order! 📞🎉';
      hashtagText = '#' + prompt.replace(/\s+/g, '') + ' #' + businessName.replace(/\s+/g, '') + ' #FreshlyBaked #BakingLove #' + location + 'Foodie #SupportLocal';
    } else if (industry.includes('cloth') || industry.includes('shop') || industry.includes('boutique') || industry.includes('fashion') || industry.includes('wear') || businessName.toLowerCase().includes('cloth') || businessName.toLowerCase().includes('boutique') || businessName.toLowerCase().includes('wear') || businessName.toLowerCase().includes('prince')) {
      captionText = '✨ Elevate your style this ' + prompt + ' with exclusive collections from ' + businessName + '! 👗👔\n\nCrafted with premium fabrics, perfect fits, and modern trends. Upgrade your wardrobe with our latest wear designed for every celebration!\n\nVisit us today at our boutique in ' + location + ' to discover your perfect look. 🛍️✨';
      hashtagText = '#' + prompt.replace(/\s+/g, '') + ' #' + businessName.replace(/\s+/g, '') + ' #FashionStyle #WardrobeGoals #BoutiqueShopping #' + location + 'Fashion';
    } else {
      captionText = '✨ Special celebration for ' + prompt + ' powered by ' + businessName + '! 🌟\n\nProviding premium ' + industry + ' solutions tailored to your needs.\n\nConnect with us in ' + location + ' to find out more! 📞💼';
      hashtagText = '#' + prompt.replace(/\s+/g, '') + ' #' + businessName.replace(/\s+/g, '') + ' #PremiumQuality #BusinessSolutions #CustomerFirst';
    }
    if (matchingProducts.current.length > 0) {
      var productList = matchingProducts.current.map(function(p) { return '• ' + p.name + ': ' + p.description; }).join('\n');
      captionText = captionText + '\n\nFeatured Arrivals:\n' + productList;
    }
    setPostData({
      caption: captionText,
      hashtags: hashtagText,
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
    navigator.clipboard.writeText(postData.caption + '\n\n' + postData.hashtags);
    setCopied(true);
    setTimeout(function() { setCopied(false); }, 2000);
  };

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    var svgData = new XMLSerializer().serializeToString(svgRef.current);
    var svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    var svgUrl = URL.createObjectURL(svgBlob);
    var downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = postData.creativeTitle.replace(/\s+/g, '_') + '_post.svg';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handleDownloadPNG = () => {
    if (!svgRef.current) return;
    var svgElement = svgRef.current;
    var svgString = new XMLSerializer().serializeToString(svgElement);
    var svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    var URLObject = window.URL || window.webkitURL || window;
    var blobURL = URLObject.createObjectURL(svgBlob);
    var image = new window.Image();
    image.onload = function() {
      var canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      var context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, 1080, 1080);
      var pngURL = canvas.toDataURL('image/png');
      var downloadLink = document.createElement('a');
      downloadLink.href = pngURL;
      downloadLink.download = postData.creativeTitle.replace(/\s+/g, '_') + '_post.png';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    image.src = blobURL;
  };

  return (
    <div className="grid-2">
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
        <div style={{
          marginBottom: '1.5rem',
          padding: '0.75rem 1rem',
          border: '1px solid ' + (apiKey ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'),
          backgroundColor: apiKey ? 'rgba(16, 185, 129, 0.04)' : 'rgba(239, 68, 68, 0.04)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.85rem',
          color: apiKey ? '#10b981' : '#ef4444'
        }}>
          <div className={'status-dot ' + (apiKey ? 'active' : 'inactive')} style={{ flexShrink: 0 }}></div>
          <span>{apiKey ? 'Gemini API connected — AI will generate content based on your business data' : 'No Gemini API key set. Configure in Settings for AI-powered generation, or mock data will be used.'}</span>
        </div>
        <form onSubmit={handleGenerate} style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1 }}>
            <input type="text" className="form-input" placeholder="e.g. Christmas Special Cookies discount" value={prompt} onChange={function(e) { setPrompt(e.target.value); }} style={{ width: '100%' }} />
          </div>
          <button type="submit" className="btn btn-primary"><Send size={16} /> Generate</button>
        </form>
        {aiGenerated && (
          <div style={{
            padding: '0.5rem 1rem', marginBottom: '1rem', backgroundColor: 'rgba(79, 70, 229, 0.06)',
            border: '1px solid rgba(79, 70, 229, 0.15)', borderRadius: '9999px', display: 'inline-flex',
            alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--accent-purple)', fontWeight: '600'
          }}>
            <Sparkles size={14} /> Generated by Google Gemini AI with your business context
          </div>
        )}
        {ragContext && (
          <div style={{ padding: '1rem', border: '1px solid rgba(6, 182, 212, 0.2)', backgroundColor: 'rgba(6, 182, 212, 0.03)', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>
              <FileText size={14} /> AI Context Engine - Active RAG Injections
            </h4>
            <pre style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', fontFamily: 'monospace', lineHeight: '1.4' }}>{ragContext.retrievedItems}</pre>
          </div>
        )}
        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label className="form-label">Generated Instagram/Social Caption</label>
          <textarea className="form-textarea" readOnly value={postData.caption} style={{ minHeight: '180px', color: '#f3f4f6', backgroundColor: 'rgba(0, 0, 0, 0.15)' }}></textarea>
        </div>
        <div className="form-group" style={{ marginBottom: '2rem' }}>
          <label className="form-label">Suggested Hashtags</label>
          <input type="text" className="form-input" readOnly value={postData.hashtags} style={{ color: 'var(--accent-purple)', backgroundColor: 'rgba(0, 0, 0, 0.15)' }} />
        </div>
        <button className="btn btn-primary" onClick={handleCopyCaption} style={{ width: '100%' }}>
          {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} />}
          {copied ? 'Caption Copied!' : 'Copy Caption'}
        </button>
      </div>

      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Creative Generation Engine</h2>
          <p className="card-subtitle">Zero-cost vector template generator using brand aesthetics</p>
        </div>
        <div className="creative-canvas-container">
          <div className="canvas-preview">
            <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" className="svg-render-element">
              <rect width="1080" height="1080" fill={postData.cardBackground} />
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
              <rect x="50" y="50" width="980" height="980" fill="none" stroke={postData.cardAccentColor} strokeWidth="10" opacity="0.3" rx="20" />
              <text x="540" y="540" textAnchor="middle" fill={postData.cardTextColor} fontSize="68" fontFamily="Outfit" fontWeight="800" letterSpacing="-0.02em">{postData.creativeTitle.toUpperCase()}</text>
              <text x="540" y="630" textAnchor="middle" fill={postData.cardAccentColor} fontSize="36" fontFamily="Outfit" fontWeight="600" letterSpacing="0.1em">{postData.creativeSubtitle.toUpperCase()}</text>
              <rect x="340" y="860" width="400" height="80" rx="40" fill={postData.cardAccentColor} opacity="0.9" />
              <text x="540" y="910" textAnchor="middle" fill="#ffffff" fontSize="28" fontFamily="Inter" fontWeight="700">{getBusinessCTA()}</text>
              <g transform="translate(490, 260) scale(1.5)">
                <rect width="66" height="66" rx="14" fill={postData.cardAccentColor} />
                <path d="M 18,33 Q 33,18 48,33 T 48,50" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                <circle cx="33" cy="25" r="5" fill="#ffffff" />
              </g>
            </svg>
          </div>

          <div style={{ width: '100%', maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '1rem', border: '1px solid var(--border-glass)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '0.95rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Image size={16} /> Aesthetics Customizer</h4>
            <div className="grid-3" style={{ gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>BG Color</label>
                <input type="color" className="form-input" style={{ padding: '0.2rem', height: '36px' }} value={postData.cardBackground} onChange={function(e) { setPostData({ ...postData, cardBackground: e.target.value }); }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Text Color</label>
                <input type="color" className="form-input" style={{ padding: '0.2rem', height: '36px' }} value={postData.cardTextColor} onChange={function(e) { setPostData({ ...postData, cardTextColor: e.target.value }); }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Accent Color</label>
                <input type="color" className="form-input" style={{ padding: '0.2rem', height: '36px' }} value={postData.cardAccentColor} onChange={function(e) { setPostData({ ...postData, cardAccentColor: e.target.value }); }} />
              </div>
            </div>
            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Card Title</label>
                <input type="text" className="form-input" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} value={postData.creativeTitle} onChange={function(e) { setPostData({ ...postData, creativeTitle: e.target.value }); }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Shapes Type</label>
                <select className="form-select" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} value={postData.cardShapeType} onChange={function(e) { setPostData({ ...postData, cardShapeType: e.target.value }); }}>
                  <option value="circles">Abstract Circles</option>
                  <option value="stars">Celebration Stars</option>
                </select>
              </div>
            </div>
          </div>

          <div className="canvas-controls">
            <button className="btn btn-secondary" onClick={handleDownloadSVG} style={{ flex: 1 }}><Download size={16} /> SVG Vector</button>
            <button className="btn btn-primary" onClick={handleDownloadPNG} style={{ flex: 1 }}><Download size={16} /> PNG Image</button>
          </div>
        </div>
      </div>
    </div>
  );
}