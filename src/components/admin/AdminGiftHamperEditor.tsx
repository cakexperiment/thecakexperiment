import React, { useState, useEffect } from 'react';
import { Gift, Save, Plus, Trash2, UploadCloud, CheckCircle, AlertCircle, Package } from 'lucide-react';
import { ecommerceApi, optimizeAndUploadProductImage } from '../../services/ecommerceApi';
import { DEFAULT_GIFT_HAMPER } from '../../data/giftHampers';
import type { GiftHamperConfig } from '../../types';

interface AdminGiftHamperEditorProps {
  onBackToProducts: () => void;
}

export const AdminGiftHamperEditor: React.FC<AdminGiftHamperEditorProps> = ({ onBackToProducts }) => {
  const [form, setForm] = useState<GiftHamperConfig>(DEFAULT_GIFT_HAMPER);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newInclude, setNewInclude] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ecommerceApi
      .adminGetGiftHamperConfig()
      .then((cfg) => {
        if (active && cfg) setForm(cfg);
      })
      .catch((err: any) => {
        if (active) setErrorMsg(err?.message || 'Could not load Gift Hamper settings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const res = await optimizeAndUploadProductImage(file);
      setForm((prev) => ({ ...prev, image: res.url }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddInclude = () => {
    const trimmed = newInclude.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, includes: [...prev.includes, trimmed] }));
    setNewInclude('');
  };

  const handleRemoveInclude = (index: number) => {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateInclude = (index: number, value: string) => {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.map((item, i) => (i === index ? value : item))
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await ecommerceApi.adminUpdateGiftHamperConfig({
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice),
        includes: form.includes.map((s) => s.trim()).filter(Boolean)
      });
      setForm(updated);
      setSuccessMsg('Gift Hamper details saved! Both the Homepage showcase and Gift Hampers page are now in sync.');
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save Gift Hamper details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Gift size={24} color="var(--color-berry)" />
            <h1 style={{ fontSize: '1.8rem', color: 'var(--color-plum)', fontWeight: 600, margin: 0 }}>
              Edit Synced Gift Hamper
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Changes saved here automatically update both the Home page section and the Gift Hampers checkout page.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToProducts}
          className="btn btn-secondary btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <Package size={15} /> Back to Physical Products
        </button>
      </div>

      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', backgroundColor: '#E8F5E9', color: '#2E7D32', padding: '0.9rem 1.2rem', borderRadius: '12px', border: '1px solid #C8E6C9', fontSize: '0.88rem' }}>
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', backgroundColor: '#FFEBEE', color: '#C62828', padding: '0.9rem 1.2rem', borderRadius: '12px', border: '1px solid #FFCDD2', fontSize: '0.88rem' }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
          Loading Gift Hamper configuration...
        </div>
      ) : (
        <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(280px, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
          {/* Left Form */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                  Hamper Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                  Badge Label
                </label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="input-field"
                  placeholder="Signature Celebration Box"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                  Original / MRP Price (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                Section Tagline (Home Showcase Subtitle)
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                Hamper Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
                style={{ fontFamily: 'inherit' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.35rem' }}>
                Poster / Product Image URL
              </label>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="input-field"
                  style={{ flex: 1, minWidth: '220px' }}
                />
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <UploadCloud size={15} />
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
                </label>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-plum)', marginBottom: '0.45rem' }}>
                Inside Every Box (Synced Inclusions)
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.65rem' }}>
                {form.includes.map((inc, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={inc}
                      onChange={(e) => handleUpdateInclude(idx, e.target.value)}
                      className="input-field"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveInclude(idx)}
                      style={{ background: 'none', border: '1px solid #FFCDD2', color: '#D32F2F', borderRadius: '8px', padding: '0.45rem', cursor: 'pointer' }}
                      title="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={newInclude}
                  onChange={(e) => setNewInclude(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddInclude();
                    }
                  }}
                  placeholder="Add an included item..."
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={handleAddInclude} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>

            <div style={{ paddingTop: '0.5rem' }}>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Save size={16} /> {saving ? 'Saving Changes...' : 'Save Gift Hamper Details'}
              </button>
            </div>
          </div>

          {/* Right Live Preview */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '1.5rem', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-berry)', marginBottom: '0.75rem' }}>
              Live Synced Preview
            </div>
            <div style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-subtle)', marginBottom: '1rem', backgroundColor: '#FAF5EE' }}>
              <img src={form.image || '/images/gift-hamper-poster.jpg'} alt={form.name} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
            {form.badge && (
              <span style={{ display: 'inline-block', padding: '0.25rem 0.7rem', borderRadius: '999px', backgroundColor: 'var(--color-plum)', color: '#FFFFFF', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.6rem' }}>
                {form.badge}
              </span>
            )}
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--color-plum)', margin: '0 0 0.4rem 0' }}>
              {form.name}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 0.85rem 0' }}>
              {form.description}
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--color-berry)' }}>
                ₹{Number(form.price || 0).toLocaleString('en-IN')}
              </span>
              {Number(form.originalPrice) > Number(form.price) && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-light)', textDecoration: 'line-through' }}>
                  ₹{Number(form.originalPrice).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
