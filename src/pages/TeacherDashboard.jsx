import { useEffect, useState } from 'react';
import api from '../api/axios';

const BRAND_NAVY = '#0f2d6b';

// Clean Eye / Eye-Off SVG Icon for Show/Hide Password
function EyeToggleIcon({ visible }) {
  return visible ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// Helper: 50 marks for Islamiyat / Pakistan Studies in Class 9 & 10, otherwise 75
function getSubjectTotalMarks(course, studentSemester) {
  const gradeNum = Number(studentSemester ?? course?.department?.semester);
  const title = (course?.title || '').toLowerCase();
  const deptName = (course?.department?.name || '').toLowerCase();

  const isGrade9Or10 =
    gradeNum === 9 ||
    gradeNum === 10 ||
    deptName.includes('9') ||
    deptName.includes('10') ||
    deptName.includes('ix') ||
    deptName.includes('x');

  const isIslamiyatOrPakStudy =
    title.includes('islamiyat') ||
    title.includes('islamiat') ||
    title.includes('pakistan stud') ||
    title.includes('pak stud');

  return isGrade9Or10 && isIslamiyatOrPakStudy ? 50 : 75;
}

const RESPONSIVE_STYLES = `
  .teacher-nav-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
    gap: 22px;
    width: 100%;
    max-width: 720px;
  }
  .teacher-table-wrap {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .teacher-table-wrap table {
    min-width: 720px;
  }
  .teacher-marks-action {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
  }
  @media (max-width: 640px) {
    .teacher-topbar-title {
      font-size: 15.5px !important;
      line-height: 1.25;
    }
    .teacher-topbar-actions {
      width: 100%;
      justify-content: space-between;
    }
    .teacher-welcome-title {
      font-size: 20px !important;
    }
    .teacher-nav-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .teacher-nav-card {
      padding: 20px 18px !important;
    }
    .teacher-marks-header {
      flex-direction: column;
      align-items: stretch !important;
      gap: 12px;
    }
    .teacher-marks-select {
      width: 100%;
    }
  }
`;

export default function TeacherDashboard({ user, onLogout }) {
  const [teacherProfile, setTeacherProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [courseDetails, setCourseDetails] = useState(null);
  const [marksInput, setMarksInput] = useState({});
  const [msg, setMsg] = useState('');

  // Navigation View states:
  // 'home'     -> 2 Center Modern Navigation Cards (Change/Forgot Password & Faculty Marks Portal)
  // 'password' -> Change / Forgot Password View
  // 'marks'    -> Assigned Classes & Subject Marks Entry Panel
  const [activeView, setActiveView] = useState('home');

  // Change Password states + Show/Hide eye toggles
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/me'), api.get('/courses')])
      .then(([meRes, courseRes]) => {
        setTeacherProfile(meRes.data);
        const list = courseRes.data.data || courseRes.data;
        setCourses(list);
        if (list.length > 0) {
          setSelectedCourseId(String(list[0].id));
        } else {
          setSelectedCourseId('');
          setCourseDetails(null);
        }
      })
      .catch(() => {
        setMsg('Could not load teacher portal data.');
      });
  }, []);

  useEffect(() => {
    if (!selectedCourseId) return;
    api
      .get(`/courses/${selectedCourseId}`)
      .then((res) => {
        setCourseDetails(res.data);
      })
      .catch((err) => {
        setCourseDetails(null);
        setMsg(err.response?.data?.message || 'Could not load enrolled students for this subject.');
      });
  }, [selectedCourseId]);

  const handleSaveMarks = async (enrollmentId, maxMarks) => {
    const rawVal = marksInput[enrollmentId];
    if (rawVal === undefined || rawVal === '') return;

    const numericMarks = Number(rawVal);
    if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > maxMarks) {
      setMsg(`Please enter valid marks between 0 and ${maxMarks}.`);
      return;
    }

    setMsg('');
    try {
      await api.patch(`/enrollments/${enrollmentId}/grade`, { grade: numericMarks });
      setMsg('Marks uploaded successfully!');
      const res = await api.get(`/courses/${selectedCourseId}`);
      setCourseDetails(res.data);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not upload marks.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');

    if (newPassword !== confirmNewPassword) {
      setPasswordError('New password and confirmation password do not match.');
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await api.post('/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmNewPassword,
      });
      setPasswordMsg(res.data.message || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowCurrentPass(false);
      setShowNewPass(false);
      setShowConfirmPass(false);
    } catch (err) {
      const errs = err.response?.data?.errors;
      setPasswordError(
        errs
          ? Object.values(errs)[0][0]
          : err.response?.data?.message || 'Failed to update password.'
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const eyeBtnStyle = {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'transparent',
    border: 'none',
    color: '#64748b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px',
    cursor: 'pointer',
  };

  const instructorName = teacherProfile?.name || user?.name || 'Faculty Member';
  const authNumber =
    teacherProfile?.registration_number ||
    user?.registration_number ||
    teacherProfile?.email ||
    user?.email ||
    'N/A';

  // Shared Top Institutional Header Bar with Logout Button
  const renderTopBar = () => (
    <header className="topbar no-print">
      <style>{RESPONSIVE_STYLES}</style>
      <div className="brand-mark">
        <img
          src="/tolti-school-logo.svg"
          alt="Higher Secondary School Tolti Kharmang"
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            border: '1.5px solid #dbeafe',
            padding: '2px',
            background: '#ffffff',
            objectFit: 'contain',
            flexShrink: 0,
          }}
        />
        <div>
          <span
            style={{
              display: 'block',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.6px',
              color: '#0284c7',
              textTransform: 'uppercase',
            }}
          >
            Faculty Academic Portal
          </span>
          <h1
            className="teacher-topbar-title"
            style={{ color: BRAND_NAVY, fontSize: '18px', fontWeight: 700, margin: 0 }}
          >
            Higher Secondary School Tolti Kharmang
          </h1>
        </div>
      </div>

      <div
        className="teacher-topbar-actions"
        style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}
      >
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: BRAND_NAVY,
            background: '#e0f2fe',
            padding: '6px 14px',
            borderRadius: '999px',
            border: '1px solid #bae6fd',
          }}
        >
          {instructorName}
        </span>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            style={{
              background: '#fef2f2',
              color: '#b91c1c',
              border: '1px solid #fecaca',
              borderRadius: '10px',
              padding: '8px 16px',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'background 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#fee2e2')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#fef2f2')}
          >
            Logout →
          </button>
        )}
      </div>
    </header>
  );

  // ==================== VIEW 1: TWO CENTER MODERN NAVIGATION CARDS ====================
  if (activeView === 'home') {
    return (
      <>
        {renderTopBar()}
        <div
          className="main-content"
          style={{
            minHeight: '72vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {/* Faculty Quick Info Header */}
          <div style={{ textAlign: 'center', marginBottom: '28px', maxWidth: '640px' }}>
            <span className="pill" style={{ marginBottom: '8px' }}>
              Authorization No: {authNumber} • Assigned Subjects: {courses.length}
            </span>
            <h2
              className="teacher-welcome-title"
              style={{ fontSize: '25px', fontWeight: 700, color: BRAND_NAVY, marginBottom: '6px' }}
            >
              Welcome, {instructorName}
            </h2>
            <p className="sub" style={{ marginBottom: 0 }}>
              Select an option below to update your portal password or upload student examination marks.
            </p>
          </div>

          {/* Two Modern Navigation Cards in Center */}
          <div className="teacher-nav-grid">
            {/* CARD 1: CHANGE / FORGOT PASSWORD */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setPasswordMsg('');
                setPasswordError('');
                setActiveView('password');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveView('password');
              }}
              className="card teacher-nav-card"
              style={{
                cursor: 'pointer',
                border: '2px solid #e2e8f0',
                borderTop: '5px solid #0284c7',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '26px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = '#0284c7';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: '#e0f2fe',
                    color: '#0369a1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                    fontWeight: 700,
                    marginBottom: '16px',
                  }}
                >
                  🔒
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: BRAND_NAVY, marginBottom: '8px' }}>
                  Change / Forgot Password
                </h3>
                <p className="sub" style={{ fontSize: '13px', lineHeight: 1.5, marginBottom: '20px' }}>
                  Update your current faculty portal password or view instructions if you forgot your login password.
                </p>
              </div>
              <div style={{ color: '#0284c7', fontWeight: 700, fontSize: '14px' }}>
                Open Security Settings →
              </div>
            </div>

            {/* CARD 2: FACULTY MARKS PORTAL */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setMsg('');
                setActiveView('marks');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveView('marks');
              }}
              className="card teacher-nav-card"
              style={{
                cursor: 'pointer',
                border: '2px solid #e2e8f0',
                borderTop: '5px solid #2563eb',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '26px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: '#dbeafe',
                    color: '#1d4ed8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                    fontWeight: 700,
                    marginBottom: '16px',
                  }}
                >
                  📝
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: BRAND_NAVY, marginBottom: '8px' }}>
                  Faculty Marks Portal
                </h3>
                <p className="sub" style={{ fontSize: '13px', lineHeight: 1.5, marginBottom: '20px' }}>
                  View your assigned classes &amp; subjects, check enrolled students, and upload or update exam marks.
                </p>
              </div>
              <div style={{ color: '#2563eb', fontWeight: 700, fontSize: '14px' }}>
                Open Marks Entry Portal →
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ==================== VIEW 2: CHANGE / FORGOT PASSWORD ====================
  if (activeView === 'password') {
    return (
      <>
        {renderTopBar()}
        <div className="main-content" style={{ maxWidth: '640px' }}>
          <div style={{ marginBottom: '14px' }}>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setActiveView('home')}
            >
              ← Back to Teacher Home
            </button>
          </div>

          <div className="card" style={{ borderTop: '5px solid #0284c7' }}>
            <h3 style={{ marginBottom: '4px', color: BRAND_NAVY }}>Change Portal Password</h3>
            <p className="sub" style={{ marginBottom: '16px' }}>
              Enter your current password and set a new secure password for your faculty account.
            </p>

            {passwordError && <div className="error-msg">{passwordError}</div>}
            {passwordMsg && <div className="info-banner">{passwordMsg}</div>}

            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  Current Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    style={{ width: '100%', paddingRight: '44px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass((prev) => !prev)}
                    aria-label={showCurrentPass ? 'Hide current password' : 'Show current password'}
                    style={eyeBtnStyle}
                  >
                    <EyeToggleIcon visible={showCurrentPass} />
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    placeholder="New password (minimum 6 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    style={{ width: '100%', paddingRight: '44px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((prev) => !prev)}
                    aria-label={showNewPass ? 'Hide new password' : 'Show new password'}
                    style={eyeBtnStyle}
                  >
                    <EyeToggleIcon visible={showNewPass} />
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  Confirm New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    placeholder="Re-enter new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                    style={{ width: '100%', paddingRight: '44px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((prev) => !prev)}
                    aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                    style={eyeBtnStyle}
                  >
                    <EyeToggleIcon visible={showConfirmPass} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={updatingPassword}
                style={{ marginTop: '6px', padding: '12px' }}
              >
                {updatingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>

            {/* Forgot Password Assistance Box */}
            <div
              style={{
                marginTop: '20px',
                padding: '14px',
                borderRadius: '10px',
                background: '#fffbeb',
                border: '1px solid #fde68a',
              }}
            >
              <strong style={{ display: 'block', fontSize: '13px', color: '#92400e', marginBottom: '4px' }}>
                Forgot Your Password?
              </strong>
              <p style={{ margin: 0, fontSize: '13px', color: '#78350f', lineHeight: 1.5 }}>
                If you have forgotten your current password, please provide your Authorization Number (
                <strong>{authNumber}</strong>) to the School Admin Office. The Admin can immediately generate a new reset password for your faculty account.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ==================== VIEW 3: FACULTY MARKS PORTAL ====================
  return (
    <>
      {renderTopBar()}
      <div className="main-content">
        {/* Back to Teacher Home Button */}
        <div style={{ marginBottom: '14px' }}>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setActiveView('home')}
          >
            ← Back to Teacher Home
          </button>
        </div>

        {/* Teacher Marks Entry Card */}
        <div className="card">
          <div className="header-row teacher-marks-header" style={{ marginBottom: '16px' }}>
            <div>
              <span className="pill" style={{ marginBottom: '6px' }}>FACULTY MARKS PORTAL</span>
              <h3 style={{ marginBottom: '4px', color: BRAND_NAVY }}>
                Assigned Classes &amp; Subject Marks Entry
              </h3>
              <p className="sub" style={{ marginBottom: 0 }}>
                Instructor: <strong>{instructorName}</strong> • Authorization No:{' '}
                <strong>{authNumber}</strong>
              </p>
            </div>

            {courses.length > 0 && (
              <select
                className="teacher-marks-select"
                value={selectedCourseId}
                onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setMsg('');
                }}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.department?.name} — {c.title} ({c.code})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Assigned Subject Quick-Switch Pills */}
          {courses.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {courses.map((c) => {
                const isSelected = String(c.id) === String(selectedCourseId);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(String(c.id));
                      setMsg('');
                    }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: isSelected ? '1px solid #2563eb' : '1px solid #cbd5e1',
                      background: isSelected ? '#2563eb' : '#f8fafc',
                      color: isSelected ? '#ffffff' : BRAND_NAVY,
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {c.department?.name}: {c.title}
                  </button>
                );
              })}
            </div>
          )}

          {msg && <div className="info-banner">{msg}</div>}

          {courses.length === 0 ? (
            <div
              style={{
                background: '#f8fafc',
                border: '1px dashed #cbd5e1',
                borderRadius: '12px',
                padding: '32px 20px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: BRAND_NAVY, fontWeight: 600, fontSize: '15px', margin: '0 0 6px 0' }}>
                No classes or subjects have been assigned to you yet.
              </p>
              <small style={{ color: '#64748b' }}>
                Please contact the school administration to assign your teaching subjects.
              </small>
            </div>
          ) : (
            courseDetails && (
              <div>
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    marginBottom: '14px',
                    fontSize: '13px',
                    color: BRAND_NAVY,
                  }}
                >
                  Showing Students Enrolled in:{' '}
                  <strong>
                    {courseDetails.department?.name} — {courseDetails.title} ({courseDetails.code})
                  </strong>
                </div>

                <div className="teacher-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Class Roll No</th>
                        <th>Registration No</th>
                        <th>Student Name</th>
                        <th>Obtained Marks</th>
                        <th>Total Marks</th>
                        <th>Status</th>
                        <th>Upload Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!courseDetails.students || courseDetails.students.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
                            No students enrolled in this subject yet.
                          </td>
                        </tr>
                      ) : (
                        courseDetails.students.map((st) => {
                          const enrollmentId = st.pivot?.id;
                          const savedRaw = st.pivot?.grade;
                          const hasMarks =
                            savedRaw !== null &&
                            savedRaw !== undefined &&
                            savedRaw !== '' &&
                            !Number.isNaN(Number(savedRaw));
                          const obtained = hasMarks ? Number(savedRaw) : null;
                          const maxMarks = getSubjectTotalMarks(courseDetails, st.semester);
                          const passMarks = Math.ceil(maxMarks * 0.33);
                          const isFail = hasMarks && obtained < passMarks;

                          return (
                            <tr key={st.id}>
                              <td>
                                <strong>{st.roll_number}</strong>
                              </td>
                              <td>{st.user?.registration_number || 'N/A'}</td>
                              <td>{st.user?.name}</td>
                              <td>
                                <span
                                  className={`pill ${
                                    !hasMarks ? 'pill-amber' : isFail ? 'pill-red' : 'pill-green'
                                  }`}
                                >
                                  {hasMarks ? obtained : 'Pending'}
                                </span>
                              </td>
                              <td>
                                <strong>{maxMarks}</strong>
                              </td>
                              <td>
                                <strong
                                  style={{
                                    color: !hasMarks ? '#64748b' : isFail ? '#dc2626' : '#059669',
                                  }}
                                >
                                  {!hasMarks ? 'Awaiting' : isFail ? 'FAIL' : 'PASS'}
                                </strong>
                              </td>
                              <td>
                                <div className="row-form teacher-marks-action">
                                  <input
                                    type="number"
                                    min="0"
                                    max={maxMarks}
                                    step="1"
                                    placeholder={`0 - ${maxMarks}`}
                                    value={
                                      marksInput[enrollmentId] !== undefined
                                        ? marksInput[enrollmentId]
                                        : hasMarks
                                        ? obtained
                                        : ''
                                    }
                                    onChange={(e) =>
                                      setMarksInput({ ...marksInput, [enrollmentId]: e.target.value })
                                    }
                                    style={{ width: '95px' }}
                                  />
                                  <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => handleSaveMarks(enrollmentId, maxMarks)}
                                    disabled={!enrollmentId}
                                  >
                                    Save
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </>
  );
}