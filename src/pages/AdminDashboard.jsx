import { useEffect, useState } from 'react';
import api from '../api/axios';
const AI_BASE_URL =
  import.meta.env.VITE_AI_SERVICE_URL || 'http://127.0.0.1:8001';

function generateDefaultStudentPassword() {
  return '@HSSTK';
}

function generateRandomPassword() {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `HSK-${randomNum}`;
}

export default function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('students');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [pendingAccounts, setPendingAccounts] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [msg, setMsg] = useState('');

  // Students Directory Active Card Selector ('issue' | 'import' | 'records' | null)
  const [studentDirectoryPanel, setStudentDirectoryPanel] = useState(null);

  // Custom Brand-Themed Confirmation Dialog State (Replaces browser window.confirm)
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Dynamic Academic Session, Term (MID-TERM / FINAL) & Rollover states
  const [sessionInfo, setSessionInfo] = useState({
    current_session: '2026',
    next_session: '2027',
    current_term: 'MID-TERM',
    next_term: 'FINAL',
  });
  const [csvFile, setCsvFile] = useState(null);
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const [rolloverPreview, setRolloverPreview] = useState(null);
  const [loadingRollover, setLoadingRollover] = useState(false);
  const [executingRollover, setExecutingRollover] = useState(false);

  // Two-Step Security Modal states (Step 1: Warning -> Step 2: Admin Password)
  const [rolloverModalStep, setRolloverModalStep] = useState(0); // 0 = closed, 1 = warning, 2 = password
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [rolloverModalError, setRolloverModalError] = useState('');

  // Issue Student Credentials states (Single Admission)
  const [regNumber, setRegNumber] = useState('');
  const [regPassword, setRegPassword] = useState('@HSSTK');
  const [regStudentName, setRegStudentName] = useState('');
  const [editingPendingAccount, setEditingPendingAccount] = useState(null);

  // Issue Teacher Credentials states
  const [teacherName, setTeacherName] = useState('');
  const [teacherAuthNo, setTeacherAuthNo] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [editingTeacher, setEditingTeacher] = useState(null);

  // Notice Board Management states
  const [noticeTag, setNoticeTag] = useState('EXAMINATION');
  const [noticeDateLabel, setNoticeDateLabel] = useState('Session 2026–2027');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDetail, setNoticeDetail] = useState('');
  const [noticeLinkUrl, setNoticeLinkUrl] = useState('');

  // Dashboard Overview Search states
  const [overviewGroupInput, setOverviewGroupInput] = useState('');
  const [appliedOverviewGroup, setAppliedOverviewGroup] = useState('');

  // Students Directory Search states
  const [searchInput, setSearchInput] = useState('');
  const [groupInput, setGroupInput] = useState('');
  const [hasSearchedDirectory, setHasSearchedDirectory] = useState(false);
  const [directoryResults, setDirectoryResults] = useState([]);
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [assignCourseId, setAssignCourseId] = useState('');

  // Admin Reset Password state
  const [studentNewPassword, setStudentNewPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);

  // Enrollment Edit state (Subject replacement only — marks are restricted to Teachers)
  const [editingEnrollment, setEditingEnrollment] = useState(null);

  // Add Form states
  const [streamName, setStreamName] = useState('');
  const [streamCode, setStreamCode] = useState('');
  const [subjectTitle, setSubjectTitle] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectDeptId, setSubjectDeptId] = useState('');
  const [subjectTeacherId, setSubjectTeacherId] = useState('');

  // Edit States
  const [editingStream, setEditingStream] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  const allGrades = [5, 6, 7, 8, 9, 10, 11, 12];

  const handleSelectTab = (tabName) => {
    setActiveTab(tabName);
    setMsg('');
    setMobileMenuOpen(false);
  };

  const openConfirmDialog = ({
    badge = 'CONFIRM ACTION',
    title,
    message,
    confirmText = 'Yes, Delete',
    variant = 'danger',
    onConfirm,
  }) => {
    setConfirmDialog({ badge, title, message, confirmText, variant, onConfirm });
  };

  const loadData = async () => {
    try {
      const [deptRes, courseRes, studRes, pendingRes, teacherRes, noticeRes, sessRes] = await Promise.all([
        api.get('/departments'),
        api.get('/courses'),
        api.get('/students'),
        api.get('/pending-students').catch(() => ({ data: [] })),
        api.get('/admin/teachers').catch(() => ({ data: [] })),
        api.get('/notices').catch(() => ({ data: [] })),
        api.get('/admin/session-info').catch(() => ({
          data: { current_session: '2026', next_session: '2027', current_term: 'MID-TERM', next_term: 'FINAL' },
        })),
      ]);
      setDepartments(deptRes.data);
      setCourses(courseRes.data.data || courseRes.data);
      setStudents(studRes.data.data || studRes.data);
      setPendingAccounts(pendingRes.data || []);
      setTeachers(teacherRes.data || []);
      setNotices(noticeRes.data || []);

      const activeSess = {
        current_session: '2026',
        next_session: '2027',
        current_term: 'MID-TERM',
        next_term: 'FINAL',
        ...(sessRes.data || {}),
      };
      setSessionInfo(activeSess);
      setNoticeDateLabel(`Session ${activeSess.current_session}–${activeSess.next_session}`);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error loading school data.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const isMidTerm = (sessionInfo.current_term || 'MID-TERM').toUpperCase() === 'MID-TERM';

  // Download Sample CSV Template for Excel Bulk Import
  const handleDownloadCsvTemplate = () => {
    const fallbackClasses = [
      { name: 'Class (VIII)' },
      { name: 'Bio-Science(Grate-09)' },
      { name: 'CS(Grate-09)' },
      { name: 'Arts(Grate-09)' },
    ];

    const sampleClasses = [0, 1, 2, 3].map((idx) =>
      departments[idx] ? departments[idx] : fallbackClasses[idx]
    );

    const names = ['Ali Raza', 'Sara Batool', 'Hassan Ali', 'Zainab Bibi'];
    const yrShort = String(sessionInfo.current_session).slice(-2);

    const rows = sampleClasses.map((dept, index) => {
      const seq = String(index + 1).padStart(4, '0');
      const studentName = names[index];
      const gradeMatch = dept.name.match(/\b(5|6|7|8|9|10|11|12)\b/) || dept.name.match(/0?(5|6|7|8|9|10|11|12)/);
      const grade = dept.name.includes('VIII') ? 8 : gradeMatch ? Number(gradeMatch[1]) : 9;

      return `REG-${yrShort}-${seq},1,${studentName},${dept.name},${grade},@HSSTK`;
    });

    const csvContent = ['registration_no,roll_no,full_name,class_name,grade,password', ...rows].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `students_import_session_${sessionInfo.current_session}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Upload CSV / Excel Sheet
  const handleBulkCsvUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) return;
    setMsg('');
    setUploadingCsv(true);
    try {
      const formData = new FormData();
      formData.append('file', csvFile);
      const res = await api.post('/admin/students/bulk-import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const skippedText =
        res.data.skipped && res.data.skipped.length > 0
          ? ` | Skipped (${res.data.skipped.length}): ${res.data.skipped.slice(0, 3).join('; ')}`
          : '';
      setMsg(`${res.data.message}${skippedText}`);
      setCsvFile(null);
      e.target.reset();
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Bulk CSV import failed.');
    } finally {
      setUploadingCsv(false);
    }
  };

  // Preview Mid-Term or Next Session Promotion Plan
  const handlePreviewAiRollover = async () => {
    setMsg('');
    setLoadingRollover(true);
    try {
      const res = await fetch(`${AI_BASE_URL}/ai/preview-rollover`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Evaluation Service error');
      setRolloverPreview(data);
      if (data.current_term) {
        setSessionInfo((prev) => ({
          ...prev,
          current_session: data.current_session || prev.current_session,
          next_session: data.next_session || prev.next_session,
          current_term: data.current_term,
          next_term: data.current_term === 'MID-TERM' ? 'FINAL' : 'MID-TERM',
        }));
      }
    } catch (err) {
      setMsg(`Evaluation Service Error: ${err.message}. Make sure uvicorn is running on port 8001.`);
    } finally {
      setLoadingRollover(false);
    }
  };

  // Step 1: Open Warning Modal
  const handleOpenRolloverWarning = () => {
    setRolloverModalError('');
    setAdminConfirmPassword('');
    setRolloverModalStep(1);
  };

  // Step 2: Verify Admin Password via Laravel, then Execute Mid-Term Close OR Final Session Rollover
  const handleConfirmPasswordAndRollover = async (e) => {
    e.preventDefault();
    if (!adminConfirmPassword.trim()) return;

    setRolloverModalError('');
    setExecutingRollover(true);

    try {
      await api.post('/admin/verify-password', {
        password: adminConfirmPassword,
      });

  const endpoint = isMidTerm
     ?  `${AI_BASE_URL}/ai/complete-midterm`
     : `${AI_BASE_URL}/ai/execute-rollover`;

      const res = await fetch(endpoint, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Action failed');

      if (isMidTerm) {
        setMsg(
          `${data.message} (Cleared Mid-Term: ${data.passed_count}, Academic Warning: ${data.warning_count})`
        );
      } else {
        setMsg(
          `${data.message} (Promoted: ${data.promoted_count}, Retained: ${data.retained_count}, Graduated: ${data.graduated_count})`
        );
      }

      setRolloverModalStep(0);
      setAdminConfirmPassword('');
      setRolloverPreview(null);
      setSelectedStudentDetail(null);
      setHasSearchedDirectory(false);
      await loadData();
    } catch (err) {
      const errText =
        err.response?.data?.message || err.message || 'Verification or rollover failed.';
      setRolloverModalError(errText);
    } finally {
      setExecutingRollover(false);
    }
  };

  // Admin: Publish Notice / Date Sheet to Home Page
  const handleCreateNotice = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/admin/notices', {
        tag: noticeTag,
        date_label: noticeDateLabel.trim(),
        title: noticeTitle.trim(),
        detail: noticeDetail.trim(),
        link_url: noticeLinkUrl.trim() || undefined,
      });
      setMsg(res.data.message);
      setNoticeTitle('');
      setNoticeDetail('');
      setNoticeLinkUrl('');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to publish notice.');
    }
  };

  const handleDeleteNotice = (id, title) => {
    openConfirmDialog({
      badge: 'DELETE NOTICE',
      title: 'Remove Notice from Home Page?',
      message: `Are you sure you want to delete "${title || 'this notice'}"? It will immediately be removed from the public Home Page Notice Board.`,
      confirmText: 'Delete Notice',
      variant: 'danger',
      onConfirm: async () => {
        setMsg('');
        try {
          const res = await api.delete(`/admin/notices/${id}`);
          setMsg(res.data.message);
          loadData();
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to delete notice.');
        }
      },
    });
  };

  const handleCreateStudentCredentials = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/admin/create-student-account', {
        name: regStudentName.trim() || undefined,
        registration_number: regNumber.trim() || undefined,
        password: regPassword || '@HSSTK',
      });
      setMsg(res.data.message);
      setRegNumber('');
      setRegPassword('@HSSTK');
      setRegStudentName('');
      loadData();
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to create student credentials.';
      setMsg(errMsg);
    }
  };

  const handleUpdatePendingStudent = async (e) => {
    e.preventDefault();
    if (!editingPendingAccount) return;
    setMsg('');
    try {
      const res = await api.put(`/admin/pending-students/${editingPendingAccount.id}`, {
        name: editingPendingAccount.name?.trim() || undefined,
        registration_number: editingPendingAccount.registration_number.trim(),
        password: editingPendingAccount.password?.trim() || undefined,
      });
      setMsg(res.data.message);
      setEditingPendingAccount(null);
      loadData();
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to update issued student account.';
      setMsg(errMsg);
    }
  };

  const handleDeletePendingStudent = (accountId, regLabel) => {
    openConfirmDialog({
      badge: 'REVOKE CREDENTIALS',
      title: 'Delete Issued Student Account?',
      message: `Permanently delete issued credentials for "${regLabel}"? The student will no longer be able to log in with this Registration Number.`,
      confirmText: 'Delete Account',
      variant: 'danger',
      onConfirm: async () => {
        setMsg('');
        try {
          const res = await api.delete(`/admin/pending-students/${accountId}`);
          setMsg(res.data.message);
          if (editingPendingAccount?.id === accountId) {
            setEditingPendingAccount(null);
          }
          loadData();
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to delete issued student account.');
        }
      },
    });
  };

  const handleResetStudentPassword = async (e) => {
    e.preventDefault();
    const userId = selectedStudentDetail?.user?.id || selectedStudentDetail?.user_id;
    if (!userId || !studentNewPassword.trim()) return;

    setMsg('');
    setResettingPassword(true);
    try {
      const res = await api.post(`/admin/users/${userId}/reset-password`, {
        new_password: studentNewPassword.trim(),
      });
      setMsg(res.data.message);
      setStudentNewPassword('');
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to reset student password.';
      setMsg(errMsg);
    } finally {
      setResettingPassword(false);
    }
  };

  const handleCreateTeacherCredentials = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/admin/create-teacher-account', {
        name: teacherName.trim(),
        authorization_number: teacherAuthNo.trim(),
        password: teacherPassword,
      });
      setMsg(res.data.message);
      setTeacherName('');
      setTeacherAuthNo('');
      setTeacherPassword('');
      loadData();
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to issue teacher credentials.';
      setMsg(errMsg);
    }
  };

  const handleUpdateTeacher = async (e) => {
    e.preventDefault();
    if (!editingTeacher) return;
    setMsg('');
    try {
      const newPass = editingTeacher.password?.trim();
      const res = await api.put(`/admin/teachers/${editingTeacher.id}`, {
        name: editingTeacher.name.trim(),
        authorization_number: editingTeacher.authorization_number.trim(),
        password: newPass || undefined,
      });
      const successMsg = newPass
        ? `${res.data.message} — New Password: ${newPass}`
        : res.data.message;
      setMsg(successMsg);
      setEditingTeacher(null);
      loadData();
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to update teacher credentials.';
      setMsg(errMsg);
    }
  };

  const handleToggleTeacherAuthorization = (teacher) => {
    const isCurrentlyAuthorized = teacher.is_authorized !== false;
    const actionLabel = isCurrentlyAuthorized ? 'Unauthorize' : 'Authorize';

    openConfirmDialog({
      badge: 'TEACHER PORTAL ACCESS',
      title: `${actionLabel} "${teacher.name}"?`,
      message: isCurrentlyAuthorized
        ? `Revoke portal login access for "${teacher.name}"? They will not be able to sign in or upload marks until re-authorized.`
        : `Restore portal login access for "${teacher.name}" so they can sign in and upload marks for assigned subjects?`,
      confirmText: `Yes, ${actionLabel}`,
      variant: isCurrentlyAuthorized ? 'danger' : 'primary',
      onConfirm: async () => {
        setMsg('');
        try {
          const res = await api.patch(`/admin/teachers/${teacher.id}/toggle-authorization`);
          setMsg(res.data.message);
          loadData();
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to update teacher authorization status.');
        }
      },
    });
  };

  const handleViewStudentDetails = async (studentId) => {
    try {
      const detailRes = await api.get(`/students/${studentId}`);
      setSelectedStudentDetail(detailRes.data);
      setAssignCourseId('');
      setEditingEnrollment(null);
      setStudentNewPassword('');
    } catch {
      setMsg('Could not load student details.');
    }
  };

  const handleOverviewSearch = (e) => {
    e.preventDefault();
    if (!overviewGroupInput) {
      setAppliedOverviewGroup('');
      return;
    }
    setAppliedOverviewGroup(overviewGroupInput);
  };

  const handleOverviewReset = () => {
    setOverviewGroupInput('');
    setAppliedOverviewGroup('');
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setSelectedStudentDetail(null);

    const q = searchInput.trim().toLowerCase();

    if (!q && !groupInput) {
      setHasSearchedDirectory(false);
      setDirectoryResults([]);
      setMsg('Please enter a Class Roll No / Name or select a specific Class, then click Search.');
      return;
    }

    const matched = students.filter((s) => {
      const matchesText =
        !q ||
        s.roll_number?.toLowerCase().includes(q) ||
        s.user?.name?.toLowerCase().includes(q) ||
        s.user?.registration_number?.toLowerCase().includes(q) ||
        s.user?.email?.toLowerCase().includes(q);
      const matchesGroup = !groupInput || String(s.department_id) === String(groupInput);
      return matchesText && matchesGroup;
    });

    setHasSearchedDirectory(true);
    setDirectoryResults(matched);

    if (matched.length === 1) {
      await handleViewStudentDetails(matched[0].id);
    }
  };

  const handleResetSearch = () => {
    setSearchInput('');
    setGroupInput('');
    setHasSearchedDirectory(false);
    setDirectoryResults([]);
    setSelectedStudentDetail(null);
    setEditingEnrollment(null);
    setStudentNewPassword('');
    setMsg('');
  };

  const handleAssignSubjectToStudent = async (e) => {
    e.preventDefault();
    if (!assignCourseId || !selectedStudentDetail) return;

    try {
      await api.post('/enrollments', {
        student_id: selectedStudentDetail.id,
        course_id: Number(assignCourseId),
      });
      setMsg('Subject assigned to student!');
      await handleViewStudentDetails(selectedStudentDetail.id);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to assign subject.');
    }
  };

  // Admin updates only the enrolled subject (course_id) — marks are restricted to assigned Teachers
  const handleUpdateEnrollment = async (e) => {
    e.preventDefault();
    if (!editingEnrollment) return;

    try {
      await api.put(`/enrollments/${editingEnrollment.enrollmentId}`, {
        course_id: Number(editingEnrollment.courseId),
      });
      setMsg('Student enrolled subject updated!');
      setEditingEnrollment(null);
      await handleViewStudentDetails(selectedStudentDetail.id);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update enrolled subject.');
    }
  };

  const handleDeleteEnrollment = (enrollmentId, title) => {
    openConfirmDialog({
      badge: 'REMOVE SUBJECT',
      title: `Remove "${title}"?`,
      message: `Are you sure you want to remove "${title}" from ${selectedStudentDetail?.user?.name || "this student"}'s enrolled subjects?`,
      confirmText: 'Remove Subject',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.delete(`/enrollments/${enrollmentId}`);
          setMsg('Subject removed from student record!');
          await handleViewStudentDetails(selectedStudentDetail.id);
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to remove subject.');
        }
      },
    });
  };

  const handleCreateStream = async (e) => {
    e.preventDefault();
    try {
      await api.post('/departments', { name: streamName, code: streamCode });
      setStreamName('');
      setStreamCode('');
      setMsg('Class / Subject Group added!');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to add Class / Subject Group.');
    }
  };

  const handleUpdateStream = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/departments/${editingStream.id}`, {
        name: editingStream.name,
        code: editingStream.code,
      });
      setEditingStream(null);
      setMsg('Class / Subject Group updated!');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update Class / Subject Group.');
    }
  };

  const handleDeleteStream = (dept) => {
    openConfirmDialog({
      badge: 'DELETE CLASS',
      title: `Delete "${dept.name}"?`,
      message: `Are you sure you want to permanently delete "${dept.name}" (${dept.code})? Make sure no active students or subjects depend on this class.`,
      confirmText: 'Delete Class',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.delete(`/departments/${dept.id}`);
          setMsg('Class / Subject Group deleted!');
          loadData();
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to delete Class / Subject Group.');
        }
      },
    });
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/courses', {
        department_id: subjectDeptId,
        teacher_id: subjectTeacherId ? Number(subjectTeacherId) : null,
        title: subjectTitle,
        code: subjectCode,
        credit_hours: 4,
      });
      setSubjectTitle('');
      setSubjectCode('');
      setSubjectTeacherId('');
      setMsg('Subject added!');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to add subject.');
    }
  };

  const handleUpdateSubject = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/courses/${editingSubject.id}`, {
        department_id: Number(editingSubject.department_id),
        teacher_id: editingSubject.teacher_id ? Number(editingSubject.teacher_id) : null,
        title: editingSubject.title,
        code: editingSubject.code,
      });
      setEditingSubject(null);
      setMsg('Subject updated!');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update subject.');
    }
  };

  const handleDeleteSubject = (course) => {
    openConfirmDialog({
      badge: 'DELETE SUBJECT',
      title: `Delete "${course.title}"?`,
      message: `Are you sure you want to delete "${course.title}" (${course.code}) from ${course.department?.name || 'this class'}?`,
      confirmText: 'Delete Subject',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.delete(`/courses/${course.id}`);
          setMsg('Subject deleted!');
          loadData();
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to delete subject.');
        }
      },
    });
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/students/${editingStudent.id}`, {
        department_id: Number(editingStudent.department_id),
        roll_number: editingStudent.roll_number,
        semester: Number(editingStudent.semester),
      });
      setEditingStudent(null);
      setMsg('Student record updated!');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update student.');
    }
  };

  const handleDeleteStudent = (student) => {
    openConfirmDialog({
      badge: 'DELETE STUDENT RECORD',
      title: `Delete "${student.user?.name || 'Student'}"?`,
      message: `Permanently delete this student's record (Roll No: ${student.roll_number}) and portal login? This action cannot be undone.`,
      confirmText: 'Permanently Delete',
      variant: 'danger',
      onConfirm: async () => {
        try {
          const res = await api.delete(`/students/${student.id}`);
          setMsg(res.data?.message || 'Student record and portal login removed!');
          if (selectedStudentDetail?.id === student.id) setSelectedStudentDetail(null);
          setDirectoryResults((prev) => prev.filter((s) => s.id !== student.id));
          loadData();
        } catch (err) {
          setMsg(err.response?.data?.message || 'Failed to remove student.');
        }
      },
    });
  };

  const overviewStudents = appliedOverviewGroup
    ? students.filter((s) => String(s.department_id) === String(appliedOverviewGroup))
    : [];

  const availableSubjectsForStudent = selectedStudentDetail
    ? courses.filter(
        (c) =>
          Number(c.department_id) === Number(selectedStudentDetail.department_id) &&
          !selectedStudentDetail.courses?.some((enrolled) => enrolled.id === c.id)
      )
    : [];

  const tabTitles = {
    overview: 'Dashboard Overview',
    students: 'Registered Students Directory',
    teachers: 'Faculty & Teachers Management',
    streams: 'Management of ALL Classes',
    subjects: 'All Subjects (Grade 5th – 12th)',
    notices: 'Home Page Notice Board & Date Sheets',
    rollover: isMidTerm
      ? `Mid-Term Examination Analyzer & Closing (Session ${sessionInfo.current_session})`
      : `Final Session Rollover (${sessionInfo.current_session} → ${sessionInfo.next_session})`,
  };

  const actionBtnBase = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '5px 11px',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '7px',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    lineHeight: 1.2,
  };

  const yrShortPlaceholder = String(sessionInfo.current_session).slice(-2);

  return (
    <div className="admin-shell">
      <style>{`
        .admin-mobile-toggle {
          display: none;
          background: rgba(255, 255, 255, 0.14);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: #ffffff;
          border-radius: 10px;
          padding: 8px 13px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          flex-shrink: 0;
        }
        .admin-nav-panel {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
        }
        .admin-selector-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }
        .admin-table-wrap {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .admin-table-wrap table {
          min-width: 600px;
        }
        .admin-input-wide {
          min-width: 240px;
        }
        .admin-input-xl {
          min-width: 300px;
        }
        .admin-notice-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding: 14px 18px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }
        @media (max-width: 900px) {
          .admin-mobile-toggle {
            display: inline-flex;
            align-items: center;
            gap: 6px;
          }
          .sidebar-brand {
            margin-bottom: 0 !important;
            padding-bottom: 0 !important;
            border-bottom: none !important;
            justify-content: space-between;
          }
          .admin-nav-panel {
            display: none;
            margin-top: 14px;
            padding-top: 14px;
            border-top: 1px solid rgba(255, 255, 255, 0.14);
            gap: 14px;
          }
          .admin-nav-panel.is-open {
            display: flex;
          }
        }
        @media (max-width: 768px) {
          .admin-input-wide,
          .admin-input-xl {
            min-width: 0 !important;
            width: 100%;
          }
          .admin-notice-item {
            flex-direction: column;
            align-items: stretch;
          }
          .admin-notice-item button {
            align-self: flex-start;
          }
        }
        @media (max-width: 540px) {
          .admin-selector-grid {
            grid-template-columns: 1fr;
          }
          .admin-modal-actions {
            flex-direction: column-reverse;
            width: 100%;
          }
          .admin-modal-actions button {
            width: 100%;
          }
        }
      `}</style>

      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <img src="/tolti-school-logo.svg" alt="School Logo" />
            <div>
              <strong style={{ fontSize: '14px', display: 'block', lineHeight: 1.3 }}>
                Higher Secondary School Tolti Kharmang
              </strong>
              <small style={{ color: '#93c5fd', fontSize: '11px' }}>Admin Control Panel</small>
            </div>
          </div>

          <button
            type="button"
            className="admin-mobile-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle Admin Navigation"
          >
            {mobileMenuOpen ? '✕ Close' : '☰ Menu'}
          </button>
        </div>

        <div className={`admin-nav-panel ${mobileMenuOpen ? 'is-open' : ''}`}>
          <nav className="sidebar-nav">
            <button
              type="button"
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => handleSelectTab('overview')}
            >
              <span>Dashboard Overview</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
              onClick={() => handleSelectTab('students')}
            >
              <span>Students Directory</span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>{students.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'teachers' ? 'active' : ''}`}
              onClick={() => handleSelectTab('teachers')}
            >
              <span>Teachers</span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>{teachers.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'streams' ? 'active' : ''}`}
              onClick={() => handleSelectTab('streams')}
            >
              <span>Total Classes</span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>{departments.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'subjects' ? 'active' : ''}`}
              onClick={() => handleSelectTab('subjects')}
            >
              <span>All Subjects</span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>{courses.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'notices' ? 'active' : ''}`}
              onClick={() => handleSelectTab('notices')}
            >
              <span>Notice Board</span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>{notices.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'rollover' ? 'active' : ''}`}
              onClick={() => handleSelectTab('rollover')}
              style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '6px' }}
            >
              <span>{isMidTerm ? 'Mid-Term & Rollover' : 'Session Rollover'}</span>
              <span
                style={{
                  fontSize: '10px',
                  background: isMidTerm ? '#d97706' : '#2563eb',
                  color: '#ffffff',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  display: 'inline-block',
                  lineHeight: 1.2,
                  flexShrink: 0,
                }}
              >
                {isMidTerm ? 'MID-TERM' : `→ ${sessionInfo.next_session}`}
              </span>
            </button>
          </nav>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '16px' }}>
            <div style={{ marginBottom: '12px', fontSize: '13px' }}>
              <div style={{ fontWeight: 700 }}>{user?.name}</div>
              <div style={{ color: '#93c5fd', fontSize: '11px' }}>{user?.email}</div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.25)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Logout &amp; Return Home
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-workspace">
        <div className="workspace-topbar">
          <div>
            <h2 style={{ fontSize: '22px', color: '#0f172a' }}>{tabTitles[activeTab]}</h2>
            <small style={{ color: '#64748b' }}>
              Academic Session {sessionInfo.current_session}–{sessionInfo.next_session} • Active Exam Phase:{' '}
              <strong style={{ color: isMidTerm ? '#b45309' : '#059669' }}>
                {isMidTerm ? 'MID-TERM EXAMINATION' : 'ANNUAL / FINAL EXAMINATION'}
              </strong>
            </small>
          </div>
          <span className="pill">
            SESSION {sessionInfo.current_session} • {sessionInfo.current_term}
          </span>
        </div>

        {msg && <div className="info-banner">{msg}</div>}

        {/* ==================== 1. DASHBOARD OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <div>
            <div className="stats-row">
              <div className="stat-box">
                <span>Enrolled Students ({sessionInfo.current_session})</span>
                <strong>{students.length}</strong>
              </div>
              <div className="stat-box">
                <span>Active Exam Phase</span>
                <strong style={{ fontSize: '18px', color: isMidTerm ? '#d97706' : '#059669' }}>
                  {sessionInfo.current_term}
                </strong>
              </div>
              <div className="stat-box">
                <span>Total Classes</span>
                <strong>{departments.length}</strong>
              </div>
              <div className="stat-box">
                <span>Published Notices</span>
                <strong>{notices.length}</strong>
              </div>
            </div>

            <div className="card">
              <div className="header-row">
                <div>
                  <h3 style={{ marginBottom: '4px' }}>Recent Registered Students</h3>
                  <p className="sub" style={{ marginBottom: 0 }}>
                    Select a particular Class / Subject Group to view registered students
                  </p>
                </div>

                <form onSubmit={handleOverviewSearch} className="row-form">
                  <select
                    value={overviewGroupInput}
                    onChange={(e) => setOverviewGroupInput(e.target.value)}
                  >
                    <option value="">-- Select Class / Subject Group --</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn-primary">Search</button>
                  {appliedOverviewGroup && (
                    <button type="button" className="btn-outline" onClick={handleOverviewReset}>
                      Reset
                    </button>
                  )}
                </form>
              </div>

              {!appliedOverviewGroup ? (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px dashed #cbd5e1',
                    borderRadius: '12px',
                    padding: '32px 20px',
                    textAlign: 'center',
                    marginTop: '14px',
                  }}
                >
                  <p style={{ color: '#334155', fontWeight: 600, fontSize: '15px', margin: 0 }}>
                    For registered student details, please select the class and then search.
                  </p>
                </div>
              ) : (
                <div className="admin-table-wrap" style={{ marginTop: '14px' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Class Roll No</th>
                        <th>Student Name</th>
                        <th>Reg No / Email</th>
                        <th>Class / Subject Group</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overviewStudents.length === 0 ? (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', color: '#64748b', padding: '18px' }}>
                            No registered students found in this class.
                          </td>
                        </tr>
                      ) : (
                        overviewStudents.map((s) => (
                          <tr key={s.id}>
                            <td><strong>{s.roll_number}</strong></td>
                            <td>{s.user?.name}</td>
                            <td>{s.user?.registration_number || s.user?.email}</td>
                            <td>{s.department?.name}</td>
                            <td>Class {s.semester}th</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 2. STUDENTS DIRECTORY (3 CLEAN SELECTOR CARDS) ==================== */}
        {activeTab === 'students' && (
          <div>
            <div className="admin-selector-grid">
              {/* CARD 1: ISSUE STUDENT PORTAL CREDENTIALS */}
              <div
                onClick={() =>
                  setStudentDirectoryPanel(studentDirectoryPanel === 'issue' ? null : 'issue')
                }
                style={{
                  background: studentDirectoryPanel === 'issue' ? '#eff6ff' : '#ffffff',
                  border:
                    studentDirectoryPanel === 'issue'
                      ? '2px solid #2563eb'
                      : '1px solid #e2e8f0',
                  borderLeft: '5px solid #2563eb',
                  borderRadius: '14px',
                  padding: '18px 20px',
                  cursor: 'pointer',
                  boxShadow:
                    studentDirectoryPanel === 'issue'
                      ? '0 10px 24px rgba(37, 99, 235, 0.14)'
                      : '0 2px 8px rgba(15, 23, 42, 0.04)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <span
                    className="pill"
                    style={{
                      background: '#dbeafe',
                      color: '#1d4ed8',
                      fontSize: '11px',
                    }}
                  >
                    SINGLE ADMISSION
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#2563eb' }}>
                    {studentDirectoryPanel === 'issue' ? 'Opened ▲' : 'Open →'}
                  </span>
                </div>
                <h3 style={{ fontSize: '16px', color: '#0f2d6b', marginBottom: '6px' }}>
                  Issue Student Portal Credentials
                </h3>
                <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: 1.45 }}>
                  Generate Registration Number &amp; initial login password for a new student.
                </p>
              </div>

              {/* CARD 2: BULK IMPORT STUDENTS VIA EXCEL / CSV */}
              <div
                onClick={() =>
                  setStudentDirectoryPanel(studentDirectoryPanel === 'import' ? null : 'import')
                }
                style={{
                  background: studentDirectoryPanel === 'import' ? '#ecfdf5' : '#ffffff',
                  border:
                    studentDirectoryPanel === 'import'
                      ? '2px solid #059669'
                      : '1px solid #e2e8f0',
                  borderLeft: '5px solid #059669',
                  borderRadius: '14px',
                  padding: '18px 20px',
                  cursor: 'pointer',
                  boxShadow:
                    studentDirectoryPanel === 'import'
                      ? '0 10px 24px rgba(5, 150, 105, 0.14)'
                      : '0 2px 8px rgba(15, 23, 42, 0.04)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <span className="pill pill-green" style={{ fontSize: '11px' }}>
                    BULK EXCEL / CSV
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>
                    {studentDirectoryPanel === 'import' ? 'Opened ▲' : 'Open →'}
                  </span>
                </div>
                <h3 style={{ fontSize: '16px', color: '#065f46', marginBottom: '6px' }}>
                  Bulk Import Students (Session {sessionInfo.current_session})
                </h3>
                <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: 1.45 }}>
                  Download sample CSV template or upload Excel/CSV sheet to enroll students in bulk.
                </p>
              </div>

              {/* CARD 3: CHECK STUDENT RECORDS BY CLASS */}
              <div
                onClick={() =>
                  setStudentDirectoryPanel(studentDirectoryPanel === 'records' ? null : 'records')
                }
                style={{
                  background: studentDirectoryPanel === 'records' ? '#f8fafc' : '#ffffff',
                  border:
                    studentDirectoryPanel === 'records'
                      ? '2px solid #0f2d6b'
                      : '1px solid #e2e8f0',
                  borderLeft: '5px solid #0f2d6b',
                  borderRadius: '14px',
                  padding: '18px 20px',
                  cursor: 'pointer',
                  boxShadow:
                    studentDirectoryPanel === 'records'
                      ? '0 10px 24px rgba(15, 45, 107, 0.14)'
                      : '0 2px 8px rgba(15, 23, 42, 0.04)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <span
                    className="pill"
                    style={{
                      background: '#e2e8f0',
                      color: '#0f2d6b',
                      fontSize: '11px',
                    }}
                  >
                    GRADE 5TH – 12TH
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f2d6b' }}>
                    {studentDirectoryPanel === 'records' ? 'Opened ▲' : 'Open →'}
                  </span>
                </div>
                <h3 style={{ fontSize: '16px', color: '#0f2d6b', marginBottom: '6px' }}>
                  Check Student Records
                </h3>
                <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: 1.45 }}>
                  Search students by selecting your Class / Subject Group, Roll No, or Name.
                </p>
              </div>
            </div>

            {/* ==================== PANEL 1: ISSUE STUDENT CREDENTIALS ==================== */}
            {studentDirectoryPanel === 'issue' && (
              <div className="card" style={{ marginBottom: '20px', borderLeft: '4px solid #2563eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                  <h3 style={{ margin: 0 }}>Issue Student Portal Credentials</h3>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setStudentDirectoryPanel(null)}
                    style={{ padding: '5px 12px', fontSize: '12px' }}
                  >
                    Close
                  </button>
                </div>
                <p className="sub" style={{ marginBottom: '14px' }}>
                  Generate a Registration Number (<code>REG-{yrShortPlaceholder}-0001</code>) and Default Password (<code>@HSSTK</code>) so an authorized student can log in and complete their profile.
                </p>

                <form onSubmit={handleCreateStudentCredentials} className="row-form">
                  <input
                    type="text"
                    placeholder="Student Name (Optional)"
                    value={regStudentName}
                    onChange={(e) => setRegStudentName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder={`Registration No (e.g. REG-${yrShortPlaceholder}-0001)`}
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Default Password (@HSSTK)"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setRegPassword(generateDefaultStudentPassword())}
                  >
                    Default (@HSSTK)
                  </button>
                  <button type="submit" className="btn-primary">+ Issue Student Login</button>
                </form>

                {pendingAccounts.length > 0 && (
                  <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                    <small style={{ color: '#475569', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
                      Issued Accounts Awaiting Student First Login ({pendingAccounts.length}):
                    </small>

                    {editingPendingAccount && (
                      <div
                        style={{
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          padding: '12px',
                          borderRadius: '10px',
                          marginBottom: '12px',
                        }}
                      >
                        <h4 style={{ fontSize: '13px', color: '#1e3a8a', marginBottom: '8px' }}>
                          Edit Issued Student Credentials
                        </h4>
                        <form onSubmit={handleUpdatePendingStudent} className="row-form">
                          <input
                            type="text"
                            placeholder="Student Name (Optional)"
                            value={editingPendingAccount.name || ''}
                            onChange={(e) =>
                              setEditingPendingAccount({ ...editingPendingAccount, name: e.target.value })
                            }
                          />
                          <input
                            type="text"
                            placeholder={`Registration No (e.g. REG-${yrShortPlaceholder}-0001)`}
                            value={editingPendingAccount.registration_number || ''}
                            onChange={(e) =>
                              setEditingPendingAccount({
                                ...editingPendingAccount,
                                registration_number: e.target.value,
                              })
                            }
                            required
                          />
                          <input
                            type="text"
                            placeholder="New Password (leave blank to keep current)"
                            value={editingPendingAccount.password || ''}
                            onChange={(e) =>
                              setEditingPendingAccount({ ...editingPendingAccount, password: e.target.value })
                            }
                          />
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() =>
                              setEditingPendingAccount({
                                ...editingPendingAccount,
                                password: generateDefaultStudentPassword(),
                              })
                            }
                          >
                            Default (@HSSTK)
                          </button>
                          <button type="submit" className="btn-primary">Save Changes</button>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => setEditingPendingAccount(null)}
                          >
                            Cancel
                          </button>
                        </form>
                      </div>
                    )}

                    <div className="admin-table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Registration No / Login ID</th>
                            <th>Student Name</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendingAccounts.map((acc) => (
                            <tr key={acc.id}>
                              <td>
                                <strong>{acc.registration_number || acc.email}</strong>
                              </td>
                              <td>{acc.name}</td>
                              <td>
                                <span className="pill pill-amber">Awaiting First Login</span>
                              </td>
                              <td style={{ whiteSpace: 'nowrap' }}>
                                <button
                                  type="button"
                                  style={{
                                    ...actionBtnBase,
                                    background: '#eff6ff',
                                    color: '#1d4ed8',
                                    border: '1px solid #bfdbfe',
                                    marginRight: '8px',
                                  }}
                                  onClick={() =>
                                    setEditingPendingAccount({
                                      id: acc.id,
                                      name: acc.name || '',
                                      registration_number: acc.registration_number || acc.email || '',
                                      password: '',
                                    })
                                  }
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  style={{
                                    ...actionBtnBase,
                                    background: '#fef2f2',
                                    color: '#dc2626',
                                    border: '1px solid #fecaca',
                                  }}
                                  onClick={() =>
                                    handleDeletePendingStudent(acc.id, acc.registration_number || acc.email)
                                  }
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== PANEL 2: BULK EXCEL / CSV STUDENT UPLOAD ==================== */}
            {studentDirectoryPanel === 'import' && (
              <div className="card" style={{ marginBottom: '20px', borderLeft: '4px solid #059669' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <h3 style={{ marginBottom: '4px' }}>
                      Bulk Import Students via Excel / CSV (Session {sessionInfo.current_session})
                    </h3>
                    <p className="sub" style={{ marginBottom: 0 }}>
                      Save your Excel sheet as <strong>CSV (.csv)</strong> with columns:{' '}
                      <code>registration_no, roll_no, full_name, class_name, grade, password</code> (Format: <code>REG-{yrShortPlaceholder}-0001</code>, Default Password: <code>@HSSTK</code>)
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    <button type="button" className="btn-outline" onClick={handleDownloadCsvTemplate}>
                      ⬇ Download Sample CSV Template
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setStudentDirectoryPanel(null)}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Close
                    </button>
                  </div>
                </div>

                <form onSubmit={handleBulkCsvUpload} className="row-form">
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                    required
                  />
                  <button type="submit" className="btn-primary" disabled={uploadingCsv || !csvFile}>
                    {uploadingCsv
                      ? 'Importing Students...'
                      : `Upload & Enroll in Session ${sessionInfo.current_session}`}
                  </button>
                </form>
              </div>
            )}

            {/* ==================== PANEL 3: CHECK STUDENT RECORDS BY CLASS ==================== */}
            {studentDirectoryPanel === 'records' && (
              <div className="card" style={{ borderLeft: '4px solid #0f2d6b' }}>
                <div className="header-row">
                  <div>
                    <h3 style={{ marginBottom: '2px' }}>Grade 5th – 12th Student Records</h3>
                    <p className="sub" style={{ marginBottom: 0 }}>
                      Select your Class / Subject Group or enter Class Roll No / Name, then click Search
                    </p>
                  </div>
                  <form onSubmit={handleSearchSubmit} className="row-form">
                    <select value={groupInput} onChange={(e) => setGroupInput(e.target.value)}>
                      <option value="">Select Class / Subject Group</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      className="admin-input-wide"
                      placeholder="Enter Class Roll No or Name..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                    />
                    <button type="submit" className="btn-primary">Search</button>
                    {(searchInput || groupInput || hasSearchedDirectory || selectedStudentDetail) && (
                      <button type="button" className="btn-outline" onClick={handleResetSearch}>
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setStudentDirectoryPanel(null)}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Close
                    </button>
                  </form>
                </div>

                {selectedStudentDetail && (
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '2px solid #2563eb',
                      borderRadius: '14px',
                      padding: '18px',
                      marginTop: '16px',
                      marginBottom: '20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                      <div>
                        <span className="pill" style={{ marginBottom: '6px' }}>STUDENT RECORD DETAILS</span>
                        <h3 style={{ color: '#0f172a', margin: 0 }}>{selectedStudentDetail.user?.name}</h3>
                      </div>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setSelectedStudentDetail(null)}
                      >
                        Close Details
                      </button>
                    </div>

                    <div className="student-meta-grid" style={{ marginBottom: '16px' }}>
                      <div className="meta-item">
                        <small>Registration Number</small>
                        <strong>{selectedStudentDetail.user?.registration_number || 'N/A'}</strong>
                      </div>
                      <div className="meta-item">
                        <small>Class Roll No</small>
                        <strong>{selectedStudentDetail.roll_number}</strong>
                      </div>
                      <div className="meta-item">
                        <small>Student Name</small>
                        <strong>{selectedStudentDetail.user?.name}</strong>
                      </div>
                      <div className="meta-item">
                        <small>Class / Subject Group</small>
                        <strong>{selectedStudentDetail.department?.name}</strong>
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#fffbeb',
                        border: '1px solid #fde68a',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        marginBottom: '16px',
                      }}
                    >
                      <small
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#92400e',
                          marginBottom: '8px',
                        }}
                      >
                        Forgot Password Recovery — Reset / Re-Generate Portal Password:
                      </small>
                      <form onSubmit={handleResetStudentPassword} className="row-form">
                        <input
                          type="text"
                          className="admin-input-wide"
                          placeholder="Enter or reset password (e.g. @HSSTK)"
                          value={studentNewPassword}
                          onChange={(e) => setStudentNewPassword(e.target.value)}
                          required
                          style={{ background: '#ffffff' }}
                        />
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => setStudentNewPassword(generateDefaultStudentPassword())}
                        >
                          Default (@HSSTK)
                        </button>
                        <button type="submit" className="btn-primary" disabled={resettingPassword}>
                          {resettingPassword ? 'Resetting...' : 'Reset Password'}
                        </button>
                      </form>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <h4 style={{ fontSize: '14px', color: '#1e3a8a', margin: 0 }}>
                        Enrolled Subjects &amp; {sessionInfo.current_term} Marks (Session {sessionInfo.current_session})
                      </h4>

                      <form onSubmit={handleAssignSubjectToStudent} className="row-form">
                        <select
                          value={assignCourseId}
                          onChange={(e) => setAssignCourseId(e.target.value)}
                          required
                        >
                          <option value="">
                            {availableSubjectsForStudent.length === 0
                              ? 'No more subjects in this class'
                              : `Select ${selectedStudentDetail.department?.name} Subject...`}
                          </option>
                          {availableSubjectsForStudent.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.code} — {c.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={availableSubjectsForStudent.length === 0}
                        >
                          + Assign Subject
                        </button>
                      </form>
                    </div>

                    {editingEnrollment && (
                      <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '12px', borderRadius: '10px', marginBottom: '12px' }}>
                        <small style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#1e3a8a', marginBottom: '8px' }}>
                          Replace Enrolled Subject (Marks can only be uploaded/edited by the assigned Subject Teacher):
                        </small>
                        <form onSubmit={handleUpdateEnrollment} className="row-form">
                          <select
                            value={editingEnrollment.courseId}
                            onChange={(e) => setEditingEnrollment({ ...editingEnrollment, courseId: e.target.value })}
                            required
                          >
                            {courses
                              .filter((c) => Number(c.department_id) === Number(selectedStudentDetail.department_id))
                              .map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.code} — {c.title} ({c.department?.name})
                                </option>
                              ))}
                          </select>
                          <button type="submit" className="btn-primary">Update Subject</button>
                          <button type="button" className="btn-outline" onClick={() => setEditingEnrollment(null)}>Cancel</button>
                        </form>
                      </div>
                    )}

                    <div className="admin-table-wrap">
                      <table style={{ background: '#fff', borderRadius: '10px', overflow: 'hidden' }}>
                        <thead>
                          <tr>
                            <th>Subject Code</th>
                            <th>Subject Title</th>
                            <th>Obtained Marks ({sessionInfo.current_term})</th>
                            <th>Status</th>
                            <th>Subject Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {!selectedStudentDetail.courses || selectedStudentDetail.courses.length === 0 ? (
                            <tr>
                              <td colSpan="5" style={{ textAlign: 'center', color: '#64748b', padding: '14px' }}>
                                No subjects enrolled for this student yet.
                              </td>
                            </tr>
                          ) : (
                            selectedStudentDetail.courses.map((c) => {
                              const rawMarks = c.pivot?.grade;
                              const enrollmentId = c.pivot?.id;
                              const hasMarks =
                                rawMarks !== null &&
                                rawMarks !== undefined &&
                                rawMarks !== '' &&
                                !Number.isNaN(Number(rawMarks));
                              const obtained = hasMarks ? Number(rawMarks) : null;
                              const isIslamiyatOrPak =
                                (c.title || '').toLowerCase().includes('islamiyat') ||
                                (c.title || '').toLowerCase().includes('islamiat') ||
                                (c.title || '').toLowerCase().includes('pakistan stud') ||
                                (c.title || '').toLowerCase().includes('pak stud');
                              const is9Or10 =
                                Number(selectedStudentDetail.semester) === 9 ||
                                Number(selectedStudentDetail.semester) === 10 ||
                                (selectedStudentDetail.department?.name || '').includes('9') ||
                                (selectedStudentDetail.department?.name || '').includes('10');
                              const passMarks = is9Or10 && isIslamiyatOrPak ? 17 : 33;
                              const isFail = hasMarks && obtained < passMarks;

                              return (
                                <tr key={c.id}>
                                  <td><strong>{c.code}</strong></td>
                                  <td>{c.title}</td>
                                  <td>
                                    <span className={`pill ${!hasMarks ? 'pill-amber' : isFail ? 'pill-red' : 'pill-green'}`}>
                                      {hasMarks ? obtained : 'Awaiting Result'}
                                    </span>
                                  </td>
                                  <td>
                                    <strong style={{ color: !hasMarks ? '#64748b' : isFail ? '#dc2626' : '#059669' }}>
                                      {!hasMarks ? 'Enrolled' : isFail ? 'FAIL' : 'PASS'}
                                    </strong>
                                  </td>
                                  <td style={{ whiteSpace: 'nowrap' }}>
                                    <button
                                      type="button"
                                      style={{
                                        ...actionBtnBase,
                                        background: '#eff6ff',
                                        color: '#1d4ed8',
                                        border: '1px solid #bfdbfe',
                                        marginRight: '8px',
                                      }}
                                      onClick={() =>
                                        setEditingEnrollment({
                                          enrollmentId,
                                          courseId: c.id,
                                        })
                                      }
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      style={{
                                        ...actionBtnBase,
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        border: '1px solid #fecaca',
                                      }}
                                      onClick={() => handleDeleteEnrollment(enrollmentId, c.title)}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {editingStudent && (
                  <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '16px', borderRadius: '12px', marginTop: '16px', marginBottom: '18px' }}>
                    <h4 style={{ marginBottom: '10px', color: '#1e3a8a', fontSize: '15px' }}>
                      Update Student Record: {editingStudent.user?.name}
                    </h4>
                    <form onSubmit={handleUpdateStudent} className="row-form">
                      <input
                        placeholder="Class Roll No"
                        value={editingStudent.roll_number}
                        onChange={(e) => setEditingStudent({ ...editingStudent, roll_number: e.target.value })}
                        required
                      />
                      <select
                        value={editingStudent.department_id}
                        onChange={(e) => setEditingStudent({ ...editingStudent, department_id: e.target.value })}
                        required
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      <select
                        value={editingStudent.semester}
                        onChange={(e) => setEditingStudent({ ...editingStudent, semester: e.target.value })}
                      >
                        {allGrades.map((g) => (
                          <option key={g} value={g}>Class {g}th</option>
                        ))}
                      </select>
                      <button type="submit" className="btn-primary">Save Changes</button>
                      <button type="button" className="btn-outline" onClick={() => setEditingStudent(null)}>Cancel</button>
                    </form>
                  </div>
                )}

                {hasSearchedDirectory && (
                  <div style={{ marginTop: '18px' }}>
                    {directoryResults.length === 0 ? (
                      <p style={{ textAlign: 'center', color: '#64748b', padding: '24px 0' }}>
                        No student found matching your search.
                      </p>
                    ) : (
                      <div className="admin-table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Class Roll No</th>
                              <th>Student Name</th>
                              <th>Reg No / Email</th>
                              <th>Class / Subject Group</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {directoryResults.map((s) => (
                              <tr key={s.id}>
                                <td><strong>{s.roll_number}</strong></td>
                                <td>{s.user?.name}</td>
                                <td style={{ color: '#64748b' }}>{s.user?.registration_number || s.user?.email}</td>
                                <td>{s.department?.name}</td>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                  <button
                                    type="button"
                                    style={{
                                      ...actionBtnBase,
                                      background: '#ecfdf5',
                                      color: '#047857',
                                      border: '1px solid #a7f3d0',
                                      marginRight: '8px',
                                    }}
                                    onClick={() => handleViewStudentDetails(s.id)}
                                  >
                                    View / Reset Pass
                                  </button>
                                  <button
                                    type="button"
                                    style={{
                                      ...actionBtnBase,
                                      background: '#eff6ff',
                                      color: '#1d4ed8',
                                      border: '1px solid #bfdbfe',
                                      marginRight: '8px',
                                    }}
                                    onClick={() => setEditingStudent({ ...s })}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    style={{
                                      ...actionBtnBase,
                                      background: '#fef2f2',
                                      color: '#dc2626',
                                      border: '1px solid #fecaca',
                                    }}
                                    onClick={() => handleDeleteStudent(s)}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== 3. TEACHERS MANAGEMENT ==================== */}
        {activeTab === 'teachers' && (
          <div className="card" style={{ maxWidth: '940px', borderLeft: '4px solid #2563eb' }}>
            <h3 style={{ marginBottom: '4px' }}>Issue Teacher Portal Credentials</h3>
            <p className="sub" style={{ marginBottom: '16px' }}>
              Generate an Authorization Number and Initial Password so a teacher can log in and upload student marks.
            </p>

            <form onSubmit={handleCreateTeacherCredentials} className="row-form" style={{ marginBottom: '22px' }}>
              <input
                type="text"
                placeholder="Teacher Full Name"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Authorization No (e.g. AUTH-TCH-01)"
                value={teacherAuthNo}
                onChange={(e) => setTeacherAuthNo(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Initial Password (min 6 chars)"
                value={teacherPassword}
                onChange={(e) => setTeacherPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-outline"
                onClick={() => setTeacherPassword(generateRandomPassword())}
              >
                Auto-Generate
              </button>
              <button type="submit" className="btn-primary">+ Issue Teacher Login</button>
            </form>

            {editingTeacher && (
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  padding: '14px',
                  borderRadius: '10px',
                  marginBottom: '18px',
                }}
              >
                <h4 style={{ fontSize: '14px', color: '#1e3a8a', marginBottom: '10px' }}>
                  Edit Teacher Details / Reset Password
                </h4>
                <form onSubmit={handleUpdateTeacher} className="row-form">
                  <input
                    type="text"
                    placeholder="Teacher Full Name"
                    value={editingTeacher.name}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, name: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Authorization No"
                    value={editingTeacher.authorization_number}
                    onChange={(e) =>
                      setEditingTeacher({ ...editingTeacher, authorization_number: e.target.value })
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="New Password (leave blank to keep current)"
                    value={editingTeacher.password || ''}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() =>
                      setEditingTeacher({
                        ...editingTeacher,
                        password: generateRandomPassword(),
                      })
                    }
                  >
                    Auto-Generate
                  </button>
                  <button type="submit" className="btn-primary">Save Changes</button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setEditingTeacher(null)}
                  >
                    Cancel
                  </button>
                </form>
              </div>
            )}

            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Authorization No</th>
                    <th>Teacher Name</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: '#64748b', padding: '18px' }}>
                        No teacher credentials issued yet.
                      </td>
                    </tr>
                  ) : (
                    teachers.map((t) => {
                      const isAuthorized = t.is_authorized !== false;
                      return (
                        <tr key={t.id}>
                          <td><strong>{t.registration_number || t.email}</strong></td>
                          <td>{t.name}</td>
                          <td>
                            <span className={`pill ${isAuthorized ? 'pill-green' : 'pill-red'}`}>
                              {isAuthorized ? 'Authorized' : 'Unauthorized'}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              style={{
                                ...actionBtnBase,
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe',
                                marginRight: '8px',
                              }}
                              onClick={() =>
                                setEditingTeacher({
                                  id: t.id,
                                  name: t.name || '',
                                  authorization_number: t.registration_number || t.email || '',
                                  password: '',
                                })
                              }
                            >
                              Edit / Reset Pass
                            </button>
                            <button
                              type="button"
                              style={{
                                ...actionBtnBase,
                                background: isAuthorized ? '#fef2f2' : '#ecfdf5',
                                color: isAuthorized ? '#dc2626' : '#047857',
                                border: isAuthorized ? '1px solid #fecaca' : '1px solid #a7f3d0',
                              }}
                              onClick={() => handleToggleTeacherAuthorization(t)}
                            >
                              {isAuthorized ? 'Unauthorize' : 'Authorize'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== 4. MANAGEMENT OF ALL CLASSES ==================== */}
        {activeTab === 'streams' && (
          <div className="card" style={{ maxWidth: '880px' }}>
            <h3 style={{ marginBottom: '4px' }}>Add New Class / Subject Group</h3>
            <p className="sub">Add classes for Grade 5th – 12th (e.g. Bio-Science, Computer Science, Humanities)</p>

            <form
              onSubmit={handleCreateStream}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <input
                placeholder="Class / Subject Group Name (e.g. Bio-Science (Grade-10))"
                value={streamName}
                onChange={(e) => setStreamName(e.target.value)}
                required
                style={{ flex: '1 1 220px' }}
              />
              <input
                placeholder="Code (e.g. SCI-10)"
                value={streamCode}
                onChange={(e) => setStreamCode(e.target.value)}
                required
                style={{ flex: '0 1 160px' }}
              />
              <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                + Add Class
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {departments.map((d) => (
                <div
                  key={d.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    padding: '14px 18px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                  }}
                >
                  {editingStream?.id === d.id ? (
                    <form onSubmit={handleUpdateStream} className="row-form" style={{ width: '100%' }}>
                      <input
                        value={editingStream.name}
                        onChange={(e) => setEditingStream({ ...editingStream, name: e.target.value })}
                        required
                      />
                      <input
                        value={editingStream.code}
                        onChange={(e) => setEditingStream({ ...editingStream, code: e.target.value })}
                        required
                      />
                      <button type="submit" className="btn-primary">Save</button>
                      <button type="button" className="btn-outline" onClick={() => setEditingStream(null)}>Cancel</button>
                    </form>
                  ) : (
                    <>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '3px' }}>
                          <strong style={{ fontSize: '15px', color: '#0f172a' }}>{d.name}</strong>
                          <span className="pill">{d.code}</span>
                        </div>
                        <small style={{ color: '#64748b', fontSize: '13px' }}>
                          {d.courses_count ?? 0} Subjects • {d.students_count ?? 0} Students
                        </small>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          style={{
                            ...actionBtnBase,
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                          }}
                          onClick={() => setEditingStream({ ...d })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          style={{
                            ...actionBtnBase,
                            background: '#fef2f2',
                            color: '#dc2626',
                            border: '1px solid #fecaca',
                          }}
                          onClick={() => handleDeleteStream(d)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 5. ALL SUBJECTS MANAGEMENT ==================== */}
        {activeTab === 'subjects' && (
          <div className="card" style={{ maxWidth: '940px' }}>
            <h3 style={{ marginBottom: '4px' }}>Add New Subject &amp; Assign Teacher</h3>
            <p className="sub">Add subjects to any Class / Subject Group and assign a subject teacher</p>

            <form
              onSubmit={handleCreateSubject}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <select
                value={subjectDeptId}
                onChange={(e) => setSubjectDeptId(e.target.value)}
                required
                style={{ flex: '1 1 200px' }}
              >
                <option value="">Select Class / Subject Group</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <input
                placeholder="Subject Title (e.g. General Science)"
                value={subjectTitle}
                onChange={(e) => setSubjectTitle(e.target.value)}
                required
                style={{ flex: '1 1 200px' }}
              />
              <input
                placeholder="Code (e.g. SCI-06)"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                required
                style={{ flex: '0 1 140px' }}
              />
              <select
                value={subjectTeacherId}
                onChange={(e) => setSubjectTeacherId(e.target.value)}
                style={{ flex: '1 1 200px' }}
              >
                <option value="">Assign Teacher (Optional)</option>
                {teachers
                  .filter((t) => t.is_authorized !== false)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.registration_number || t.email})
                    </option>
                  ))}
              </select>
              <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                + Add Subject
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {courses.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    padding: '14px 18px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                  }}
                >
                  {editingSubject?.id === c.id ? (
                    <form onSubmit={handleUpdateSubject} className="row-form" style={{ width: '100%' }}>
                      <select
                        value={editingSubject.department_id}
                        onChange={(e) => setEditingSubject({ ...editingSubject, department_id: e.target.value })}
                        required
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      <input
                        value={editingSubject.title}
                        onChange={(e) => setEditingSubject({ ...editingSubject, title: e.target.value })}
                        required
                      />
                      <input
                        value={editingSubject.code}
                        onChange={(e) => setEditingSubject({ ...editingSubject, code: e.target.value })}
                        required
                      />
                      <select
                        value={editingSubject.teacher_id || ''}
                        onChange={(e) => setEditingSubject({ ...editingSubject, teacher_id: e.target.value })}
                      >
                        <option value="">Unassigned</option>
                        {teachers
                          .filter((t) => t.is_authorized !== false)
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} ({t.registration_number || t.email})
                            </option>
                          ))}
                      </select>
                      <button type="submit" className="btn-primary">Save</button>
                      <button type="button" className="btn-outline" onClick={() => setEditingSubject(null)}>Cancel</button>
                    </form>
                  ) : (
                    <>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '3px' }}>
                          <strong style={{ fontSize: '15px', color: '#0f172a' }}>{c.title}</strong>
                          <span className="pill">{c.code}</span>
                        </div>
                        <small style={{ color: '#64748b', fontSize: '13px' }}>
                          Class / Group: <strong>{c.department?.name}</strong> • Assigned Teacher:{' '}
                          {c.teacher ? (
                            <span style={{ color: '#059669', fontWeight: 600 }}>
                              {c.teacher.name} ({c.teacher.registration_number || c.teacher.email})
                            </span>
                          ) : (
                            <span style={{ color: '#d97706', fontWeight: 600 }}>Not Assigned</span>
                          )}
                        </small>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          style={{
                            ...actionBtnBase,
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                          }}
                          onClick={() => setEditingSubject({ ...c })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          style={{
                            ...actionBtnBase,
                            background: '#fef2f2',
                            color: '#dc2626',
                            border: '1px solid #fecaca',
                          }}
                          onClick={() => handleDeleteSubject(c)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 6. NOTICE BOARD & DATE SHEETS MANAGEMENT ==================== */}
        {activeTab === 'notices' && (
          <div className="card" style={{ maxWidth: '920px', borderLeft: '4px solid #d97706' }}>
            <h3 style={{ marginBottom: '4px' }}>Publish Notice, Exam Schedule, or Date Sheet</h3>
            <p className="sub" style={{ marginBottom: '16px' }}>
              Any notice published here will appear live on the Official Home Page Notice Board.
            </p>

            <form onSubmit={handleCreateNotice} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              <div className="row-form">
                <select value={noticeTag} onChange={(e) => setNoticeTag(e.target.value)}>
                  <option value="EXAMINATION">EXAMINATION</option>
                  <option value="DATE SHEET">DATE SHEET</option>
                  <option value="RESULT">RESULT</option>
                  <option value="ADMISSION">ADMISSION</option>
                  <option value="ADMINISTRATION">ADMINISTRATION</option>
                </select>
                <input
                  type="text"
                  placeholder={`Date / Session Label (e.g. Session ${sessionInfo.current_session}–${sessionInfo.next_session})`}
                  value={noticeDateLabel}
                  onChange={(e) => setNoticeDateLabel(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="admin-input-wide"
                  placeholder="Notice Heading / Title"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  required
                />
              </div>

              <textarea
                rows="3"
                placeholder="Write complete announcement details or exam schedule instructions..."
                value={noticeDetail}
                onChange={(e) => setNoticeDetail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                }}
              />

              <div className="row-form">
                <input
                  type="url"
                  className="admin-input-xl"
                  placeholder="Optional External / Date Sheet Link (https://...)"
                  value={noticeLinkUrl}
                  onChange={(e) => setNoticeLinkUrl(e.target.value)}
                />
                <button type="submit" className="btn-primary">+ Publish to Home Page</button>
              </div>
            </form>

            <h4 style={{ fontSize: '15px', color: '#0f172a', marginBottom: '12px' }}>
              Published Home Page Notices ({notices.length})
            </h4>

            {notices.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: '14px' }}>
                No custom notices published yet. Default notices are currently displayed on the Home Page.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {notices.map((n) => (
                  <div key={n.id} className="admin-notice-item">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
                        <span className="pill pill-amber">{n.tag}</span>
                        <small style={{ color: '#64748b', fontWeight: 600 }}>{n.date_label}</small>
                      </div>
                      <strong style={{ display: 'block', fontSize: '15px', color: '#0f172a', marginBottom: '3px' }}>
                        {n.title}
                      </strong>
                      <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>{n.detail}</p>
                      {n.link_url && (
                        <small style={{ color: '#2563eb', display: 'block', marginTop: '4px', wordBreak: 'break-all' }}>
                          Link: {n.link_url}
                        </small>
                      )}
                    </div>
                    <button
                      type="button"
                      style={{
                        ...actionBtnBase,
                        background: '#fef2f2',
                        color: '#dc2626',
                        border: '1px solid #fecaca',
                        whiteSpace: 'nowrap',
                      }}
                      onClick={() => handleDeleteNotice(n.id, n.title)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== 7. MID-TERM & SESSION ROLLOVER ==================== */}
        {activeTab === 'rollover' && (() => {
          const incompleteStudents = rolloverPreview
            ? rolloverPreview.students.filter(
                (st) =>
                  st.reason.toLowerCase().includes('pending') ||
                  st.reason.toLowerCase().includes('no subjects')
              )
            : [];
          const hasIncompleteResults = incompleteStudents.length > 0;

          return (
            <div
              className="card"
              style={{
                maxWidth: '1040px',
                borderLeft: isMidTerm ? '4px solid #d97706' : '4px solid #7c3aed',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <span className={`pill ${isMidTerm ? 'pill-amber' : ''}`} style={{ marginBottom: '6px' }}>
                    {isMidTerm
                      ? `STEP 1 OF 2 • MID-TERM EXAMINATION (${sessionInfo.current_session})`
                      : `STEP 2 OF 2 • ANNUAL / FINAL SESSION ROLLOVER (${sessionInfo.current_session} → ${sessionInfo.next_session})`}
                  </span>
                  <h3 style={{ marginBottom: '4px' }}>
                    {isMidTerm
                      ? `Mid-Term Evaluation & Transition to Final Term (${sessionInfo.current_session})`
                      : `Final Session Transition: ${sessionInfo.current_session} ➔ ${sessionInfo.next_session}`}
                  </h3>
                  <p className="sub" style={{ marginBottom: 0 }}>
                    {isMidTerm
                      ? `Reviews every student's enrolled subjects and Mid-Term marks, archives Mid-Term report cards permanently on Student Portals, and resets marks so teachers can upload Final Term ${sessionInfo.current_session} results (students stay in their same class).`
                      : `Evaluates every student’s Final marks, promotes passed students to the next class (keeping Registration & Roll No), retains failed students, and archives Session ${sessionInfo.current_session} results safely on Student Portals.`}
                  </p>
                </div>

                <div className="row-form">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handlePreviewAiRollover}
                    disabled={loadingRollover}
                  >
                    {loadingRollover
                      ? 'Analyzing Results...'
                      : isMidTerm
                      ? `1. Analyze Mid-Term ${sessionInfo.current_session}`
                      : `1. Analyze Final Session ${sessionInfo.current_session}`}
                  </button>

                  {rolloverPreview && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleOpenRolloverWarning}
                      disabled={executingRollover || hasIncompleteResults}
                      title={
                        hasIncompleteResults
                          ? 'Upload marks for all students before closing this exam phase'
                          : isMidTerm
                          ? 'Archive Mid-Term results and open Final Term'
                          : 'Complete Final session and move to next year'
                      }
                      style={{
                        background: hasIncompleteResults
                          ? '#94a3b8'
                          : isMidTerm
                          ? '#d97706'
                          : '#059669',
                        cursor: hasIncompleteResults ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {isMidTerm
                        ? `2. Complete Mid-Term & Start Final Term →`
                        : `2. Complete Final Session & Move to ${sessionInfo.next_session} →`}
                    </button>
                  )}
                </div>
              </div>

              {rolloverPreview && hasIncompleteResults && (
                <div
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    marginBottom: '16px',
                    fontSize: '13.5px',
                  }}
                >
                  <strong>Action Locked:</strong> {incompleteStudents.length} student(s) still have pending subject marks or no enrolled subjects. Please ensure all teachers upload complete {sessionInfo.current_term} results before closing this phase.
                </div>
              )}

              {rolloverPreview && (
                <div>
                  <div className="stats-row" style={{ marginBottom: '16px' }}>
                    <div className="stat-box">
                      <span>{isMidTerm ? 'Cleared Mid-Term (Pass)' : 'Promoted to Next Class'}</span>
                      <strong style={{ color: '#059669' }}>{rolloverPreview.summary.promoted}</strong>
                    </div>
                    <div className="stat-box">
                      <span>{isMidTerm ? 'Mid-Term Warning / Pending' : 'Retained (Failed / Pending)'}</span>
                      <strong style={{ color: '#dc2626' }}>{rolloverPreview.summary.retained}</strong>
                    </div>
                    {!isMidTerm && (
                      <div className="stat-box">
                        <span>Graduated (Grade 12)</span>
                        <strong style={{ color: '#2563eb' }}>{rolloverPreview.summary.graduated}</strong>
                      </div>
                    )}
                  </div>

                  <div className="admin-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Reg No</th>
                          <th>Roll No</th>
                          <th>Student Name</th>
                          <th>Class</th>
                          <th>Subjects</th>
                          <th>Marks (%)</th>
                          <th>Status</th>
                          <th>Next Phase</th>
                          <th>Evaluation Note</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rolloverPreview.students.map((st) => (
                          <tr key={st.student_id}>
                            <td><strong>{st.registration_number}</strong></td>
                            <td>{st.roll_number}</td>
                            <td>{st.full_name}</td>
                            <td>{st.current_class}</td>
                            <td><strong>{st.enrolled_subjects_count ?? '-'}</strong></td>
                            <td>
                              {st.grand_total > 0 ? (
                                <span>
                                  <strong>{st.total_obtained}/{st.grand_total}</strong> ({st.percentage}%)
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td>
                              <span
                                className={`pill ${
                                  st.decision === 'PROMOTE'
                                    ? 'pill-green'
                                    : st.decision === 'GRADUATE'
                                    ? 'pill-amber'
                                    : 'pill-red'
                                }`}
                              >
                                {isMidTerm
                                  ? st.decision === 'PROMOTE'
                                    ? 'PASS'
                                    : 'WARNING'
                                  : st.decision === 'PROMOTE'
                                  ? 'PASS'
                                  : st.decision === 'GRADUATE'
                                  ? 'GRADUATED'
                                  : 'FAIL'}
                              </span>
                            </td>
                            <td><strong>{st.target_class}</strong></td>
                            <td style={{ fontSize: '12px', color: '#475569' }}>{st.reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ==================== TWO-STEP SECURITY CONFIRMATION MODAL ==================== */}
              {rolloverModalStep > 0 && (
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.65)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    padding: '16px',
                    overflowY: 'auto',
                  }}
                >
                  <div
                    style={{
                      background: '#ffffff',
                      borderRadius: '16px',
                      maxWidth: '480px',
                      width: '100%',
                      padding: '24px 22px',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
                      borderTop: rolloverModalStep === 1 ? '6px solid #dc2626' : '6px solid #0f2d6b',
                      margin: 'auto',
                    }}
                  >
                    {rolloverModalStep === 1 ? (
                      <div>
                        <span className="pill pill-red" style={{ marginBottom: '10px' }}>
                          {isMidTerm
                            ? `MID-TERM CLOSING • SESSION ${sessionInfo.current_session}`
                            : `CRITICAL SESSION ACTION • SESSION ${sessionInfo.current_session}`}
                        </span>
                        <h3 style={{ color: '#0f172a', marginBottom: '10px', fontSize: '19px' }}>
                          {isMidTerm
                            ? 'Are you sure you want to complete Mid-Term Examination?'
                            : 'Are you sure you want to complete this Annual session?'}
                        </h3>
                        <p style={{ color: '#334155', fontSize: '14px', lineHeight: 1.6, marginBottom: '20px' }}>
                          {isMidTerm ? (
                            <>
                              After confirming, all <strong>Mid-Term {sessionInfo.current_session}</strong> marks will be archived permanently on Student Portals, and the marks sheet will be cleared so teachers can upload <strong>Final Term {sessionInfo.current_session}</strong> marks. Students will remain in their current classes.
                            </>
                          ) : (
                            <>
                              After submitting this button, <strong>you will no longer be able to get or edit the current session ({sessionInfo.current_session}) active students data from the Admin page</strong>. All records will be archived permanently and the school will move to <strong>Session {sessionInfo.next_session}</strong>. So please be sure before proceeding.
                            </>
                          )}
                        </p>

                        <div className="admin-modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => setRolloverModalStep(0)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ background: '#dc2626' }}
                            onClick={() => {
                              setRolloverModalError('');
                              setRolloverModalStep(2);
                            }}
                          >
                            Yes, I am Sure →
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleConfirmPasswordAndRollover}>
                        <span className="pill" style={{ marginBottom: '10px' }}>
                          ADMIN SECURITY VERIFICATION
                        </span>
                        <h3 style={{ color: '#0f172a', marginBottom: '8px', fontSize: '19px' }}>
                          Enter Your Admin Password
                        </h3>
                        <p style={{ color: '#475569', fontSize: '13.5px', lineHeight: 1.5, marginBottom: '14px' }}>
                          {isMidTerm ? (
                            <>
                              Please enter your Admin login password to archive <strong>Mid-Term {sessionInfo.current_session}</strong> and start <strong>Final Term {sessionInfo.current_session}</strong>.
                            </>
                          ) : (
                            <>
                              Please enter your Admin login password to authorize closing <strong>Session {sessionInfo.current_session}</strong> and moving to <strong>Session {sessionInfo.next_session}</strong>.
                            </>
                          )}
                        </p>

                        {rolloverModalError && (
                          <div className="error-msg" style={{ marginBottom: '12px' }}>
                            {rolloverModalError}
                          </div>
                        )}

                        <input
                          type="password"
                          placeholder="Enter Admin Password..."
                          value={adminConfirmPassword}
                          onChange={(e) => setAdminConfirmPassword(e.target.value)}
                          required
                          autoFocus
                          style={{ width: '100%', marginBottom: '18px' }}
                        />

                        <div className="admin-modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                          <button
                            type="button"
                            className="btn-outline"
                            disabled={executingRollover}
                            onClick={() => {
                              setRolloverModalStep(0);
                              setAdminConfirmPassword('');
                              setRolloverModalError('');
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn-primary"
                            disabled={executingRollover || !adminConfirmPassword}
                            style={{ background: isMidTerm ? '#d97706' : '#059669' }}
                          >
                            {executingRollover
                              ? 'Verifying & Archiving...'
                              : isMidTerm
                              ? `Confirm & Close Mid-Term ${sessionInfo.current_session}`
                              : `Confirm & Close Session ${sessionInfo.current_session}`}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </main>

      {/* ==================== CUSTOM SCHOOL-BRANDED CONFIRMATION MODAL ==================== */}
      {confirmDialog && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 45, 107, 0.52)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '16px',
            overflowY: 'auto',
          }}
          onClick={() => setConfirmDialog(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '440px',
              width: '100%',
              padding: '24px 22px',
              boxShadow: '0 22px 48px rgba(15, 23, 42, 0.25)',
              borderTop: '5px solid #2563eb',
              margin: 'auto',
            }}
          >
            <span
              className="pill"
              style={{
                marginBottom: '10px',
                background: '#eff6ff',
                color: '#1d4ed8',
                border: '1px solid #bfdbfe',
              }}
            >
              {confirmDialog.badge}
            </span>
            <h3 style={{ color: '#0f2d6b', fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
              {confirmDialog.title}
            </h3>
            <p style={{ color: '#475569', fontSize: '14px', lineHeight: 1.55, marginBottom: '22px' }}>
              {confirmDialog.message}
            </p>
            <div className="admin-modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setConfirmDialog(null)}
                style={{
                  background: '#f8fafc',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onMouseEnter={(e) => {
                  if (confirmDialog.variant === 'danger') {
                    e.currentTarget.style.background = '#dc2626';
                    e.currentTarget.style.borderColor = '#dc2626';
                  } else {
                    e.currentTarget.style.background = '#1d4ed8';
                    e.currentTarget.style.borderColor = '#1d4ed8';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#0f2d6b';
                  e.currentTarget.style.borderColor = '#0f2d6b';
                }}
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  if (fn) await fn();
                }}
                style={{
                  background: '#0f2d6b',
                  borderColor: '#0f2d6b',
                  color: '#ffffff',
                  fontWeight: 600,
                  transition: 'background-color 0.2s ease, border-color 0.2s ease',
                }}
              >
                {confirmDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}