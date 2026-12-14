import { useEffect, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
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
function getSubjectTotalMarks(course, studentSemester, deptName) {
  const gradeNum = Number(studentSemester);
  const title = (course?.title || '').toLowerCase();
  const group = (deptName || '').toLowerCase();

  const isGrade9Or10 =
    gradeNum === 9 ||
    gradeNum === 10 ||
    group.includes('9') ||
    group.includes('10') ||
    group.includes('ix') ||
    group.includes('x');

  const isIslamiyatOrPakStudy =
    title.includes('islamiyat') ||
    title.includes('islamiat') ||
    title.includes('pakistan stud') ||
    title.includes('pak stud');

  return isGrade9Or10 && isIslamiyatOrPakStudy ? 50 : 75;
}

// Minimum passing marks: 25 out of 75, 17 out of 50 (or 33% fallback)
function getSubjectPassMarks(maxMarks) {
  const total = Number(maxMarks);
  if (total === 75) return 25;
  if (total === 50) return 17;
  return Math.ceil(total * 0.33);
}

// Helper: Calculate overall grade, final status (PASS / PROMOTED / FAIL), & feedback
function evaluateOverallResult(percentage, failedCount) {
  if (failedCount >= 2 || percentage < 33) {
    return {
      status: 'FAIL',
      statusColor: '#dc2626',
      borderColor: '#dc2626',
      grade: 'F',
      badgeClass: 'pill-red',
      remark: 'Failed. Extra coaching, regular attendance, and serious academic effort are required.',
    };
  }

  let grade = 'D';
  let badgeClass = 'pill-amber';
  let remark =
    'Needs Improvement. Dedicated daily practice and teacher guidance are strongly recommended.';

  if (percentage >= 80) {
    grade = 'A+';
    badgeClass = 'pill-green';
    remark = 'Excellent Result! Keep up the outstanding academic performance and dedication.';
  } else if (percentage >= 70) {
    grade = 'A';
    badgeClass = 'pill-green';
    remark = 'Good Result! A very commendable performance; keep striving for top honors.';
  } else if (percentage >= 60) {
    grade = 'B';
    badgeClass = 'pill-green';
    remark = 'Good Result! Consistent effort and revision will bring even greater success.';
  } else if (percentage >= 50) {
    grade = 'C';
    badgeClass = 'pill-amber';
    remark = 'Needs Improvement. More regular study and focus on weak subjects are advised.';
  }

  if (failedCount === 1) {
    return {
      status: 'PROMOTED',
      statusColor: '#d97706',
      borderColor: '#d97706',
      grade,
      badgeClass,
      remark:
        'Promoted to the next class based on overall percentage; however, extra focus is needed to improve the failed subject.',
    };
  }

  return {
    status: 'PASS',
    statusColor: '#059669',
    borderColor: percentage >= 60 ? '#059669' : '#d97706',
    grade,
    badgeClass,
    remark,
  };
}

const RESPONSIVE_STYLES = `
  .student-nav-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
    gap: 22px;
    width: 100%;
    max-width: 720px;
  }
  .student-stream-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 10px;
  }
  .student-summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
    margin-bottom: 12px;
  }
  .student-table-wrap {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .student-table-wrap table {
    min-width: 620px;
  }
  .official-transcript-header {
    background: linear-gradient(135deg, #0f2d6b 0%, #1e40af 60%, #1d4ed8 100%) !important;
    color: #ffffff !important;
    border-radius: 14px;
    padding: 18px 22px;
    margin-bottom: 16px;
    border-bottom: 4px solid #f59e0b;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    box-shadow: 0 10px 24px rgba(15, 45, 107, 0.14);
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .official-school-kicker {
    display: inline-block;
    background: rgba(255, 255, 255, 0.16) !important;
    color: #fde68a !important;
    border: 1px solid rgba(253, 230, 138, 0.45);
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    padding: 3px 10px;
    border-radius: 999px;
    margin-bottom: 5px;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .official-exam-heading {
    font-size: 20px;
    font-weight: 800;
    color: #ffffff !important;
    margin: 2px 0 3px 0;
    line-height: 1.2;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  /* Modern Styled Candidate Info Cards */
  .candidate-profile-strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
    gap: 12px;
    margin-bottom: 18px;
  }
  .candidate-info-card {
    background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
    border: 1px solid #dbeafe;
    border-left: 4px solid #1d4ed8;
    border-radius: 10px;
    padding: 11px 14px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-shadow: 0 2px 6px rgba(15, 45, 107, 0.04);
  }
  .candidate-info-card small {
    display: block;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.55px;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 4px;
  }
  .candidate-info-card strong {
    display: block;
    font-size: 14.5px;
    font-weight: 800;
    color: #0f2d6b;
    line-height: 1.25;
  }
  .digital-dmc-footer-bar {
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px dashed #cbd5e1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }
  .report-action-btns {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  /* Compact mode applied automatically during PDF export */
  .pdf-export-mode {
    box-shadow: none !important;
    border: 1.5px solid #cbd5e1 !important;
    border-radius: 12px !important;
    padding: 14px 16px !important;
    background: #ffffff !important;
  }
  .pdf-export-mode .no-print,
  .pdf-export-mode .html2pdf__ignore {
    display: none !important;
  }
  .pdf-export-mode .official-transcript-header {
    padding: 14px 18px !important;
    margin-bottom: 12px !important;
    box-shadow: none !important;
  }
  .pdf-export-mode .official-transcript-header img {
    width: 54px !important;
    height: 54px !important;
  }
  .pdf-export-mode .official-exam-heading {
    font-size: 18px !important;
  }
  .pdf-export-mode .candidate-profile-strip {
    grid-template-columns: repeat(5, 1fr) !important;
    gap: 8px !important;
    margin-bottom: 12px !important;
  }
  .pdf-export-mode .candidate-info-card {
    padding: 8px 10px !important;
    box-shadow: none !important;
  }
  .pdf-export-mode .candidate-info-card small {
    font-size: 9.5px !important;
    margin-bottom: 2px !important;
  }
  .pdf-export-mode .candidate-info-card strong {
    font-size: 12.5px !important;
  }
  .pdf-export-mode .student-table-wrap {
    overflow: visible !important;
  }
  .pdf-export-mode .student-table-wrap table {
    min-width: 100% !important;
    font-size: 12px !important;
  }
  .pdf-export-mode .student-table-wrap th {
    padding: 7px 9px !important;
  }
  .pdf-export-mode .student-table-wrap td {
    padding: 6px 9px !important;
  }
  .pdf-export-mode .print-summary-box {
    margin-top: 12px !important;
    padding: 12px !important;
  }
  .pdf-export-mode .student-summary-grid {
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 8px !important;
    margin-bottom: 10px !important;
  }
  @media (max-width: 640px) {
    .student-topbar-title {
      font-size: 15.5px !important;
      line-height: 1.25;
    }
    .student-topbar-actions {
      width: 100%;
      justify-content: space-between;
    }
    .student-welcome-title {
      font-size: 20px !important;
    }
    .student-nav-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .student-nav-card {
      padding: 20px 18px !important;
    }
    .student-banner-info {
      flex-direction: column;
      align-items: flex-start !important;
      gap: 10px !important;
    }
    .official-exam-heading {
      font-size: 17px !important;
    }
    .student-assessment-card {
      padding: 16px !important;
    }
    .student-assessment-card .btn-primary,
    .student-assessment-card .btn-outline {
      width: 100%;
      text-align: center;
    }
    .digital-dmc-footer-bar {
      flex-direction: column;
      align-items: flex-start;
    }
    .report-action-btns {
      width: 100%;
    }
    .report-action-btns button {
      flex: 1;
      justify-content: center;
    }
  }
  @media print {
    @page {
      size: A4 portrait;
      margin: 6mm;
    }
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      background: #ffffff !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    .no-print {
      display: none !important;
    }
    .main-content {
      padding: 0 !important;
      margin: 0 !important;
      max-width: 100% !important;
    }
    .print-single-page-card {
      box-shadow: none !important;
      border: 1.5px solid #cbd5e1 !important;
      border-radius: 12px !important;
      padding: 12px 14px !important;
      margin: 0 !important;
      zoom: 0.92;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .official-transcript-header {
      background: linear-gradient(135deg, #0f2d6b 0%, #1e40af 60%, #1d4ed8 100%) !important;
      color: #ffffff !important;
      padding: 12px 16px !important;
      margin-bottom: 10px !important;
      border-radius: 10px !important;
      box-shadow: none !important;
    }
    .official-transcript-header img {
      width: 52px !important;
      height: 52px !important;
    }
    .official-school-kicker {
      color: #fde68a !important;
      background: rgba(255, 255, 255, 0.16) !important;
      font-size: 9.5px !important;
      padding: 2px 8px !important;
      margin-bottom: 3px !important;
    }
    .official-exam-heading {
      color: #ffffff !important;
      font-size: 17px !important;
      margin: 1px 0 !important;
    }
    .candidate-profile-strip {
      gap: 8px !important;
      margin-bottom: 10px !important;
      grid-template-columns: repeat(5, 1fr) !important;
    }
    .candidate-info-card {
      padding: 6px 9px !important;
      border-radius: 8px !important;
      box-shadow: none !important;
    }
    .candidate-info-card small {
      font-size: 9px !important;
      margin-bottom: 1px !important;
    }
    .candidate-info-card strong {
      font-size: 11.5px !important;
    }
    .student-table-wrap {
      overflow: visible !important;
    }
    .student-table-wrap table {
      min-width: 100% !important;
      font-size: 11.5px !important;
    }
    .student-table-wrap th {
      padding: 6px 8px !important;
      font-size: 10.5px !important;
    }
    .student-table-wrap td {
      padding: 5px 8px !important;
      line-height: 1.2 !important;
    }
    .student-table-wrap .pill {
      padding: 2px 8px !important;
      font-size: 11px !important;
    }
    .print-summary-box {
      margin-top: 10px !important;
      padding: 10px 12px !important;
      border-radius: 10px !important;
    }
    .student-summary-grid {
      grid-template-columns: repeat(4, 1fr) !important;
      gap: 8px !important;
      margin-bottom: 8px !important;
    }
    .student-summary-grid .meta-item {
      padding: 6px 9px !important;
    }
    .student-summary-grid .meta-item small {
      font-size: 9.5px !important;
    }
    .student-summary-grid .meta-item strong {
      font-size: 12.5px !important;
    }
    .print-remark-note {
      padding: 8px 10px !important;
    }
    .print-remark-note strong {
      font-size: 11.5px !important;
    }
    .print-criteria-bar {
      margin-top: 8px !important;
      padding: 6px 10px !important;
      font-size: 10.5px !important;
    }
    .digital-dmc-footer-bar {
      margin-top: 8px !important;
      padding-top: 8px !important;
    }
  }
`;

export default function StudentDashboard({ user, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [msg, setMsg] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const reportCardRef = useRef(null);

  // Dynamic Session, Term (MID-TERM / FINAL) & Archived History states
  const [sessionInfo, setSessionInfo] = useState({
    current_session: '2026',
    next_session: '2027',
    current_term: 'MID-TERM',
  });
  const [selectedArchiveRecord, setSelectedArchiveRecord] = useState(null);

  // Navigation View states
  const [activeView, setActiveView] = useState('home');
  const [selectedExamTitle, setSelectedExamTitle] = useState('Mid-Term Examination 2026–2027');

  // Student Profile Form states (First-time login completion & Stream Selection)
  const [fullName, setFullName] = useState(user?.name || '');
  const [departmentId, setDepartmentId] = useState('');
  const [semester, setSemester] = useState('6');
  const [rollNumber, setRollNumber] = useState('');

  // Track confirmed stream selection per student & session so 8th->9th / 10th->11th students always pick their group
  const [streamConfirmedKey, setStreamConfirmedKey] = useState(null);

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

  const fetchStudentData = async () => {
    try {
      const res = await api.get('/student/portal-bundle');
      const { user: meData, student, departments: depts, courses, session_info } = res.data;

      setDepartments(depts || []);
      setAllCourses(courses || []);
      if (session_info) {
        setSessionInfo((prev) => ({ ...prev, ...session_info }));
      }
      if (!fullName && meData?.name) {
        setFullName(meData.name);
      }
      setProfile(student || null);
      setMsg('');
    } catch {
      try {
        const [meRes, deptRes, coursesRes] = await Promise.all([
          api.get('/me'),
          api.get('/departments'),
          api.get('/courses'),
        ]);
        setDepartments(deptRes.data || []);
        setAllCourses(coursesRes.data?.data || coursesRes.data || []);
        if (!fullName && meRes.data?.name) {
          setFullName(meRes.data.name);
        }
        if (meRes.data?.student?.id) {
          const detailRes = await api.get(`/students/${meRes.data.student.id}`);
          setProfile(detailRes.data);
        } else {
          setProfile(null);
        }
        setMsg('');
      } catch (fallbackErr) {
        setMsg(fallbackErr.response?.data?.message || 'Could not load student data.');
      }
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  const isMidTerm = (sessionInfo.current_term || 'MID-TERM').toUpperCase() === 'MID-TERM';

  // Direct Single-Page A4 PDF Download Handler
  const handleDownloadPdf = async () => {
    const element = reportCardRef.current;
    if (!element || downloadingPdf) return;

    setDownloadingPdf(true);
    element.classList.add('pdf-export-mode');

    const safeStudentName = (profile?.user?.name || 'Student')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');
    const safeExamName = (selectedExamTitle || 'Report_Card')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');

    const options = {
      margin: [6, 6, 6, 6],
      filename: `${safeStudentName}_${safeExamName}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollY: 0,
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      },
      pagebreak: { mode: ['avoid-all'] },
    };

    try {
      await html2pdf().set(options).from(element).save();
    } catch {
      window.print();
    } finally {
      element.classList.remove('pdf-export-mode');
      setDownloadingPdf(false);
    }
  };

  // Submit Student Profile Form after first login
  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setMsg('');
    setSubmitting(true);
    try {
      await api.post('/students', {
        full_name: fullName.trim(),
        department_id: Number(departmentId),
        semester: Number(semester),
        roll_number: rollNumber.trim(),
      });
      setMsg('Student details saved! Welcome to your student portal.');
      await fetchStudentData();
    } catch (err) {
      const errs = err.response?.data?.errors;
      setMsg(
        errs
          ? Object.values(errs)[0][0]
          : err.response?.data?.message || 'Failed to save student details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Stream / Group Selection after 8th -> 9th or 10th -> 11th promotion
  const handleSelectStreamSubmit = async (e) => {
    e.preventDefault();
    if (!departmentId || !profile?.id) return;
    setMsg('');
    setSubmitting(true);
    try {
      const res = await api.post(`/students/${profile.id}/select-stream`, {
        department_id: Number(departmentId),
      });

      const confirmKey = `stream_confirmed_${profile.id}_${profile.semester}_${profile.session_year || sessionInfo.current_session}`;
      localStorage.setItem(confirmKey, '1');
      setStreamConfirmedKey(confirmKey);

      setMsg(res.data?.message || 'Academic group and subjects saved! Welcome to your new class.');
      setDepartmentId('');
      await fetchStudentData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to save your group selection.');
    } finally {
      setSubmitting(false);
    }
  };

  // Enroll in a subject
  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!profile?.id || !selectedCourse) return;
    setMsg('');
    try {
      await api.post('/enrollments', {
        student_id: profile.id,
        course_id: Number(selectedCourse),
      });
      setMsg('Subject enrolled successfully!');
      setSelectedCourse('');
      fetchStudentData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Enrollment failed.');
    }
  };

  // Change student portal password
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
              color: '#2563eb',
              textTransform: 'uppercase',
            }}
          >
            Student Academic Portal • Session {sessionInfo.current_session} ({sessionInfo.current_term})
          </span>
          <h1
            className="student-topbar-title"
            style={{ color: BRAND_NAVY, fontSize: '18px', fontWeight: 700, margin: 0 }}
          >
            Higher Secondary School Tolti Kharmang
          </h1>
        </div>
      </div>

      <div
        className="student-topbar-actions"
        style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}
      >
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: BRAND_NAVY,
            background: '#eff6ff',
            padding: '6px 14px',
            borderRadius: '999px',
            border: '1px solid #dbeafe',
          }}
        >
          {profile?.user?.name || user?.name || 'Student'}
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

  // Download PDF + Print Buttons Strip for Report Card Header
  const renderReportActionButtons = () => (
    <div className="report-action-btns no-print" data-html2canvas-ignore="true">
      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={downloadingPdf}
        style={{
          background: '#10b981',
          color: '#ffffff',
          border: 'none',
          borderRadius: '10px',
          padding: '10px 16px',
          fontSize: '13.5px',
          fontWeight: 700,
          cursor: downloadingPdf ? 'wait' : 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.16)',
        }}
      >
        {downloadingPdf ? '⏳ Generating PDF...' : '⬇ Download PDF'}
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        style={{
          background: '#ffffff',
          color: BRAND_NAVY,
          border: 'none',
          borderRadius: '10px',
          padding: '10px 16px',
          fontSize: '13.5px',
          fontWeight: 700,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        🖨 Print
      </button>
    </div>
  );

  // Styled 5-Card Candidate Metadata Grid (Used in both Archived & Active Report Cards)
  const renderCandidateInfoGrid = ({ candidateName, regNo, rollNo, gradeNum, groupName }) => (
    <div className="candidate-profile-strip">
      <div className="candidate-info-card">
        <small>Candidate Name</small>
        <strong>{candidateName}</strong>
      </div>
      <div className="candidate-info-card">
        <small>Registration Number</small>
        <strong>{regNo || 'N/A'}</strong>
      </div>
      <div className="candidate-info-card">
        <small>Class Roll No</small>
        <strong>{rollNo}</strong>
      </div>
      <div className="candidate-info-card">
        <small>Class / Grade</small>
        <strong>Class {gradeNum}th</strong>
      </div>
      <div className="candidate-info-card">
        <small>Class / Subject Group</small>
        <strong>{groupName}</strong>
      </div>
    </div>
  );

  // Clean Digital DMC Verification Footer (No Clerk / Principal Signatures)
  const renderOfficialTranscriptFooter = () => (
    <>
      <div
        className="print-criteria-bar"
        style={{
          marginTop: '10px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          fontSize: '11.5px',
          color: '#475569',
          background: '#ffffff',
          padding: '8px 12px',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
        }}
      >
        <span>
          <strong>Passing Criteria:</strong> 25 / 75 Marks &nbsp;|&nbsp; 17 / 50 Marks
        </span>
        <span>
          <strong>Grading Scale:</strong> A+ (80%+) • A (70–79%) • B (60–69%) • C (50–59%) • D (33–49%) • F (&lt;33%)
        </span>
      </div>

      <div className="digital-dmc-footer-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-block',
              border: '1.5px solid #059669',
              color: '#059669',
              fontWeight: 800,
              fontSize: '11px',
              letterSpacing: '0.7px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: '#ecfdf5',
              textTransform: 'uppercase',
            }}
          >
            ✓ Digitally Verified DMC
          </span>
          <small style={{ fontSize: '11.5px', color: '#475569', fontWeight: 500 }}>
            System-generated official record • No physical signature required
          </small>
        </div>

        <small style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>
          Issued Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
        </small>
      </div>
    </>
  );

  if (loadingProfile) {
    return (
      <>
        {renderTopBar()}
        <div className="main-content">
          <div className="card" style={{ maxWidth: '540px', margin: '40px auto', textAlign: 'center' }}>
            <p className="sub" style={{ marginBottom: 0 }}>Loading student portal...</p>
          </div>
        </div>
      </>
    );
  }

  // SCREEN 1A: FIRST-TIME LOGIN PROFILE REGISTRATION FORM
  if (!profile) {
    return (
      <>
        {renderTopBar()}
        <div className="main-content">
          <div className="card" style={{ maxWidth: '560px', margin: '20px auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <img
                src="/tolti-school-logo.svg"
                alt="Higher Secondary School Tolti Kharmang"
                style={{ width: '70px', height: '70px', marginBottom: '10px' }}
              />
              <div style={{ marginBottom: '8px' }}>
                <span className="pill">Student Registration Form</span>
              </div>
              <h3 style={{ marginBottom: '4px', color: BRAND_NAVY }}>
                Higher Secondary School Tolti Kharmang
              </h3>
              <p className="sub" style={{ marginBottom: 0 }}>
                Enter your Full Name, Class / Subject Group, and Class Roll No to complete your record.
              </p>
            </div>

            {msg && <div className="info-banner">{msg}</div>}

            <form onSubmit={handleCreateProfile} className="stack" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  Class / Subject Group
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  required
                  style={{ width: '100%' }}
                >
                  <option value="">-- Select Class / Subject Group --</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  Class / Grade
                </label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  required
                  style={{ width: '100%' }}
                >
                  <option value="5">Class 5th</option>
                  <option value="6">Class 6th</option>
                  <option value="7">Class 7th</option>
                  <option value="8">Class 8th</option>
                  <option value="9">Class 9th</option>
                  <option value="10">Class 10th</option>
                  <option value="11">Class 11th</option>
                  <option value="12">Class 12th</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: BRAND_NAVY }}>
                  Class Roll No
                </label>
                <input
                  type="text"
                  placeholder="Enter your Class Roll No (e.g. 04)"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <button type="submit" className="btn-primary" disabled={submitting} style={{ padding: '12px' }}>
                {submitting ? 'Saving Details...' : 'Save & Continue to Student Portal'}
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }

  // ==================== SCREEN 1B: GROUP / STREAM SELECTION (AFTER 8th -> 9th OR 10th -> 11th PROMOTION) ====================
  const archivedRecords = profile.academic_archives || [];
  const isStreamSelectionGrade = Number(profile.semester) === 9 || Number(profile.semester) === 11;
  const currentDeptName = (profile.department?.name || '').toLowerCase();
  const hasAnyCurrentMarks = (profile.courses || []).some(
    (c) => c.pivot?.grade !== null && c.pivot?.grade !== undefined && c.pivot?.grade !== ''
  );
  const confirmKey = `stream_confirmed_${profile.id}_${profile.semester}_${profile.session_year || sessionInfo.current_session}`;
  const isAlreadyConfirmed =
    streamConfirmedKey === confirmKey || localStorage.getItem(confirmKey) === '1';

  const wasPromotedFromPrevGrade = archivedRecords.some(
    (arch) =>
      Number(arch.grade) === Number(profile.semester) - 1 &&
      (arch.final_status === 'PASS' || arch.final_status === 'PROMOTED')
  );

  const needsStreamSelection =
    isStreamSelectionGrade &&
    !hasAnyCurrentMarks &&
    !isAlreadyConfirmed &&
    (wasPromotedFromPrevGrade ||
      !profile.department_id ||
      currentDeptName.includes('pending') ||
      currentDeptName.includes('viii') ||
      currentDeptName.includes('8') ||
      (Number(profile.semester) === 11 &&
        (currentDeptName.includes('10') || currentDeptName.includes('x'))));

  if (needsStreamSelection) {
    const gradeStreams = departments.filter((d) => {
      const name = d.name.toLowerCase();
      if (name.includes('pending')) return false;
      if (Number(profile.semester) === 9) {
        return name.includes('9') || name.includes('ix');
      }
      if (Number(profile.semester) === 11) {
        return name.includes('11') || name.includes('xi') || name.includes('first year');
      }
      return true;
    });

    const displayStreams = gradeStreams.length > 0 ? gradeStreams : departments;

    return (
      <>
        {renderTopBar()}
        <div className="main-content">
          <div className="card" style={{ maxWidth: '600px', margin: '24px auto', borderTop: '5px solid #059669' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <span className="pill pill-green" style={{ marginBottom: '8px' }}>
                PROMOTED TO CLASS {profile.semester}TH • SESSION {sessionInfo.current_session}
              </span>
              <h3 style={{ marginBottom: '8px', color: BRAND_NAVY, fontSize: '20px' }}>
                {Number(profile.semester) === 9
                  ? 'Congratulations! You passed the 8th Exam. Now select your group:'
                  : `Congratulations, ${profile.user?.name}! Now select your Class 11th group:`}
              </h3>
              <p className="sub" style={{ marginBottom: 0 }}>
                Choose between <strong>Arts</strong>, <strong>Bio-Science</strong>, or <strong>Computer Science</strong>. Your subjects will be added automatically based on your selection.
              </p>
            </div>

            {msg && <div className="info-banner">{msg}</div>}

            <form onSubmit={handleSelectStreamSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="student-stream-grid">
                {displayStreams.map((d) => {
                  const isSelected = String(departmentId) === String(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDepartmentId(String(d.id))}
                      style={{
                        padding: '14px 12px',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #2563eb' : '1.5px solid #cbd5e1',
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        color: BRAND_NAVY,
                        fontWeight: 700,
                        fontSize: '14px',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting || !departmentId}
                style={{ padding: '12px' }}
              >
                {submitting
                  ? 'Saving Group & Subjects...'
                  : `Confirm Group & Add Subjects →`}
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }

  // ==================== CENTER VIEW 1: TWO MODERN NAVIGATION CARDS ====================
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
          <div style={{ textAlign: 'center', marginBottom: '28px', maxWidth: '680px' }}>
            <span className="pill" style={{ marginBottom: '8px' }}>
              Session {profile.session_year || sessionInfo.current_session} ({sessionInfo.current_term}) • {profile.department?.name} • Class {profile.semester}th • Roll No: {profile.roll_number}
            </span>
            <h2
              className="student-welcome-title"
              style={{ fontSize: '25px', fontWeight: 700, color: BRAND_NAVY, marginBottom: '6px' }}
            >
              Welcome, {profile.user?.name}
            </h2>
            <p className="sub" style={{ marginBottom: 0 }}>
              Select an option below to manage your account password or check your Mid-Term, Annual, and previous academic report cards.
            </p>
          </div>

          <div className="student-nav-grid">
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
              className="card student-nav-card"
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
                  Update your current portal password or view instructions if you forgot your login password.
                </p>
              </div>
              <div style={{ color: '#0284c7', fontWeight: 700, fontSize: '14px' }}>
                Open Security Settings →
              </div>
            </div>

            {/* CARD 2: VIEW MY ASSESSMENT */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setMsg('');
                setSelectedArchiveRecord(null);
                setActiveView('assessments');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setSelectedArchiveRecord(null);
                  setActiveView('assessments');
                }
              }}
              className="card student-nav-card"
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
                  📋
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: BRAND_NAVY, marginBottom: '8px' }}>
                  View My Assessment
                </h3>
                <p className="sub" style={{ fontSize: '13px', lineHeight: 1.5, marginBottom: '20px' }}>
                  Check your current {isMidTerm ? 'Mid-Term' : 'Annual / Final'} ({sessionInfo.current_session}–{sessionInfo.next_session}) marks and all archived report cards ({archivedRecords.length} saved).
                </p>
              </div>
              <div style={{ color: '#2563eb', fontWeight: 700, fontSize: '14px' }}>
                View Examinations &amp; History →
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ==================== CENTER VIEW 2: CHANGE / FORGOT PASSWORD ====================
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
              ← Back to Student Home
            </button>
          </div>

          <div className="card" style={{ borderTop: '5px solid #0284c7' }}>
            <h3 style={{ marginBottom: '4px', color: BRAND_NAVY }}>Change Portal Password</h3>
            <p className="sub" style={{ marginBottom: '16px' }}>
              Enter your current password and set a new secure password for your student account.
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
                If you have forgotten your current password, please provide your Registration Number (
                <strong>{profile.user?.registration_number || 'N/A'}</strong>) to the School Admin Office. The Admin can immediately generate a new reset password for your account.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ==================== CENTER VIEW 3: VIEW MY ASSESSMENT (CURRENT + ARCHIVED SESSIONS) ====================
  if (activeView === 'assessments') {
    const activeSessionRange = `${sessionInfo.current_session}–${sessionInfo.next_session}`;
    const currentExamHeading = isMidTerm
      ? `Mid-Term Examination ${activeSessionRange}`
      : `Annual / Final Examination ${activeSessionRange}`;

    return (
      <>
        {renderTopBar()}
        <div className="main-content" style={{ maxWidth: '780px' }}>
          <div style={{ marginBottom: '14px' }}>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setActiveView('home')}
            >
              ← Back to Student Home
            </button>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <div style={{ marginBottom: '18px' }}>
              <span className="pill" style={{ marginBottom: '6px' }}>
                ACTIVE EXAMINATION • {sessionInfo.current_term}
              </span>
              <h3 style={{ marginBottom: '4px', color: BRAND_NAVY }}>
                Academic Session {activeSessionRange} ({profile.department?.name})
              </h3>
              <p className="sub" style={{ marginBottom: 0 }}>
                Click below to open your live report card for the current {isMidTerm ? 'Mid-Term' : 'Annual / Final'} examination.
              </p>
            </div>

            <div
              role="button"
              tabIndex={0}
              className="student-assessment-card"
              onClick={() => {
                setSelectedArchiveRecord(null);
                setSelectedExamTitle(currentExamHeading);
                setActiveView('report');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setSelectedArchiveRecord(null);
                  setSelectedExamTitle(currentExamHeading);
                  setActiveView('report');
                }
              }}
              style={{
                border: `2px solid ${isMidTerm ? '#d97706' : '#2563eb'}`,
                background: '#f8fafc',
                borderRadius: '14px',
                padding: '20px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '14px',
                transition: 'transform 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <div style={{ maxWidth: '520px' }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                  <small
                    style={{
                      fontWeight: 700,
                      color: isMidTerm ? '#b45309' : '#2563eb',
                      textTransform: 'uppercase',
                    }}
                  >
                    Session {activeSessionRange} • Class {profile.semester}th
                  </small>
                  <span className={`pill ${isMidTerm ? 'pill-amber' : 'pill-green'}`}>
                    {isMidTerm ? 'Mid-Term Active' : 'Final Term Active'}
                  </span>
                </div>
                <h4 style={{ fontSize: '17px', color: BRAND_NAVY, marginBottom: '4px' }}>
                  Check {currentExamHeading}
                </h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                  Official subject-wise marks, passing marks, overall grade, status, and downloadable PDF report card.
                </p>
              </div>

              <span
                className="btn-primary"
                style={{ padding: '10px 16px', fontSize: '13px', whiteSpace: 'nowrap' }}
              >
                Open Report Card →
              </span>
            </div>
          </div>

          <div className="card" style={{ borderTop: '4px solid #7c3aed' }}>
            <div style={{ marginBottom: '16px' }}>
              <span className="pill pill-amber" style={{ marginBottom: '6px' }}>
                PERMANENT ACADEMIC RECORD
              </span>
              <h3 style={{ marginBottom: '4px', color: BRAND_NAVY }}>
                Archived Examinations &amp; Sessions History ({archivedRecords.length})
              </h3>
              <p className="sub" style={{ marginBottom: 0 }}>
                Your verified Mid-Term and Annual report cards remain permanently saved here.
              </p>
            </div>

            {archivedRecords.length === 0 ? (
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  borderRadius: '12px',
                  padding: '22px',
                  textAlign: 'center',
                }}
              >
                <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                  No archived examination records yet. Once Mid-Term or Annual examinations are completed by the School Admin, your verified report cards will appear here permanently.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {archivedRecords.map((arch) => {
                  const nextYr = Number(arch.session_year) + 1;
                  const sessionTitle = `${arch.session_year}–${nextYr}`;
                  const isArchMidTerm = (arch.exam_type || 'FINAL').toUpperCase() === 'MID-TERM';
                  const examLabel = isArchMidTerm
                    ? `Mid-Term Examination ${sessionTitle}`
                    : `Annual Examination ${sessionTitle}`;

                  return (
                    <div
                      key={arch.id}
                      role="button"
                      tabIndex={0}
                      className="student-assessment-card"
                      onClick={() => {
                        setSelectedArchiveRecord(arch);
                        setSelectedExamTitle(`Archived ${examLabel}`);
                        setActiveView('report');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setSelectedArchiveRecord(arch);
                          setSelectedExamTitle(`Archived ${examLabel}`);
                          setActiveView('report');
                        }
                      }}
                      style={{
                        border: '1.5px solid #cbd5e1',
                        background: '#ffffff',
                        borderRadius: '12px',
                        padding: '16px 18px',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        transition: 'border-color 0.15s ease, transform 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#7c3aed';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#cbd5e1';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          <span className={`pill ${isArchMidTerm ? 'pill-amber' : ''}`}>
                            {isArchMidTerm ? 'MID-TERM' : 'FINAL / ANNUAL'}
                          </span>
                          <strong style={{ fontSize: '15px', color: BRAND_NAVY }}>
                            {examLabel} — {arch.class_name} (Class {arch.grade}th)
                          </strong>
                          <span
                            className={`pill ${
                              arch.final_status === 'FAIL' ? 'pill-red' : 'pill-green'
                            }`}
                          >
                            {arch.final_status} • Grade {arch.overall_grade}
                          </span>
                        </div>
                        <small style={{ color: '#64748b', fontSize: '13px' }}>
                          Class Roll No: <strong>{arch.roll_number}</strong> • Marks:{' '}
                          <strong>
                            {arch.total_obtained} / {arch.grand_total} ({arch.percentage}%)
                          </strong>
                        </small>
                      </div>

                      <span className="btn-outline" style={{ fontSize: '13px' }}>
                        View Report Card →
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // ==================== CENTER VIEW 4A: ARCHIVED SESSION / MID-TERM REPORT CARD ====================
  if (selectedArchiveRecord) {
    const archRows = selectedArchiveRecord.subjects_snapshot || [];
    const archEnrichedRows = archRows.map((row) => {
      const total = Number(row.total || 75);
      const passMarks = getSubjectPassMarks(total);
      const hasMarks = row.obtained !== null && row.obtained !== undefined && row.obtained !== '';
      const obtained = hasMarks ? Number(row.obtained) : null;
      const isFail = hasMarks ? obtained < passMarks : row.status === 'FAIL';
      return {
        ...row,
        total,
        passMarks,
        hasMarks,
        obtained,
        isFail,
        computedStatus: !hasMarks ? row.status || 'N/A' : isFail ? 'FAIL' : 'PASS',
      };
    });

    const archFailedCount = archEnrichedRows.filter((r) => r.isFail).length;
    const archSummary = evaluateOverallResult(
      Number(selectedArchiveRecord.percentage || 0),
      archFailedCount
    );
    const isArchMidTerm = (selectedArchiveRecord.exam_type || 'FINAL').toUpperCase() === 'MID-TERM';

    return (
      <>
        {renderTopBar()}
        <div className="main-content">
          <div className="no-print" style={{ marginBottom: '14px' }}>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setSelectedArchiveRecord(null);
                setActiveView('assessments');
              }}
            >
              ← Back to Assessments
            </button>
          </div>

          <div ref={reportCardRef} className="card print-single-page-card">
            {/* Vibrant Full-Color Official Banner */}
            <div className="official-transcript-header">
              <div className="student-banner-info" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <img
                  src="/tolti-school-logo.svg"
                  alt="Higher Secondary School Tolti Kharmang Logo"
                  style={{
                    width: '66px',
                    height: '66px',
                    background: '#ffffff',
                    borderRadius: '50%',
                    padding: '4px',
                    border: '2px solid #fde68a',
                    objectFit: 'contain',
                    flexShrink: 0,
                  }}
                />
                <div>
                  <span className="official-school-kicker">
                    Higher Secondary School Tolti Kharmang • {isArchMidTerm ? 'Mid-Term Archive' : 'Annual Archive'}
                  </span>
                  <h2 className="official-exam-heading">
                    {selectedExamTitle}
                  </h2>
                  <small style={{ color: '#dbeafe', fontSize: '12px', fontWeight: 500 }}>
                    Verified Official Examination Transcript &amp; Detailed Marks Certificate
                  </small>
                </div>
              </div>
              {renderReportActionButtons()}
            </div>

            {renderCandidateInfoGrid({
              candidateName: profile.user?.name,
              regNo: profile.user?.registration_number,
              rollNo: selectedArchiveRecord.roll_number,
              gradeNum: selectedArchiveRecord.grade,
              groupName: selectedArchiveRecord.class_name,
            })}

            <div className="student-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Subject Code</th>
                    <th>Subject Title</th>
                    <th>Obtained Marks</th>
                    <th>Passing Marks</th>
                    <th>Total Marks</th>
                    <th>Result Status</th>
                  </tr>
                </thead>
                <tbody>
                  {archEnrichedRows.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                        No subject records found in this archived examination.
                      </td>
                    </tr>
                  ) : (
                    archEnrichedRows.map((row, idx) => (
                      <tr key={idx} style={row.isFail ? { backgroundColor: '#fef2f2' } : undefined}>
                        <td>
                          <strong style={row.isFail ? { color: '#dc2626' } : undefined}>{row.code}</strong>
                        </td>
                        <td style={row.isFail ? { color: '#dc2626', fontWeight: 600 } : undefined}>
                          {row.title}
                        </td>
                        <td>
                          <span className={`pill ${!row.hasMarks ? 'pill-amber' : row.isFail ? 'pill-red' : 'pill-green'}`}>
                            {row.hasMarks ? row.obtained : 'N/A'}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: '#475569', fontWeight: 600 }}>{row.passMarks}</span>
                        </td>
                        <td>
                          <strong>{row.total}</strong>
                        </td>
                        <td>
                          <strong style={{ color: !row.hasMarks ? '#64748b' : row.isFail ? '#dc2626' : '#059669' }}>
                            {row.computedStatus}
                          </strong>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div
              className="print-summary-box"
              style={{
                marginTop: '18px',
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div className="student-summary-grid">
                <div className="meta-item" style={{ background: '#ffffff' }}>
                  <small>Total Obtained Marks</small>
                  <strong>
                    {selectedArchiveRecord.total_obtained} / {selectedArchiveRecord.grand_total}
                  </strong>
                </div>
                <div className="meta-item" style={{ background: '#ffffff' }}>
                  <small>Percentage</small>
                  <strong>{selectedArchiveRecord.percentage}%</strong>
                </div>
                <div className="meta-item" style={{ background: '#ffffff' }}>
                  <small>Overall Grade</small>
                  <div>
                    <span className={`pill ${archSummary.badgeClass}`}>
                      Grade {selectedArchiveRecord.overall_grade}
                    </span>
                  </div>
                </div>
                <div className="meta-item" style={{ background: '#ffffff' }}>
                  <small>Examination Outcome</small>
                  <strong style={{ color: archSummary.statusColor }}>
                    {selectedArchiveRecord.final_status}
                  </strong>
                </div>
              </div>

              <div
                className="print-remark-note"
                style={{
                  background: '#ffffff',
                  borderLeft: `4px solid ${archSummary.borderColor}`,
                  padding: '10px 12px',
                  borderRadius: '8px',
                }}
              >
                <small
                  style={{
                    display: 'block',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#64748b',
                    marginBottom: '3px',
                  }}
                >
                  Academic Remarks &amp; Evaluation Note
                </small>
                <strong style={{ fontSize: '13px', color: BRAND_NAVY }}>
                  This is a valid Report Card issued from the Official Higher Secondary School Tolti Kharmang. No further verification needed.
                </strong>
              </div>

              {renderOfficialTranscriptFooter()}
            </div>
          </div>
        </div>
      </>
    );
  }

  // ==================== CENTER VIEW 4B: CURRENT SESSION OFFICIAL REPORT CARD ====================
  const enrolledCourses = profile.courses || [];
  const availableCourses = allCourses.filter(
    (c) =>
      Number(c.department_id) === Number(profile.department_id) &&
      !enrolledCourses.some((enrolled) => enrolled.id === c.id)
  );

  // Calculate Marks Totals, Passing Marks, Percentage, Grade, and Remarks
  const evaluatedRows = enrolledCourses.map((c) => {
    const rawVal = c.pivot?.grade;
    const hasMarks =
      rawVal !== null &&
      rawVal !== undefined &&
      rawVal !== '' &&
      !Number.isNaN(Number(rawVal));
    const obtained = hasMarks ? Number(rawVal) : null;
    const total = getSubjectTotalMarks(c, profile.semester, profile.department?.name);
    const passMarks = getSubjectPassMarks(total);
    const isFail = hasMarks && obtained < passMarks;

    return {
      course: c,
      hasMarks,
      obtained,
      passMarks,
      total,
      isFail,
    };
  });

  const allSubjectsMarked =
    evaluatedRows.length > 0 && evaluatedRows.every((row) => row.hasMarks);

  const totalObtainedMarks = evaluatedRows.reduce(
    (sum, row) => sum + (row.hasMarks ? row.obtained : 0),
    0
  );
  const grandTotalMarks = evaluatedRows.reduce((sum, row) => sum + row.total, 0);
  const percentage =
    grandTotalMarks > 0 ? Number(((totalObtainedMarks / grandTotalMarks) * 100).toFixed(2)) : 0;
  const failedCount = evaluatedRows.filter((row) => row.isFail).length;
  const overallSummary = evaluateOverallResult(percentage, failedCount);

  return (
    <>
      {renderTopBar()}
      <div className="main-content">
        <div className="no-print" style={{ marginBottom: '14px' }}>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setActiveView('assessments')}
          >
            ← Back to Assessments
          </button>
        </div>

        <div ref={reportCardRef} className="card print-single-page-card">
          {/* Vibrant Full-Color Official Report Card Banner */}
          <div className="official-transcript-header">
            <div className="student-banner-info" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <img
                src="/tolti-school-logo.svg"
                alt="Higher Secondary School Tolti Kharmang Logo"
                style={{
                  width: '66px',
                  height: '66px',
                  background: '#ffffff',
                  borderRadius: '50%',
                  padding: '4px',
                  border: '2px solid #fde68a',
                  objectFit: 'contain',
                  flexShrink: 0,
                }}
              />
              <div>
                <span className="official-school-kicker">
                  Higher Secondary School Tolti Kharmang • {sessionInfo.current_term}
                </span>
                <h2 className="official-exam-heading">
                  {selectedExamTitle}
                </h2>
                <small style={{ color: '#dbeafe', fontSize: '12px', fontWeight: 500 }}>
                  Official Academic Performance &amp; Detailed Marks Certificate
                </small>
              </div>
            </div>
            {renderReportActionButtons()}
          </div>

          {/* Styled 5-Card Student Metadata Grid */}
          {renderCandidateInfoGrid({
            candidateName: profile.user?.name,
            regNo: profile.user?.registration_number,
            rollNo: profile.roll_number,
            gradeNum: profile.semester,
            groupName: profile.department?.name,
          })}

          {msg && <div className="info-banner no-print">{msg}</div>}

          {/* Subject Registration Form */}
          <form onSubmit={handleEnroll} className="row-form no-print" style={{ marginBottom: '20px' }}>
            <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} required>
              <option value="">
                {availableCourses.length === 0
                  ? 'All subjects in your class are registered'
                  : `Select a ${profile.department?.name} Subject to Enroll...`}
              </option>
              {availableCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.code}) — {c.department?.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary" disabled={availableCourses.length === 0}>
              + Register Subject
            </button>
          </form>

          {/* Marks Table: Obtained Marks, Passing Marks & Total Marks */}
          <div className="student-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Subject Title</th>
                  <th>Obtained Marks</th>
                  <th>Passing Marks</th>
                  <th>Total Marks</th>
                  <th>Result Status</th>
                </tr>
              </thead>
              <tbody>
                {evaluatedRows.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                      No subjects enrolled yet. Select a subject above to register.
                    </td>
                  </tr>
                ) : (
                  evaluatedRows.map(({ course: c, hasMarks, obtained, passMarks, total, isFail }) => (
                    <tr
                      key={c.id}
                      style={isFail ? { backgroundColor: '#fef2f2' } : undefined}
                    >
                      <td>
                        <strong style={isFail ? { color: '#dc2626' } : undefined}>{c.code}</strong>
                      </td>
                      <td style={isFail ? { color: '#dc2626', fontWeight: 600 } : undefined}>
                        {c.title}
                      </td>
                      <td>
                        <span
                          className={`pill ${
                            !hasMarks ? 'pill-amber' : isFail ? 'pill-red' : 'pill-green'
                          }`}
                        >
                          {hasMarks ? obtained : 'Awaiting Result'}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: '#475569', fontWeight: 600 }}>{passMarks}</span>
                      </td>
                      <td>
                        <strong>{total}</strong>
                      </td>
                      <td>
                        <strong
                          style={{
                            color: !hasMarks ? '#64748b' : isFail ? '#dc2626' : '#059669',
                          }}
                        >
                          {!hasMarks ? 'Enrolled' : isFail ? 'FAIL' : 'PASS'}
                        </strong>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* AUTOMATIC SUMMARY: TOTAL MARKS, PERCENTAGE, OVERALL GRADE & OFFICIAL VERIFICATION NOTE */}
          {evaluatedRows.length > 0 && (
            <div
              className="print-summary-box"
              style={{
                marginTop: '18px',
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              {!allSubjectsMarked ? (
                <p style={{ margin: 0, color: '#475569', fontSize: '14px', fontWeight: 600 }}>
                  Final Total Marks, Percentage, Overall Grade, and Remarks will be generated automatically once marks for all {evaluatedRows.length} enrolled subjects are uploaded.
                </p>
              ) : (
                <div>
                  <div className="student-summary-grid">
                    <div className="meta-item" style={{ background: '#ffffff' }}>
                      <small>Total Obtained Marks</small>
                      <strong>
                        {totalObtainedMarks} / {grandTotalMarks}
                      </strong>
                    </div>
                    <div className="meta-item" style={{ background: '#ffffff' }}>
                      <small>Percentage</small>
                      <strong>{percentage}%</strong>
                    </div>
                    <div className="meta-item" style={{ background: '#ffffff' }}>
                      <small>Overall Grade</small>
                      <div>
                        <span className={`pill ${overallSummary.badgeClass}`}>
                          Grade {overallSummary.grade}
                        </span>
                      </div>
                    </div>
                    <div className="meta-item" style={{ background: '#ffffff' }}>
                      <small>{isMidTerm ? 'Mid-Term Result' : 'Final Result'}</small>
                      <strong style={{ color: overallSummary.statusColor }}>
                        {isMidTerm && overallSummary.status === 'PROMOTED'
                          ? 'PASS (1 FAIL)'
                          : overallSummary.status}
                      </strong>
                    </div>
                  </div>

                  {/* Official Verification Note */}
                  <div
                    className="print-remark-note"
                    style={{
                      background: '#ffffff',
                      borderLeft: `4px solid ${overallSummary.borderColor}`,
                      padding: '10px 12px',
                      borderRadius: '8px',
                    }}
                  >
                    <small
                      style={{
                        display: 'block',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: '#64748b',
                        marginBottom: '3px',
                      }}
                    >
                      Academic Remarks &amp; Evaluation Note
                    </small>
                    <strong style={{ fontSize: '13px', color: BRAND_NAVY }}>
                      This is a valid Report Card issued from the Official Higher Secondary School Tolti Kharmang. No further verification needed.
                    </strong>
                  </div>

                  {renderOfficialTranscriptFooter()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}