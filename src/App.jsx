import { useEffect, useState } from 'react';
import './App.css';
import api from './api/axios';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [selectedPortalRole, setSelectedPortalRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api
      .get('/me')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem('token');
    setUser(null);
    setSelectedPortalRole(null);
  };

  const closeLoginModal = () => {
    setSelectedPortalRole(null);
  };

  if (checkingAuth) {
    return (
      <div className="center-screen">
        <p>Loading Higher Secondary School Tolti Kharmang Portal...</p>
      </div>
    );
  }

  if (user) {
    if (user.role === 'admin') {
      return <AdminDashboard user={user} onLogout={handleLogout} />;
    }

    if (user.role === 'teacher') {
      return <TeacherDashboard user={user} onLogout={handleLogout} />;
    }

    return <StudentDashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <>
      <HomePage onOpenPortal={(role) => setSelectedPortalRole(role)} />

      {selectedPortalRole && (
        <Login
          initialRole={selectedPortalRole}
          onClose={closeLoginModal}
          onBack={closeLoginModal}
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setSelectedPortalRole(null);
          }}
        />
      )}
    </>
  );
}