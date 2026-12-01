import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ecommerceApi } from '../../services/ecommerceApi';
import { DEFAULT_GIFT_HAMPER } from '../../data/giftHampers';
import type { GiftHamperConfig } from '../../types';
import {
  Gift,
  ChefHat,
  Check,
  ArrowRight,
  MessageCircle,
  Package
} from 'lucide-react';

export const FeaturedProductsSection: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [hamper, setHamper] = useState<GiftHamperConfig>(DEFAULT_GIFT_HAMPER);

  useEffect(() => {
    let active = true;
    ecommerceApi
      .getGiftHamperConfig()
      .then((cfg) => {
        if (active && cfg) setHamper(cfg);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCustomizeOrder = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/signin', {
        state: {
          from: '/gift-hampers',
          message: `Please sign in to customize and order your ${hamper.name}.`
        }
      });
    }
  };

  const handleWhatsAppInquiry = () => {
    if (!isAuthenticated) {
      navigate('/signin', {
        state: {
          from: '/gift-hampers',
          message: 'Please sign in to inquire and order your Gift Hamper.'
        }
      });
      return;
    }
    const whatsappNumber = hamper.whatsappNumber || DEFAULT_GIFT_HAMPER.whatsappNumber || '917397436722';
    const text = encodeURIComponent(
      `Hello Chef Anisha! I would like to inquire about ordering the ${hamper.name} (Rs. ${Number(hamper.price).toLocaleString('en-IN')}).`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const highlights = hamper.includes?.length ? hamper.includes : DEFAULT_GIFT_HAMPER.includes;

  const guarantees = [
    {
      icon: ChefHat,
      title: 'Handcrafted',
      desc: 'Freshly made with care'
    },
    {
      icon: Gift,
      title: 'Gift Packaging',
      desc: 'Beautifully presented'
    },
    {
      icon: Package,
      title: 'Personalised',
      desc: 'Made special for you'
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp Support',
      desc: "We're here to help"
    }
  ];

  return (
    <section
      id="gift-hampers-showcase"
      style={{
        padding: '4.5rem 0',
        backgroundColor: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div className="container" style={{ maxWidth: '1120px' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 2.75rem auto' }}>
          <div className="section-eyebrow-badge" style={{ marginBottom: '1rem' }}>
            <span className="section-eyebrow-line" />
            <span className="section-eyebrow-text">Bespoke Studio Gifting</span>
            <span className="section-eyebrow-line" />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.1rem, 4vw, 3.1rem)',
              fontWeight: 700,
              color: 'var(--color-plum)',
              lineHeight: 1.12,
              marginBottom: '0.75rem'
            }}
          >
            Our Exclusive Offer
          </h2>

          <p style={{ fontSize: '0.98rem', color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
            {hamper.tagline || DEFAULT_GIFT_HAMPER.tagline}
          </p>
        </div>

        {/* Main Bespoke Showcase Card */}
        <div className="hamper-main-card">
          <div className="hamper-showcase-grid">
            {/* Single Clean Poster Frame */}
            <div className="hamper-poster-col" style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '370px',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <img
                  src={hamper.image || '/images/gift-hamper-poster.jpg'}
                  alt={hamper.name}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block'
                  }}
                  loading="lazy"
                />
              </div>
            </div>

            {/* Clean Bespoke Details & Action */}
            <div className="hamper-details-col" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '0.32rem 0.85rem',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--color-plum)',
                    color: '#FFFFFF',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase'
                  }}
                >
                  {hamper.badge || 'Signature Celebration Box'}
                </span>
              </div>

              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.75rem, 2.8vw, 2.25rem)',
                    fontWeight: 700,
                    color: 'var(--color-plum)',
                    marginBottom: '0.55rem'
                  }}
                >
                  {hamper.name}
                </h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                  {hamper.description}
                </p>
              </div>

              {/* Box Contents Card */}
              <div
                style={{
                  borderRadius: '18px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-subtle)',
                  padding: '1.15rem 1.25rem'
                }}
              >
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.09em',
                    color: 'var(--color-berry)',
                    marginBottom: '0.75rem'
                  }}
                >
                  Inside Every Box
                </div>
                <div className="hamper-contents-grid">
                  {highlights.map((item) => (
                    <div
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.84rem',
                        color: 'var(--color-plum)'
                      }}
                    >
                      <Check size={14} color="var(--color-berry)" style={{ flexShrink: 0 }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price & Actions Row */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  paddingTop: '0.25rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
                    <span style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-plum)', lineHeight: 1 }}>
                      ₹{Number(hamper.price).toLocaleString('en-IN')}
                    </span>
                    {Number(hamper.originalPrice) > Number(hamper.price) && (
                      <span style={{ fontSize: '0.92rem', color: 'var(--text-light)', textDecoration: 'line-through' }}>
                        ₹{Number(hamper.originalPrice).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>
                    Custom occasion, ribbon &amp; delivery date • Direct WhatsApp checkout
                  </p>
                </div>

                <div className="hamper-cta-row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}>
                  <Link
                    to="/gift-hampers"
                    onClick={handleCustomizeOrder}
                    className="btn btn-primary"
                    style={{ fontSize: '0.92rem', padding: '0.78rem 1.45rem' }}
                  >
                    <span>Customize &amp; Order</span>
                    <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    onClick={handleWhatsAppInquiry}
                    className="btn btn-secondary"
                    style={{
                      fontSize: '0.9rem',
                      padding: '0.78rem 1.15rem',
                      borderColor: '#A7F3D0',
                      color: '#047857'
                    }}
                  >
                    <MessageCircle size={15} />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Value Guarantee Strip */}
        <div
          className="hamper-guarantee-strip"
          style={{
            marginTop: '2.25rem',
            paddingTop: '1.75rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1.25rem 0'
          }}
        >
          {guarantees.map((g, idx) => {
            const Icon = g.icon;
            return (
              <div
                key={g.title}
                className="hamper-guarantee-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.35rem 1.25rem',
                  borderRight: idx < guarantees.length - 1 ? '1px solid var(--border-subtle)' : 'none'
                }}
              >
                <div
                  style={{
                    color: 'var(--color-berry)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Icon size={20} strokeWidth={1.75} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-plum)', margin: '0 0 0.15rem 0', fontFamily: 'var(--font-sans)' }}>
                    {g.title}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                    {g.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
