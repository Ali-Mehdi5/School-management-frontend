import { useEffect, useState } from 'react';
import api from '../api/axios';

const BRAND_NAVY = '#0f2d6b';

const PORTAL_META = {
  student: {
    badge: 'STUDENT PORTAL',
    subtitle: 'Student Result & Academic Portal',
    identifierLabel: 'Registration Number',
    identifierPlaceholder: 'e.g. REG-26VI-01',
    buttonText: 'Login to Student Portal',
    accentColor: '#2563eb',
    gradient: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
  },
  teacher: {
    badge: 'FACULTY PORTAL',
    subtitle: 'Faculty & Grading Portal',
    identifierLabel: 'Authorization Number',
    identifierPlaceholder: 'e.g. AUTH-TCH-01',
    buttonText: 'Login to Teacher Portal',
    accentColor: '#0284c7',
    gradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
  },
  admin: {
    badge: 'ADMINISTRATION',
    subtitle: 'School Administration Control Panel',
    identifierLabel: 'Admin Email Address',
    identifierPlaceholder: 'admin@hsstoltikharmang.edu.pk',
    buttonText: 'Login to Admin Panel',
    accentColor: '#0f2d6b',
    gradient: 'linear-gradient(135deg, #0f2d6b, #1d4ed8)',
  },
};

export default function LoginPage({ onLoginSuccess, initialRole = 'student', onClose, onBack }) {
  const role = PORTAL_META[initialRole] ? initialRole : 'student';
  const meta = PORTAL_META[role];

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCloseModal = () => {
    if (typeof onClose === 'function') onClose();
    if (typeof onBack === 'function') onBack();
  };

  useEffect(() => {
    setIdentifier('');
    setPassword('');
    setShowPassword(false);
    setError('');
  }, [role]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onBack]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setError(`Please enter your ${meta.identifierLabel}.`);
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/login', {
        login_id: cleanIdentifier,
        login: cleanIdentifier,
        email: cleanIdentifier,
        password,
        role,
      });

      localStorage.setItem('token', response.data.token);
      onLoginSuccess(response.data.user);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.login_id?.[0] ||
        err.response?.data?.errors?.login?.[0] ||
        err.response?.data?.errors?.email?.[0] ||
        'Login failed. Please check your credentials and try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={handleCloseModal}
      className="login-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.48)',
        backdropFilter: 'blur(9px)',
        WebkitBackdropFilter: 'blur(9px)',
        zIndex: 130,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto',
        animation: 'loginOverlayFade 0.22s ease-out',
      }}
    >
      <style>{`
        @keyframes loginModalPop {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(16px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes loginOverlayFade {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .login-modal-card {
          background: #ffffff;
          border-radius: 22px;
          border-top: 5px solid ${meta.accentColor};
          max-width: 440px;
          width: 100%;
          padding: 30px 30px 26px;
          box-shadow: 0 28px 70px rgba(15, 23, 42, 0.30);
          position: relative;
          margin: auto;
          animation: loginModalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .modern-field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: left;
        }
        .modern-field-label {
          font-size: 12.5px;
          font-weight: 700;
          color: #0f2d6b;
          letter-spacing: 0.2px;
          padding-left: 2px;
        }
        .modern-input-shell {
          position: relative;
          display: flex;
          align-items: center;
          background: #ffffff !important;
          border: 1.5px solid #cbd5e1;
          border-radius: 13px;
          box-shadow: 0 2px 6px rgba(15, 45, 107, 0.04);
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease;
        }
        .modern-input-shell:focus-within {
          border-color: ${meta.accentColor};
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14);
        }
        .modern-input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          padding-left: 14px;
          color: #64748b;
          flex-shrink: 0;
        }
        .modern-input-shell:focus-within .modern-input-icon {
          color: ${meta.accentColor};
        }
        .modern-clean-input {
          width: 100% !important;
          min-width: 0 !important;
          border: none !important;
          outline: none !important;
          background: transparent !important;
          background-color: transparent !important;
          padding: 13px 14px !important;
          font-size: 16px !important;
          font-weight: 600 !important;
          color: #0f2d6b !important;
          -webkit-text-fill-color: #0f2d6b !important;
          box-shadow: none !important;
        }
        .modern-clean-input::placeholder {
          color: #94a3b8 !important;
          -webkit-text-fill-color: #94a3b8 !important;
          font-weight: 500 !important;
        }
        .modern-clean-input:-webkit-autofill,
        .modern-clean-input:-webkit-autofill:hover,
        .modern-clean-input:-webkit-autofill:focus,
        .modern-clean-input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
          -webkit-text-fill-color: #0f2d6b !important;
          caret-color: #0f2d6b !important;
          transition: background-color 9999s ease-in-out 0s;
        }
        @media (max-width: 480px) {
          .login-modal-overlay {
            padding: 12px !important;
          }
          .login-modal-card {
            padding: 24px 16px 20px !important;
            border-radius: 18px !important;
          }
          .login-modal-title {
            font-size: 17px !important;
            padding: 0 18px;
          }
          .login-modal-logo {
            width: 56px !important;
            height: 56px !important;
          }
          .modern-clean-input {
            padding: 12px 10px !important;
            font-size: 15px !important;
          }
          .modern-input-icon {
            padding-left: 11px !important;
          }
        }
        @media (max-height: 560px) {
          .login-modal-overlay {
            align-items: flex-start !important;
          }
        }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        className="login-modal-card"
      >
        {/* Top-Right Close Cross Button */}
        <button
          type="button"
          onClick={handleCloseModal}
          aria-label="Close Login Card"
          title="Close"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '32px',
            height: '32px',
            padding: 0,
            lineHeight: 1,
            borderRadius: '50%',
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            color: BRAND_NAVY,
            fontSize: '15px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 5,
            transition: 'background 0.2s ease, transform 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#e2e8f0';
            e.currentTarget.style.transform = 'scale(1.06)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#f8fafc';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          ✕
        </button>

        {/* School Logo + Portal Badge */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <img
            src="/tolti-school-logo.svg"
            alt="Higher Secondary School Tolti Kharmang"
            className="login-modal-logo"
            style={{
              width: '68px',
              height: '68px',
              objectFit: 'contain',
              borderRadius: '50%',
              border: '2px solid #dbeafe',
              padding: '4px',
              background: '#ffffff',
              margin: '0 auto 10px',
              display: 'block',
            }}
          />

          <span
            style={{
              display: 'inline-block',
              marginBottom: '8px',
              padding: '5px 14px',
              borderRadius: '999px',
              background: '#eff6ff',
              color: meta.accentColor,
              fontSize: '11.5px',
              fontWeight: 700,
              letterSpacing: '0.6px',
            }}
          >
            {meta.badge}
          </span>

          <h2
            className="login-modal-title"
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: BRAND_NAVY,
              margin: '4px 0',
              lineHeight: 1.25,
            }}
          >
            Higher Secondary School Tolti Kharmang
          </h2>

          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b', fontWeight: 500 }}>
            {meta.subtitle}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '12px',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 600,
              marginBottom: '16px',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        {/* Modern Clean Input Form */}
        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
        >
          {/* Identifier Field */}
          <div className="modern-field-group">
            <label className="modern-field-label" htmlFor={`portal_id_${role}`}>
              {meta.identifierLabel}
            </label>
            <div className="modern-input-shell">
              <span className="modern-input-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                id={`portal_id_${role}`}
                type="text"
                name={`portal_id_${role}`}
                autoComplete="off"
                className="modern-clean-input"
                placeholder={meta.identifierPlaceholder}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="modern-field-group">
            <label className="modern-field-label" htmlFor={`portal_pass_${role}`}>
              Password
            </label>
            <div className="modern-input-shell">
              <span className="modern-input-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id={`portal_pass_${role}`}
                type={showPassword ? 'text' : 'password'}
                name={`portal_pass_${role}`}
                autoComplete="new-password"
                className="modern-clean-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingRight: '68px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: '#eff6ff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '4px 10px',
                  color: meta.accentColor,
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '13.5px 18px',
              borderRadius: '13px',
              border: 'none',
              background: meta.gradient,
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 10px 22px rgba(15, 45, 107, 0.25)',
              marginTop: '4px',
              transition: 'transform 0.2s ease, opacity 0.2s ease',
            }}
          >
            {loading ? 'Signing In...' : meta.buttonText}
          </button>

          {/* Back to Home Button */}
          <button
            type="button"
            onClick={handleCloseModal}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '13px',
              border: '1.5px solid #e2e8f0',
              background: '#f8fafc',
              color: BRAND_NAVY,
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background 0.2s ease, border-color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#eff6ff';
              e.currentTarget.style.borderColor = '#bfdbfe';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f8fafc';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            ← Back to Home
          </button>
        </form>
      </div>
    </div>
  );
}