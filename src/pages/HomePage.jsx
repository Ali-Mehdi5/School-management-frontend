import { useEffect, useState } from 'react';
import api from '../api/axios';

const BRAND_NAVY = '#0f2d6b';
const BRAND_BLUE = '#1d4ed8';

export default function HomePage({ onOpenPortal }) {
  const [loadedImages, setLoadedImages] = useState({});
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  useEffect(() => {
    api
      .get('/notices')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setNotices(res.data);
        } else {
          setNotices([]);
        }
      })
      .catch(() => {
        setNotices([]);
      })
      .finally(() => {
        setLoadingNotices(false);
      });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowAboutModal(false);
        setShowNoticeModal(false);
        setPreviewPhoto(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const heroCampusPhoto = {
    title: 'Main Academic Campus — Tolti Kharmang',
    caption:
      'Committed to nurturing disciplined, confident, and high-achieving students across District Kharmang.',
    image: '/school-campus.jpg',
  };

  const overviewStudents = [
    {
      title: 'School Library & Reading Hall',
      caption:
        'A peaceful, well-stocked library offering textbooks, reference materials, and a dedicated study environment for students.',
      badge: 'SCHOOL LIBRARY',
      image: '/school.library.jpg',
    },
    {
      title: 'Science & Computer Laboratories (Grade 9th & 10th)',
      caption:
        'Well-equipped Physics, Chemistry, Biology, and Computer Science labs for practical learning.',
      badge: 'ACADEMIC FACILITIES',
      image: '/science.image.jpg',
    },
    {
      title: 'School Student Activities',
      caption:
        'First-aid training, civil defense drills, debate competitions, and co-curricular activities for holistic student development.',
      badge: 'STUDENT ACTIVITIES',
      image: '/image.forth.jpg',
    },
    {
      title: 'Parent-Teacher Meetings & Community Engagement',
      caption:
        'Interactive sessions with parents and guardians to review student academic progress, discipline, and attendance.',
      badge: 'PARENT MEETINGS',
      image: '/image.third.jpg',
    },
    {
      title: 'Morning Assembly & Campus Events',
      caption:
        'Students and faculty participating in morning assembly, speeches, and institutional gatherings.',
      badge: 'CAMPUS EVENTS',
      image: '/image.school.jpg',
    },
    {
      title: 'Academic Seminars & Hall Gatherings',
      caption:
        'Educational seminars, prize distribution ceremonies, and student awareness sessions in the main hall.',
      badge: 'SEMINARS & HALL',
      image: '/centerrrr.jpg',
    },
  ];

  const getTagBadgeStyle = (tag) => {
    const t = (tag || '').toUpperCase();
    if (t.includes('EXAM') || t.includes('RESULT')) {
      return { background: '#dcfce7', color: '#166534' };
    }
    if (t.includes('ACADEMIC') || t.includes('NOTICE') || t.includes('DATE')) {
      return { background: '#fef3c7', color: '#92400e' };
    }
    return { background: '#dbeafe', color: '#1e40af' };
  };

  const isExamOrResultNotice = (tag) => {
    const t = (tag || '').toUpperCase();
    return t.includes('EXAM') || t.includes('RESULT');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: BRAND_NAVY }}>
      <style>{`
        @keyframes modalCardPopIn {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(16px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes overlayFadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .home-header-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 14px 22px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .home-brand-box {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
        }
        .home-section-wrap {
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
          padding: 0 22px;
        }
        .home-hero-card {
          background: linear-gradient(135deg, #ffffff 0%, #eff6ff 55%, #e0f2fe 100%);
          border: 1px solid #dbeafe;
          border-radius: 20px;
          padding: 36px 34px;
          color: #0f2d6b;
          box-shadow: 0 14px 34px rgba(15, 45, 107, 0.06);
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
          align-items: center;
        }
        .home-hero-photo {
          height: 260px;
          border-radius: 16px;
          overflow: hidden;
          border: 2px solid #ffffff;
          box-shadow: 0 12px 28px rgba(15, 45, 107, 0.12);
          position: relative;
          cursor: pointer;
          background: #e2e8f0;
        }
        .home-portals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
          gap: 20px;
        }
        .home-gallery-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          box-shadow: 0 14px 34px rgba(15, 45, 107, 0.07);
          border-radius: 20px;
          padding: 28px;
        }
        .home-gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px;
        }
        .home-modal-card {
          background: #ffffff;
          border-radius: 20px;
          width: 100%;
          padding: 28px 30px;
          box-shadow: 0 25px 65px rgba(15, 23, 42, 0.28);
          position: relative;
          margin: auto;
          animation: modalCardPopIn 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .modern-nav-pill {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          background: #f1f5f9;
          padding: 6px;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          box-shadow: inset 0 1px 2px rgba(15, 45, 107, 0.04);
        }
        .modern-nav-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 9px 16px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: #0f2d6b;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          overflow: hidden;
          transition: color 0.25s ease, background 0.25s ease, transform 0.22s ease, box-shadow 0.25s ease;
        }
        .modern-nav-btn::after {
          content: '';
          position: absolute;
          bottom: 5px;
          left: 50%;
          width: 0;
          height: 2.5px;
          border-radius: 999px;
          background: linear-gradient(90deg, #1d4ed8, #0f2d6b);
          transform: translateX(-50%);
          transition: width 0.26s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .modern-nav-btn:hover {
          color: #1d4ed8;
          background: #ffffff;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(15, 45, 107, 0.14);
        }
        .modern-nav-btn:hover::after {
          width: 55%;
        }
        .modern-nav-btn.is-active {
          color: #ffffff;
          background: linear-gradient(135deg, #1d4ed8, #0f2d6b);
          box-shadow: 0 6px 16px rgba(15, 45, 107, 0.28);
        }
        .modern-nav-btn.is-active::after {
          width: 0;
        }
        .hero-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #1d4ed8 !important;
          color: #ffffff !important;
          border: 1.5px solid #1d4ed8 !important;
          border-radius: 12px !important;
          padding: 12px 22px !important;
          font-size: 14.5px !important;
          font-weight: 600 !important;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(29, 78, 216, 0.24) !important;
          transition: background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
        }
        .hero-primary-btn:hover {
          background: #0f2d6b !important;
          border-color: #0f2d6b !important;
          transform: translateY(-1px);
          box-shadow: 0 10px 22px rgba(15, 45, 107, 0.28) !important;
        }
        .hero-secondary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #ffffff !important;
          color: #0f2d6b !important;
          border: 1.5px solid #cbd5e1 !important;
          border-radius: 12px !important;
          padding: 12px 20px !important;
          font-size: 14.5px !important;
          font-weight: 600 !important;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(15, 45, 107, 0.05) !important;
          transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
        }
        .hero-secondary-btn:hover {
          background: #eff6ff !important;
          border-color: #93c5fd !important;
          color: #1d4ed8 !important;
          transform: translateY(-1px);
        }
        .portal-role-badge {
          display: inline-block;
          background: #dbeafe;
          color: #0f2d6b;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.5px;
          padding: 5px 12px;
          border-radius: 999px;
          margin-bottom: 12px;
        }

        /* ==================== MODERN WORKSPACE CARDS ==================== */
        .workspace-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 22px;
          padding: 26px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          box-shadow: 0 10px 28px rgba(15, 45, 107, 0.05);
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .workspace-card:hover {
          transform: translateY(-6px);
        }
        .workspace-card.student-card:hover {
          border-color: #6ee7b7;
          box-shadow: 0 20px 40px rgba(5, 150, 105, 0.14);
        }
        .workspace-card.teacher-card:hover {
          border-color: #fcd34d;
          box-shadow: 0 20px 40px rgba(217, 119, 6, 0.14);
        }
        .workspace-card.admin-card:hover {
          border-color: #c4b5fd;
          box-shadow: 0 20px 40px rgba(124, 58, 237, 0.14);
        }
        .workspace-feature-list {
          list-style: none;
          padding: 0;
          margin: 14px 0 22px 0;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }
        .workspace-feature-list li {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13.5px;
          color: #334155;
          font-weight: 500;
        }
        .workspace-cta-btn {
          width: 100%;
          padding: 11px 16px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.22s ease;
        }
        .student-card .workspace-cta-btn {
          background: #ecfdf5;
          color: #047857;
          border: 1px solid #a7f3d0;
        }
        .student-card:hover .workspace-cta-btn {
          background: #059669;
          color: #ffffff;
          border-color: #059669;
        }
        .teacher-card .workspace-cta-btn {
          background: #fffbeb;
          color: #b45309;
          border: 1px solid #fde68a;
        }
        .teacher-card:hover .workspace-cta-btn {
          background: #d97706;
          color: #ffffff;
          border-color: #d97706;
        }
        .admin-card .workspace-cta-btn {
          background: #f5f3ff;
          color: #6d28d9;
          border: 1px solid #ddd6fe;
        }
        .admin-card:hover .workspace-cta-btn {
          background: #7c3aed;
          color: #ffffff;
          border-color: #7c3aed;
        }

        /* ==================== RESPONSIVE BREAKPOINTS ==================== */
        @media (max-width: 768px) {
          .home-header-inner {
            padding: 12px 16px;
          }
          .home-header-title {
            font-size: 17.5px !important;
          }
          .home-header-logo {
            width: 50px !important;
            height: 50px !important;
          }
          .home-section-wrap {
            padding: 0 14px;
          }
          .home-hero-card {
            padding: 24px 20px;
            gap: 20px;
          }
          .home-hero-title {
            font-size: 23px !important;
          }
          .home-gallery-box {
            padding: 20px 16px;
          }
        }

        @media (max-width: 540px) {
          .home-header-inner {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .modern-nav-pill {
            width: 100%;
            border-radius: 14px;
            justify-content: space-between;
          }
          .modern-nav-btn {
            flex: 1 1 auto;
            padding: 8px 10px;
            font-size: 13px;
          }
          .home-hero-card {
            grid-template-columns: 1fr;
            padding: 20px 16px;
          }
          .home-hero-title {
            font-size: 20px !important;
          }
          .home-hero-photo {
            height: 200px;
          }
          .home-hero-actions {
            flex-direction: column;
            width: 100%;
          }
          .home-hero-actions button {
            width: 100%;
          }
          .home-portals-grid,
          .home-gallery-grid {
            grid-template-columns: 1fr;
          }
          .workspace-card {
            padding: 20px 18px;
          }
          .home-modal-card {
            padding: 22px 18px;
            border-radius: 16px;
          }
        }
      `}</style>

      {/* ==================== CENTERED ANIMATED ABOUT MODAL ==================== */}
      {showAboutModal && (
        <div
          onClick={() => setShowAboutModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 110,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            overflowY: 'auto',
            animation: 'overlayFadeIn 0.22s ease-out',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="home-modal-card"
            style={{
              borderTop: '5px solid #059669',
              maxWidth: '640px',
            }}
          >
            <button
              type="button"
              onClick={() => setShowAboutModal(false)}
              aria-label="Close About Card"
              title="Close"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '34px',
                height: '34px',
                padding: 0,
                lineHeight: 1,
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: BRAND_NAVY,
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>

            <span
              style={{
                display: 'inline-block',
                background: '#dcfce7',
                color: '#166534',
                fontSize: '11px',
                fontWeight: 700,
                padding: '5px 12px',
                borderRadius: '999px',
                marginBottom: '10px',
              }}
            >
              ABOUT OUR INSTITUTION
            </span>

            <h3
              style={{
                fontSize: '21px',
                fontWeight: 700,
                color: BRAND_NAVY,
                marginBottom: '14px',
                paddingRight: '32px',
              }}
            >
              Excellence in Education at Tolti, Kharmang
            </h3>

            <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: 1.75, marginBottom: '14px' }}>
              <strong style={{ color: BRAND_NAVY }}>Higher Secondary School Tolti Kharmang</strong> is dedicated to providing quality secondary and higher secondary education to the youth of District Kharmang, Gilgit-Baltistan. Our mission is to blend strong academic foundations with moral discipline and modern digital transparency.
            </p>

            <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: 1.75, marginBottom: '14px' }}>
              From <strong style={{ color: BRAND_NAVY }}>Grade 5th to Grade 10th</strong> — offering <strong style={{ color: BRAND_NAVY }}>Bio-Science</strong>, <strong style={{ color: BRAND_NAVY }}>Computer Science</strong>, and <strong style={{ color: BRAND_NAVY }}>Arts</strong> groups — students receive dedicated mentorship from experienced faculty and transparent session-wise assessment report cards.
            </p>

            <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: 1.75, marginBottom: '22px' }}>
              In addition, the institution offers <strong style={{ color: BRAND_NAVY }}>Higher Secondary / College classes (Grade 11th &amp; 12th) with Science and Arts groups</strong>, empowering students to pursue higher studies with strong academic preparation.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => setShowAboutModal(false)}
                style={{ padding: '9px 22px' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CENTERED ANIMATED OFFICE NOTICE BOARD MODAL ==================== */}
      {showNoticeModal && (
        <div
          onClick={() => setShowNoticeModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.48)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 115,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            overflowY: 'auto',
            animation: 'overlayFadeIn 0.22s ease-out',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="home-modal-card"
            style={{
              borderRadius: '22px',
              borderTop: '5px solid #d97706',
              maxWidth: '680px',
              maxHeight: '88vh',
              overflowY: 'auto',
            }}
          >
            <button
              type="button"
              onClick={() => setShowNoticeModal(false)}
              aria-label="Close Notice Board"
              title="Close"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '34px',
                height: '34px',
                padding: 0,
                lineHeight: 1,
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: BRAND_NAVY,
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>

            <span
              style={{
                display: 'inline-block',
                background: '#fef3c7',
                color: '#92400e',
                fontSize: '11px',
                fontWeight: 700,
                padding: '5px 12px',
                borderRadius: '999px',
                marginBottom: '10px',
              }}
            >
              OFFICIAL NOTICE BOARD
            </span>

            <h3
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: BRAND_NAVY,
                marginBottom: '6px',
                paddingRight: '32px',
              }}
            >
              Office Notice Board &amp; Academic News
            </h3>

            <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '18px' }}>
              Official circulars, examination updates, and announcements published by the School Administration.
            </p>

            {loadingNotices ? (
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '28px 20px',
                  textAlign: 'center',
                  color: '#64748b',
                  fontSize: '14px',
                  marginBottom: '20px',
                }}
              >
                Loading official notices...
              </div>
            ) : notices.length === 0 ? (
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  borderRadius: '14px',
                  padding: '32px 20px',
                  textAlign: 'center',
                  marginBottom: '20px',
                }}
              >
                <strong style={{ display: 'block', fontSize: '15px', color: BRAND_NAVY, marginBottom: '6px' }}>
                  No Official Notices Published Yet
                </strong>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                  There are currently no new circulars, date sheets, or examination notices from the office.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {notices.map((n) => (
                  <div
                    key={n.id || n.title}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '15px 17px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '6px',
                        marginBottom: '6px',
                      }}
                    >
                      <span
                        style={{
                          ...getTagBadgeStyle(n.tag),
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        {n.tag}
                      </span>
                      <small style={{ color: '#64748b', fontWeight: 600 }}>{n.date_label}</small>
                    </div>
                    <h4 style={{ fontSize: '15.5px', color: BRAND_NAVY, marginBottom: '5px', fontWeight: 600 }}>
                      {n.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: '13.5px', color: '#475569', lineHeight: 1.6 }}>
                      {n.detail}
                    </p>

                    {(n.link_url || isExamOrResultNotice(n.tag)) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginTop: '10px' }}>
                        {isExamOrResultNotice(n.tag) && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowNoticeModal(false);
                              onOpenPortal('student');
                            }}
                            style={{
                              background: '#dcfce7',
                              color: '#166534',
                              border: '1px solid #86efac',
                              borderRadius: '8px',
                              padding: '6px 12px',
                              fontSize: '12.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Check Result / Student Portal →
                          </button>
                        )}
                        {n.link_url && (
                          <a
                            href={n.link_url}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: '13px',
                              fontWeight: 600,
                              color: BRAND_BLUE,
                              textDecoration: 'none',
                            }}
                          >
                            Open Attached Link ↗
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => setShowNoticeModal(false)}
                style={{ padding: '9px 22px' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== FULL-SCREEN PHOTO PREVIEW MODAL ==================== */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.82)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '880px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
              animation: 'modalCardPopIn 0.25s ease-out',
            }}
          >
            <div
              style={{
                background: '#0f172a',
                maxHeight: '72vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <img
                src={previewPhoto.image}
                alt={previewPhoto.title}
                onError={(e) => {
                  e.currentTarget.src = '/tolti-school-logo.svg';
                  e.currentTarget.style.width = '140px';
                  e.currentTarget.style.padding = '40px 0';
                }}
                style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain' }}
              />
            </div>
            <div
              style={{
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '14px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong style={{ display: 'block', fontSize: '16px', color: BRAND_NAVY }}>
                  {previewPhoto.title}
                </strong>
                <small style={{ color: '#64748b' }}>{previewPhoto.caption}</small>
              </div>
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => setPreviewPhoto(null)}
              >
                Close Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 1. TOP INSTITUTIONAL HEADER ==================== */}
      <header
        style={{
          background: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderBottom: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(15, 45, 107, 0.05)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div className="home-header-inner">
          {/* Left: School Logo + Title */}
          <div className="home-brand-box">
            <img
              src="/tolti-school-logo.svg"
              alt="Higher Secondary School Tolti Kharmang"
              className="home-header-logo"
              style={{
                width: '62px',
                height: '62px',
                objectFit: 'contain',
                borderRadius: '50%',
                border: '2px solid #dbeafe',
                padding: '3px',
                background: '#ffffff',
                flexShrink: 0,
              }}
            />
            <div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.9px',
                  color: BRAND_BLUE,
                  textTransform: 'uppercase',
                  display: 'block',
                }}
              >
                Government Educational Institution • District Kharmang
              </span>
              <h1
                className="home-header-title"
                style={{
                  fontSize: '21px',
                  fontWeight: 700,
                  color: BRAND_NAVY,
                  margin: '2px 0',
                  lineHeight: 1.2,
                }}
              >
                Higher Secondary School Tolti Kharmang
              </h1>
              <small style={{ color: '#64748b', fontSize: '12px', fontWeight: 500 }}>
                Discipline • Knowledge • Character Building
              </small>
            </div>
          </div>

          {/* Right: Modern Animated Pill Navigation Bar */}
          <nav className="modern-nav-pill" aria-label="Primary Navigation">
            <a href="#home-hero" className="modern-nav-btn">
              Home
            </a>

            <button
              type="button"
              onClick={() => setShowAboutModal(true)}
              className={`modern-nav-btn ${showAboutModal ? 'is-active' : ''}`}
            >
              About
            </button>

            <button
              type="button"
              onClick={() => setShowNoticeModal(true)}
              className={`modern-nav-btn ${showNoticeModal ? 'is-active' : ''}`}
            >
              Notice Board
              {notices.length > 0 && (
                <span
                  style={{
                    marginLeft: '6px',
                    background: showNoticeModal ? '#ffffff' : '#d97706',
                    color: showNoticeModal ? BRAND_NAVY : '#ffffff',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: '999px',
                    lineHeight: 1.3,
                  }}
                >
                  {notices.length}
                </span>
              )}
            </button>

            <a href="#school-gallery" className="modern-nav-btn">
              Gallery
            </a>
          </nav>
        </div>
      </header>

      {/* ==================== 2. SOFT LIGHT HERO SECTION ==================== */}
      <section
        id="home-hero"
        className="home-section-wrap"
        style={{ marginTop: '28px' }}
      >
        <div className="home-hero-card">
          {/* Left Hero Content */}
          <div>
            <h2
              className="home-hero-title"
              style={{
                fontSize: '29px',
                fontWeight: 700,
                lineHeight: 1.25,
                color: BRAND_NAVY,
                marginBottom: '12px',
              }}
            >
              Welcome to Higher Secondary School Tolti Kharmang
            </h2>

            <p
              style={{
                fontSize: '15px',
                lineHeight: 1.65,
                color: '#475569',
                marginBottom: '22px',
              }}
            >
              Committed to nurturing disciplined, confident, and high-achieving students across District Kharmang through quality school and college education.
            </p>

            <div className="home-hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => onOpenPortal('student')}
              >
                Check Mid-Term Result →
              </button>
              <button
                type="button"
                className="hero-secondary-btn"
                onClick={() => setShowNoticeModal(true)}
              >
                Office Notice Board
                {notices.length > 0 ? ` (${notices.length})` : ''}
              </button>
            </div>
          </div>

          {/* Right Direct Campus Photo (/school-campus.jpg) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setPreviewPhoto(heroCampusPhoto)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setPreviewPhoto(heroCampusPhoto);
            }}
            title="Click to enlarge campus photo"
            className="home-hero-photo"
          >
            <img
              src="/school-campus.jpg"
              alt="Main Academic Campus — Tolti Kharmang"
              onLoad={() =>
                setLoadedImages((prev) => ({ ...prev, '/school-campus.jpg': true }))
              }
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            {!loadedImages['/school-campus.jpg'] && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: BRAND_NAVY,
                  padding: '12px',
                  textAlign: 'center',
                }}
              >
                <img
                  src="/tolti-school-logo.svg"
                  alt="School Logo"
                  style={{ width: '64px', height: '64px', marginBottom: '8px' }}
                />
                <strong>Main Academic Campus — Tolti Kharmang</strong>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== 3. THREE MODERN INTERACTIVE WORKSPACE CARDS ==================== */}
      <section
        className="home-section-wrap"
        style={{ marginTop: '30px' }}
      >
        <div className="home-portals-grid">
          {/* 1. STUDENT WORKSPACE CARD */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenPortal('student')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onOpenPortal('student');
            }}
            className="workspace-card student-card"
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '5px',
                background: 'linear-gradient(90deg, #10b981, #059669)',
              }}
            />

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
                    color: '#065f46',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                  }}
                >
                  🎓
                </div>
                <span
                  style={{
                    background: '#ecfdf5',
                    color: '#047857',
                    border: '1px solid #a7f3d0',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.6px',
                    padding: '5px 12px',
                    borderRadius: '999px',
                  }}
                >
                  FOR STUDENTS
                </span>
              </div>

              <h3 style={{ fontSize: '19px', fontWeight: 700, color: BRAND_NAVY, margin: 0 }}>
                Student Portal
              </h3>
              <small style={{ color: '#64748b', fontSize: '12.5px' }}>
                Registration No. Login
              </small>

              <ul className="workspace-feature-list">
                <li>
                  <span style={{ color: '#059669', fontWeight: 700 }}>✓</span>
                  Check Mid-Term &amp; Final Results
                </li>
                <li>
                  <span style={{ color: '#059669', fontWeight: 700 }}>✓</span>
                  Download &amp; Print Official Report Card
                </li>
                <li>
                  <span style={{ color: '#059669', fontWeight: 700 }}>✓</span>
                  Enroll Subjects &amp; Manage Profile
                </li>
              </ul>
            </div>

            <div className="workspace-cta-btn">
              <span>Open Student Workspace</span>
              <span>→</span>
            </div>
          </div>

          {/* 2. TEACHER WORKSPACE CARD */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenPortal('teacher')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onOpenPortal('teacher');
            }}
            className="workspace-card teacher-card"
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '5px',
                background: 'linear-gradient(90deg, #f59e0b, #d97706)',
              }}
            />

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                    color: '#92400e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                  }}
                >
                  📋
                </div>
                <span
                  style={{
                    background: '#fffbeb',
                    color: '#b45309',
                    border: '1px solid #fde68a',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.6px',
                    padding: '5px 12px',
                    borderRadius: '999px',
                  }}
                >
                  FOR FACULTY
                </span>
              </div>

              <h3 style={{ fontSize: '19px', fontWeight: 700, color: BRAND_NAVY, margin: 0 }}>
                Teacher Portal
              </h3>
              <small style={{ color: '#64748b', fontSize: '12.5px' }}>
                Authorization No. Login
              </small>

              <ul className="workspace-feature-list">
                <li>
                  <span style={{ color: '#d97706', fontWeight: 700 }}>✓</span>
                  View Assigned Classes &amp; Subjects
                </li>
                <li>
                  <span style={{ color: '#d97706', fontWeight: 700 }}>✓</span>
                  Upload &amp; Update Student Marks
                </li>
                <li>
                  <span style={{ color: '#d97706', fontWeight: 700 }}>✓</span>
                  Grade 5th to 12th Assessment Sheet
                </li>
              </ul>
            </div>

            <div className="workspace-cta-btn">
              <span>Open Teacher Workspace</span>
              <span>→</span>
            </div>
          </div>

          {/* 3. ADMIN CONTROL WORKSPACE CARD */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenPortal('admin')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onOpenPortal('admin');
            }}
            className="workspace-card admin-card"
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '5px',
                background: 'linear-gradient(90deg, #8b5cf6, #6d28d9)',
              }}
            />

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)',
                    color: '#5b21b6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                  }}
                >
                  🛡️
                </div>
                <span
                  style={{
                    background: '#f5f3ff',
                    color: '#6d28d9',
                    border: '1px solid #ddd6fe',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.6px',
                    padding: '5px 12px',
                    borderRadius: '999px',
                  }}
                >
                  ADMINISTRATION
                </span>
              </div>

              <h3 style={{ fontSize: '19px', fontWeight: 700, color: BRAND_NAVY, margin: 0 }}>
                Admin Control Panel
              </h3>
              <small style={{ color: '#64748b', fontSize: '12.5px' }}>
                Office &amp; Principal Access
              </small>

              <ul className="workspace-feature-list">
                <li>
                  <span style={{ color: '#7c3aed', fontWeight: 700 }}>✓</span>
                  Manage Students, Classes &amp; Subjects
                </li>
                <li>
                  <span style={{ color: '#7c3aed', fontWeight: 700 }}>✓</span>
                  Publish Notice Board &amp; Date Sheets
                </li>
                <li>
                  <span style={{ color: '#7c3aed', fontWeight: 700 }}>✓</span>
                  Session Rollover &amp; Faculty Access
                </li>
              </ul>
            </div>

            <div className="workspace-cta-btn">
              <span>Open Admin Panel</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 4. MODERN CAMPUS GALLERY SECTION ==================== */}
      <section
        id="school-gallery"
        className="home-section-wrap"
        style={{ marginTop: '32px' }}
      >
        <div className="home-gallery-box">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '22px',
            }}
          >
            <div>
              <span className="portal-role-badge" style={{ marginBottom: '6px' }}>
                CAMPUS GALLERY
              </span>
              <h3 style={{ fontSize: '21px', fontWeight: 700, color: BRAND_NAVY, marginBottom: '4px' }}>
                Life at Higher Secondary School Tolti Kharmang
              </h3>
              <p style={{ fontSize: '14px', color: '#64748b', marginBottom: 0 }}>
                Explore our academic environment, science laboratories, parent meetings, and student activities. Click any card to view full screen.
              </p>
            </div>
          </div>

          <div className="home-gallery-grid">
            {overviewStudents.map((item) => {
              const isLoaded = Boolean(loadedImages[item.image]);
              return (
                <div
                  key={item.title}
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewPhoto(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setPreviewPhoto(item);
                  }}
                  style={{
                    borderRadius: '18px',
                    overflow: 'hidden',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 10px 24px rgba(15, 45, 107, 0.06)',
                    cursor: 'pointer',
                    transition: 'transform 0.22s ease, box-shadow 0.22s ease',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 18px 36px rgba(15, 45, 107, 0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 24px rgba(15, 45, 107, 0.06)';
                  }}
                >
                  <div
                    style={{
                      height: '220px',
                      background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      onLoad={() =>
                        setLoadedImages((prev) => ({ ...prev, [item.image]: true }))
                      }
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {!isLoaded && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src="/tolti-school-logo.svg"
                          alt="Logo"
                          style={{ width: '58px', height: '58px', opacity: 0.85 }}
                        />
                      </div>
                    )}
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        background: 'rgba(15, 45, 107, 0.84)',
                        color: '#ffffff',
                        fontSize: '10px',
                        fontWeight: 600,
                        letterSpacing: '0.7px',
                        padding: '5px 10px',
                        borderRadius: '999px',
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <div style={{ padding: '18px 20px', flex: 1 }}>
                    <h4
                      style={{
                        fontSize: '15.5px',
                        fontWeight: 600,
                        color: BRAND_NAVY,
                        marginBottom: '6px',
                      }}
                    >
                      {item.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b', lineHeight: 1.55 }}>
                      {item.caption}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 5. MODERN INSTITUTIONAL FOOTER ==================== */}
      <footer
        style={{
          marginTop: '52px',
          background: 'linear-gradient(135deg, #f1f5f9 0%, #e0f2fe 52%, #eff6ff 100%)',
          color: BRAND_NAVY,
          borderTop: '3px solid #1d4ed8',
          boxShadow: '0 -6px 24px rgba(15, 45, 107, 0.05)',
          padding: '42px 22px 24px',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            paddingBottom: '26px',
            borderBottom: '1px solid #cbd5e1',
          }}
        >
          {/* Column 1: School Identity */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <img
                src="/tolti-school-logo.svg"
                alt="School Logo"
                style={{
                  width: '52px',
                  height: '52px',
                  background: '#ffffff',
                  borderRadius: '50%',
                  padding: '3px',
                  border: '2px solid #93c5fd',
                  boxShadow: '0 4px 10px rgba(15, 45, 107, 0.08)',
                  flexShrink: 0,
                }}
              />
              <div>
                <span
                  style={{
                    display: 'block',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    letterSpacing: '0.7px',
                    color: BRAND_BLUE,
                    textTransform: 'uppercase',
                  }}
                >
                  District Kharmang • Gilgit-Baltistan
                </span>
                <strong style={{ fontSize: '16.5px', color: BRAND_NAVY, lineHeight: 1.3 }}>
                  Higher Secondary School Tolti Kharmang
                </strong>
              </div>
            </div>
            <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.65, margin: 0 }}>
              Empowering students across District Kharmang with quality school and college education, modern science labs, and digital academic records.
            </p>
          </div>

          {/* Column 2: School Contact & Address */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.85)',
              border: '1px solid #dbeafe',
              borderRadius: '16px',
              padding: '18px 20px',
              boxShadow: '0 6px 18px rgba(15, 45, 107, 0.04)',
            }}
          >
            <h4
              style={{
                fontSize: '13.5px',
                fontWeight: 800,
                color: BRAND_NAVY,
                marginTop: 0,
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}
            >
              School Address, Contact &amp; Timings
            </h4>
            <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.8, margin: 0 }}>
              <strong>Address:</strong> Main Tolti Town, Tehsil &amp; District Kharmang, Gilgit-Baltistan<br />
              <strong>School Timings:</strong> Monday – Saturday (8:00 AM – 2:00 PM)<br />
              <strong>Phone:</strong>{' '}
              <a
                href="tel:05815967000"
                style={{ color: BRAND_BLUE, fontWeight: 700, textDecoration: 'none' }}
              >
                (058159) 67000
              </a>
              <br />
              <strong>Office Email:</strong>{' '}
              <a
                href="mailto:bhsstolti@gmail.com"
                style={{ color: BRAND_BLUE, fontWeight: 700, textDecoration: 'none' }}
              >
                bhsstolti@gmail.com
              </a>
            </p>
          </div>
        </div>

        <div
          style={{
            maxWidth: '1200px',
            margin: '18px auto 0',
            textAlign: 'center',
            fontSize: '12.5px',
            fontWeight: 500,
            color: '#475569',
          }}
        >
          © {new Date().getFullYear()} Higher Secondary School Tolti Kharmang. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}