import React, { useState, useEffect } from 'react';
import { Database, Plus, Trash2, CheckCircle, Save, Layers } from 'lucide-react';

export default function BusinessProfile({ token, onProfileUpdate }) {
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
          const res = await fetch('/api/profile', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setProfile(data.profile);
            setProducts(data.products || []);
            setQdrantStatus('Indexed');
            onProfileUpdate(data.profile);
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

  const loadFromLocal = () => {
    const savedProfile = localStorage.getItem('social_business_profile');
    const savedProducts = localStorage.getItem('social_business_products');
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      setProfile(parsed);
      onProfileUpdate(parsed);
    }
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
      setQdrantStatus('Indexed (Local)');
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
    setNewProduct({ name: '', category: 'Cakes', description: '' });
    localStorage.setItem('social_business_products', JSON.stringify(updatedProducts));
    setQdrantStatus('Update Required');
  };

  const handleDeleteProduct = (id) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    localStorage.setItem('social_business_products', JSON.stringify(updated));
    setQdrantStatus('Update Required');
  };

  const handleSaveAll = async () => {
    setLoading(true);
    setSaveMessage('');
    
    // Always save locally first
    localStorage.setItem('social_business_profile', JSON.stringify(profile));
    localStorage.setItem('social_business_products', JSON.stringify(products));
    onProfileUpdate(profile);

    if (token) {
      try {
        const res = await fetch('/api/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ profile, products })
        });
        if (res.ok) {
          setQdrantStatus('Indexed (Qdrant Cloud)');
          setSaveMessage('Profile and products synced to server and indexed successfully!');
        } else {
          setSaveMessage('Saved locally. Server sync returned an error.');
        }
      } catch (err) {
        setQdrantStatus('Indexed (Local)');
        setSaveMessage('Saved locally in browser memory. Connect backend to sync to PostgreSQL.');
      }
    } else {
      setQdrantStatus('Indexed (Local)');
      setSaveMessage('Saved successfully in local browser memory! (Run Spring Boot for database syncing).');
    }
    setLoading(false);
  };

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
                placeholder="e.g. Vanilla Cupcake" 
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
                <option value="Cakes">Cakes</option>
                <option value="Cookies">Cookies</option>
                <option value="Donuts">Donuts</option>
                <option value="Savories">Savories</option>
                <option value="Services">Services</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description (Important for AI Context RAG)</label>
            <textarea 
              className="form-textarea" 
              placeholder="e.g. Hand-frosted cupcakes made with Madagascar vanilla bean paste..."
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
