import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Clock, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--cloud)',
        borderTop: '1px solid var(--hairline)',
        paddingTop: '64px',
        paddingBottom: '40px',
        marginTop: '80px',
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 32px)' }}>
        {/* Value Props Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px',
            paddingBottom: '48px',
            borderBottom: '1px solid var(--hairline)',
            marginBottom: '48px',
          }}
        >
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'var(--snow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--hairline-sky)',
              }}
            >
              <Truck size={18} color="var(--champagne)" />
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--graphite)' }}>Delivery Across Pakistan</p>
              <p style={{ fontSize: '11px', color: 'var(--ash)' }}>Karachi, Lahore, Islamabad & all cities</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'var(--snow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--hairline-sky)',
              }}
            >
              <ShieldCheck size={18} color="var(--champagne)" />
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--graphite)' }}>100% Quality Guarantee</p>
              <p style={{ fontSize: '11px', color: 'var(--ash)' }}>Complete 2-Piece Tracksuit Sets</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'var(--snow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--hairline-sky)',
              }}
            >
              <Clock size={18} color="var(--champagne)" />
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--graphite)' }}>Cash on Delivery (COD)</p>
              <p style={{ fontSize: '11px', color: 'var(--ash)' }}>Pay with cash at your doorstep</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'var(--snow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--hairline-sky)',
              }}
            >
              <Sparkles size={18} color="var(--champagne)" />
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--graphite)' }}>Premium Quality Fabric</p>
              <p style={{ fontSize: '11px', color: 'var(--ash)' }}>Soft, durable & comfortable material</p>
            </div>
          </div>
        </div>

        {/* Links Columns */}
        <div
          className="footer-links-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '40px',
            paddingBottom: '48px',
          }}
        >
          {/* Brand Col */}
          <div className="footer-brand-col">
            <div style={{ marginBottom: '16px' }}>
              <img
                src="/logo.png"
                alt="Elvane Wears"
                width={240}
                height={62}
                loading="lazy"
                decoding="async"
                style={{
                  height: '62px',
                  width: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
              <h2 style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', border: 0 }}>
                Elvane Wears
              </h2>
            </div>
            <p
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '18px',
                fontStyle: 'italic',
                color: 'var(--ash)',
                maxWidth: '380px',
                lineHeight: 1.4,
              }}
            >
              "Engineered for movement. Designed for stillness."
            </p>
            <p
              style={{
                fontSize: '13px',
                color: 'var(--ash)',
                marginTop: '16px',
                maxWidth: '420px',
                lineHeight: 1.6,
              }}
            >
              A luxury clothing brand dedicated exclusively to complete, high-quality tracksuit sets crafted for comfort, style, and everyday elegance.
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <h3
              className="eyebrow"
              style={{
                marginBottom: '16px',
                color: 'var(--graphite)',
                fontWeight: 700,
                fontSize: '12px',
                letterSpacing: '0.18em',
              }}
            >
              Collection
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li>
                <Link to="/shop" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  All Tracksuit Sets
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Sportswear" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  Sportswear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Limited Sets" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  Limited Sets
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Newest Release" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  Newest Release
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div>
            <h3
              className="eyebrow"
              style={{
                marginBottom: '16px',
                color: 'var(--graphite)',
                fontWeight: 700,
                fontSize: '12px',
                letterSpacing: '0.18em',
              }}
            >
              Help & Support
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li>
                <a
                  href="tel:03243069043"
                  className="link-underline"
                  style={{ fontSize: '13px', color: 'var(--graphite)', fontWeight: 600, display: 'inline-block' }}
                >
                  📞 03243069043
                </a>
              </li>
              <li>
                <a
                  href="mailto:elvane.wears@gmail.com"
                  className="link-underline"
                  style={{ fontSize: '12px', color: 'var(--charcoal)', display: 'inline-block' }}
                >
                  ✉ elvane.wears@gmail.com
                </a>
              </li>
              <li style={{ fontSize: '12px', color: 'var(--ash)', lineHeight: 1.4 }}>
                📍 Sargodha Road Near Eden Orchard, Faisalabad 38000
              </li>
              <li>
                <Link to="/about" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  Our Brand Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  Customer Care & Inquiries
                </Link>
              </li>
              <li>
                <Link to="/returns" className="link-underline" style={{ fontSize: '13px', color: 'var(--ash)' }}>
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link to="/track" className="link-underline" style={{ fontSize: '13px', color: 'var(--champagne)', fontWeight: 600 }}>
                  Track Your Order →
                </Link>
              </li>
              <li style={{ marginTop: '8px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    background: 'var(--snow)',
                    border: '1px solid var(--hairline)',
                    fontSize: '11px',
                    color: 'var(--charcoal)',
                    fontWeight: 600,
                  }}
                >
                  PKR (Rs.) Storefront
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            paddingTop: '32px',
            borderTop: '1px solid var(--hairline)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            fontSize: '12px',
            color: 'var(--ash)',
          }}
        >
          <p>© {new Date().getFullYear()} Elvane Wears. Crafted for high-fashion excellence.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px' }}>
            <span>Cash on Delivery (Nationwide)</span>
            <span>•</span>
            <span>Inspection Before Payment</span>
            <span>•</span>
            <span>100% Authentic Set Guarantee</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
