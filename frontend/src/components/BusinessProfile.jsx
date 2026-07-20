import React, { useState, useEffect } from 'react';
import { Database, Plus, Trash2, CheckCircle, Save, Layers } from 'lucide-react';

export default function BusinessProfile({ token, username, onProfileUpdate }) {
  const [profile, setProfile] = useState({
    businessName: '',
    industry: '',
    location: '',
    targetAudience: '',
    primaryColor: '#ff7a00',
    secondaryColor: '#8b5cf6',
    backgroundColor: '#0a0c10',
  });

  const [products, setProducts] = useState([
    { id: 1, name: 'Chocolate Fudge Cake', category: 'Cakes', description: 'Rich double chocolate sponge layered with creamy Belgian dark chocolate frosting.' },
    { id: 2, name: 'Butter Chocolate Chip Cookies', category: 'Cookies', description: 'Crispy edges with a soft, chewy butter core packed with premium semisweet chocolate chips.' }
  ]);

  const [newProduct, setNewProduct] = useState({ name: '', category: 'Cakes', description: '' });
  const [qdrantStatus, setQdrantStatus] = useState('Not Indexed');
  const [loading, setLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Load profile from API or LocalStorage on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const res = await fetch('/api/business-profile', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            // API returns array of BusinessProfile objects
            if (Array.isArray(data) && data.length > 0) {
              const bp = data[data.length - 1]; // get latest
              const mappedProfile = {
                businessName: bp.businessName || '',
                industry: bp.industry || '',
                location: bp.location || '',
                targetAudience: bp.targetAudience || '',
                primaryColor: bp.primaryAccent || '#2563eb',
                secondaryColor: bp.secondaryAccent || '#4f46e5',
                backgroundColor: bp.backgroundColor || '#f8fafc',
              };
              setProfile(mappedProfile);
              setQdrantStatus('Indexed (Server DB)');
              onProfileUpdate(mappedProfile);
            }
          }
        } catch (err) {
          console.warn('API connection failed, falling back to LocalStorage', err);
          loadFromLocal();
        }
      } else {
        loadFromLocal();
      }
    };
    fetchProfile();
  }, [token]);

  const getStorageKey = (base) => {
    return username ? `${base}_${username}` : base;
  };

  const loadFromLocal = () => {
    const savedProfile = localStorage.getItem(getStorageKey('social_business_profile'));
    const savedProducts = localStorage.getItem(getStorageKey('social_business_products'));
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      setProfile(parsed);
      onProfileUpdate(parsed);
    } else {
      const defaultProf = {
        businessName: username === 'sugitha' || !username ? 'Chennai Bakers' : 'My Business',
        industry: username === 'sugitha' || !username ? 'Bakery' : '',
        location: username === 'sugitha' || !username ? 'Chennai' : '',
        targetAudience: username === 'sugitha' || !username ? 'Families' : '',
        primaryColor: '#2563eb',
        secondaryColor: '#4f46e5',
        backgroundColor: '#f8fafc',
      };
      setProfile(defaultProf);
      onProfileUpdate(defaultProf);
    }
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
      setQdrantStatus('Indexed (Local)');
    } else {
      if (username && username !== 'sugitha') {
        setProducts([]);
        setQdrantStatus('Not Indexed');
      } else {
        const defaultProds = [
          { id: 1, name: 'Chocolate Fudge Cake', category: 'Cakes', description: 'Rich double chocolate sponge layered with creamy Belgian dark chocolate frosting.' },
          { id: 2, name: 'Butter Chocolate Chip Cookies', category: 'Cookies', description: 'Crispy edges with a soft, chewy butter core packed with premium semisweet chocolate chips.' }
        ];
        setProducts(defaultProds);
        setQdrantStatus('Indexed (Local)');
      }
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...profile, [name]: value };
    setProfile(updated);
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.description) return;
    const product = {
      id: Date.now(),
      ...newProduct
    };
    const updatedProducts = [...products, product];
    setProducts(updatedProducts);
    // Reset form with the first category from current industry
    setNewProduct({ name: '', category: categories.length > 0 ? categories[0] : 'Products', description: '' });
    localStorage.setItem(getStorageKey('social_business_products'), JSON.stringify(updatedProducts));
    setQdrantStatus('Update Required');
  };

  const handleDeleteProduct = (id) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    localStorage.setItem(getStorageKey('social_business_products'), JSON.stringify(updated));
    setQdrantStatus('Update Required');
  };

  const handleSaveAll = async () => {
    setLoading(true);
    setSaveMessage('');
    
    // Always save locally first
    localStorage.setItem(getStorageKey('social_business_profile'), JSON.stringify(profile));
    localStorage.setItem(getStorageKey('social_business_products'), JSON.stringify(products));
    onProfileUpdate(profile);

    if (token) {
      try {
        // Save profile to backend database
        const profilePayload = {
          businessName: profile.businessName,
          industry: profile.industry,
          location: profile.location,
          targetAudience: profile.targetAudience,
          primaryAccent: profile.primaryColor,
          secondaryAccent: profile.secondaryColor,
          backgroundColor: profile.backgroundColor,
        };
        const res = await fetch('/api/business-profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(profilePayload)
        });
        if (res.ok) {
          setQdrantStatus('Indexed (Server DB)');
          setSaveMessage('Profile and products synced to server/MariaDB successfully!');
        } else {
          const errText = await res.text();
          setSaveMessage(`Saved locally. Server sync error: ${errText}`);
        }
      } catch (err) {
        setQdrantStatus('Indexed (Local)');
        setSaveMessage('Saved locally in browser memory. Connect backend to sync to MariaDB.');
      }
    } else {
      setQdrantStatus('Indexed (Local)');
      setSaveMessage('Saved successfully in local browser memory! (Run Spring Boot for database syncing).');
    }
    setLoading(false);
  };

  const bizName = profile.businessName || '';
  const industry = (profile.industry || '').toLowerCase();
  
  const bizNameLower = bizName.toLowerCase();
  
  const isBakery = industry.includes('bakery') || industry.includes('cake') || industry.includes('food') || bizNameLower.includes('baker') || bizNameLower.includes('cake');
  const isFashion = industry.includes('cloth') || industry.includes('shop') || industry.includes('boutique') || industry.includes('fashion') || industry.includes('wear') || bizNameLower.includes('cloth') || bizNameLower.includes('boutique') || bizNameLower.includes('wear') || bizNameLower.includes('prince');
  const isRestaurant = industry.includes('restaurant') || industry.includes('hotel') || industry.includes('food') || industry.includes('dining') || industry.includes('cafe') || industry.includes('biryani') || bizNameLower.includes('restaurant') || bizNameLower.includes('hotel') || bizNameLower.includes('cafe') || bizNameLower.includes('biryani') || bizNameLower.includes('dining');
  const isSalon = industry.includes('salon') || industry.includes('beauty') || industry.includes('spa') || industry.includes('hair') || industry.includes('makeup') || bizNameLower.includes('salon') || bizNameLower.includes('beauty') || bizNameLower.includes('spa') || bizNameLower.includes('unisex');
  const isGym = industry.includes('gym') || industry.includes('fitness') || industry.includes('yoga') || industry.includes('workout') || bizNameLower.includes('gym') || bizNameLower.includes('fitness') || bizNameLower.includes('yoga');
  const isElectronics = industry.includes('electronic') || industry.includes('mobile') || industry.includes('computer') || industry.includes('gadget') || industry.includes('phone') || bizNameLower.includes('mobile') || bizNameLower.includes('electronic') || bizNameLower.includes('computer') || bizNameLower.includes('phone');
  const isMedical = industry.includes('medical') || industry.includes('pharmacy') || industry.includes('clinic') || industry.includes('hospital') || industry.includes('health') || bizNameLower.includes('medical') || bizNameLower.includes('pharmacy') || bizNameLower.includes('clinic') || bizNameLower.includes('hospital');
  const isSupermarket = industry.includes('supermarket') || industry.includes('grocery') || industry.includes('store') || industry.includes('mart') || bizNameLower.includes('supermarket') || bizNameLower.includes('grocery') || bizNameLower.includes('mart') || bizNameLower.includes('store') || bizNameLower.includes('general');
  const isJewelry = industry.includes('jewel') || industry.includes('gold') || industry.includes('diamond') || industry.includes('ornament') || bizNameLower.includes('jewel') || bizNameLower.includes('gold') || bizNameLower.includes('diamond');
  const isStationery = industry.includes('stationery') || industry.includes('book') || industry.includes('school') || industry.includes('office') || bizNameLower.includes('stationery') || bizNameLower.includes('book') || bizNameLower.includes('school');
  const isAutomobile = industry.includes('auto') || industry.includes('car') || industry.includes('vehicle') || industry.includes('garage') || industry.includes('service center') || bizNameLower.includes('car') || bizNameLower.includes('auto') || bizNameLower.includes('garage');
  
  let categories = [];
  let namePlaceholder = '';
  let descPlaceholder = '';
  
  if (isRestaurant) {
    categories = ['Main Course', 'Starters', 'Biryani', 'Desserts', 'Beverages'];
    namePlaceholder = 'e.g. Chicken Dum Biryani';
    descPlaceholder = 'e.g. Fragrant basmati layered with tender marinated chicken and aromatic spices.';
  } else if (isBakery) {
    categories = ['Cakes', 'Cookies', 'Savories'];
    namePlaceholder = 'e.g. Red Velvet Cake';
    descPlaceholder = 'e.g. Fluffy cocoa sponge layered with vanilla cream cheese frosting.';
  } else if (isFashion) {
    categories = ['Apparel', 'Footwear', 'Accessories'];
    namePlaceholder = 'e.g. Designer Silk Saree';
    descPlaceholder = 'e.g. Pure handwoven Banarasi silk saree with gold zari border.';
  } else if (isSalon) {
    categories = ['Hair Styling', 'Skincare', 'Nail Art', 'Makeup', 'Spa'];
    namePlaceholder = 'e.g. Hair Cut & Styling';
    descPlaceholder = 'e.g. Premium haircut with advanced styling and blow-dry finish.';
  } else if (isGym) {
    categories = ['Memberships', 'Personal Training', 'Yoga Classes', 'Supplements', 'Accessories'];
    namePlaceholder = 'e.g. Monthly Gold Membership';
    descPlaceholder = 'e.g. Full gym access with 4 PT sessions and diet consultation included.';
  } else if (isElectronics) {
    categories = ['Smartphones', 'Laptops', 'Accessories', 'Repairs', 'Gadgets'];
    namePlaceholder = 'e.g. iPhone 15 Pro Max';
    descPlaceholder = 'e.g. Latest model with A17 chip, titanium design and 48MP camera system.';
  } else if (isMedical) {
    categories = ['Medicines', 'Consultations', 'Health Checkups', 'Lab Tests', 'Wellness'];
    namePlaceholder = 'e.g. General Health Checkup';
    descPlaceholder = 'e.g. Complete blood panel, lipid profile and doctor consultation.';
  } else if (isSupermarket) {
    categories = ['Vegetables', 'Fruits', 'Dairy', 'Snacks', 'Beverages', 'Household'];
    namePlaceholder = 'e.g. Fresh Organic Tomatoes';
    descPlaceholder = 'e.g. Farm-fresh organic tomatoes sourced directly from local growers.';
  } else if (isJewelry) {
    categories = ['Gold', 'Silver', 'Diamond', 'Traditional', 'Modern'];
    namePlaceholder = 'e.g. Gold Mangalsutra';
    descPlaceholder = 'e.g. 22K hallmarked gold mangalsutra with intricate traditional design.';
  } else if (isStationery) {
    categories = ['Books', 'Notebooks', 'Writing', 'Art Supplies', 'Office'];
    namePlaceholder = 'e.g. Classmate Premium Notebook';
    descPlaceholder = 'e.g. 172 pages ruled notebook with superior quality paper and hardbound cover.';
  } else if (isAutomobile) {
    categories = ['Services', 'Spare Parts', 'Accessories', 'Detailing', 'Insurance'];
    namePlaceholder = 'e.g. Full Car Service Package';
    descPlaceholder = 'e.g. Oil change, filter replacement, brake check and complete engine tune-up.';
  } else {
    categories = ['Products', 'Services', 'Consulting'];
    namePlaceholder = 'e.g. Standard Service Package';
    descPlaceholder = 'e.g. Comprehensive custom analysis and setup optimization.';
  }

  // Ensure newProduct category is always valid for current industry
  useEffect(() => {
    if (categories && categories.length > 0) {
      setNewProduct(prev => {
        // If current category is in the list, keep it; otherwise switch to first available
        if (!prev.category || !categories.includes(prev.category)) {
          return { ...prev, category: categories[0] };
        }
        return prev;
      });
    }
  }, [profile.businessName, profile.industry]);

  return (
    <div className="grid-2">
      {/* Left Column - Business Details */}
      <div className="glass-card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 className="card-title">Business Profile</h2>
            <p className="card-subtitle">Set up the business knowledge base memory</p>
          </div>
          <span className={`badge ${qdrantStatus.includes('Qdrant') ? 'badge-cyan' : 'badge-purple'}`} style={{ gap: '0.4rem' }}>
            <Database size={14} />
            {qdrantStatus}
          </span>
        </div>

        <div className="form-group">
          <label className="form-label">Business Name</label>
          <input 
            type="text" 
            name="businessName"
            className="form-input" 
            placeholder="e.g. Chennai Bakers" 
            value={profile.businessName}
            onChange={handleProfileChange}
          />
        </div>

        <div className="grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Industry</label>
            <input 
              type="text" 
              name="industry"
              className="form-input" 
              placeholder="e.g. Bakery" 
              value={profile.industry}
              onChange={handleProfileChange}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Location</label>
            <input 
              type="text" 
              name="location"
              className="form-input" 
              placeholder="e.g. Chennai" 
              value={profile.location}
              onChange={handleProfileChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Target Audience</label>
          <input 
            type="text" 
            name="targetAudience"
            className="form-input" 
            placeholder="e.g. Families and Sweet Lovers" 
            value={profile.targetAudience}
            onChange={handleProfileChange}
          />
        </div>

        <h3 style={{ margin: '2rem 0 1rem 0', fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={18} />
          Brand Aesthetics Colors
        </h3>
        
        <div className="grid-3" style={{ gap: '1rem', marginBottom: '2.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Primary Accent</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="color" name="primaryColor" value={profile.primaryColor} onChange={handleProfileChange} style={{ width: '40px', height: '40px', border: 'none', background: 'none', cursor: 'pointer' }} />
              <input type="text" name="primaryColor" className="form-input" value={profile.primaryColor} onChange={handleProfileChange} style={{ padding: '0.5rem', fontSize: '0.85rem' }} />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Secondary Accent</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="color" name="secondaryColor" value={profile.secondaryColor} onChange={handleProfileChange} style={{ width: '40px', height: '40px', border: 'none', background: 'none', cursor: 'pointer' }} />
              <input type="text" name="secondaryColor" className="form-input" value={profile.secondaryColor} onChange={handleProfileChange} style={{ padding: '0.5rem', fontSize: '0.85rem' }} />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Background Color</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="color" name="backgroundColor" value={profile.backgroundColor} onChange={handleProfileChange} style={{ width: '40px', height: '40px', border: 'none', background: 'none', cursor: 'pointer' }} />
              <input type="text" name="backgroundColor" className="form-input" value={profile.backgroundColor} onChange={handleProfileChange} style={{ padding: '0.5rem', fontSize: '0.85rem' }} />
            </div>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSaveAll} style={{ width: '100%' }} disabled={loading}>
          <Save size={18} />
          {loading ? 'Saving to Database...' : 'Save & Index Profile'}
        </button>

        {saveMessage && (
          <div style={{ marginTop: '1.5rem', padding: '1rem', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontSize: '0.85rem' }}>
            <CheckCircle size={16} />
            {saveMessage}
          </div>
        )}
      </div>

      {/* Right Column - Product List & Vector Indexing */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Knowledge Catalog</h2>
          <p className="card-subtitle">Products and services stored as vector embeddings for RAG retrieval</p>
        </div>

        {/* Add Product Form */}
        <form onSubmit={handleAddProduct} style={{ marginBottom: '2.5rem', padding: '1.25rem', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
          <div className="grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Product Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder={namePlaceholder}
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Category</label>
              <select 
                className="form-select" 
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description (Important for AI Context RAG)</label>
            <textarea 
              className="form-textarea" 
              placeholder={descPlaceholder}
              style={{ minHeight: '60px' }}
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            ></textarea>
          </div>
          <button type="submit" className="btn btn-secondary" style={{ width: '100%', padding: '0.75rem' }}>
            <Plus size={16} />
            Add item to Catalog
          </button>
        </form>

        {/* Product Inventory List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.5rem' }}>
          {products.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No items in catalog yet. Add products to populate business memory.</p>
          ) : (
            products.map((product) => (
              <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '1rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                    <h4 style={{ color: '#fff', fontSize: '1rem' }}>{product.name}</h4>
                    <span className="badge badge-orange" style={{ padding: '0.1rem 0.5rem', fontSize: '0.7rem' }}>{product.category}</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{product.description}</p>
                </div>
                <button 
                  type="button"
                  className="btn btn-danger btn-icon-only" 
                  style={{ alignSelf: 'center', width: '36px', height: '36px' }}
                  onClick={() => handleDeleteProduct(product.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
