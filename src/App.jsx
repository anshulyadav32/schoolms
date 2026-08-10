import { useEffect, useMemo, useState } from 'react';

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('schoolms-user') || 'null');
  } catch {
    return null;
  }
};

export default function App() {
  const [user, setUser] = useState(storedUser);
  const [activeView, setActiveView] = useState('Dashboard');
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState({ name: '', grade: '', guardian: '' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', detail: '' });
  const [loginForm, setLoginForm] = useState({ email: 'ava@student.edu', password: 'student123' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const [studentsRes, teachersRes, announcementsRes, attendanceRes, gradesRes] = await Promise.all([
      fetch('/api/students').then(res => res.json()),
      fetch('/api/teachers').then(res => res.json()),
      fetch('/api/announcements').then(res => res.json()),
      fetch('/api/attendance').then(res => res.json()),
      fetch('/api/grades').then(res => res.json())
    ]);
    setStudents(studentsRes);
    setTeachers(teachersRes);
    setAnnouncements(announcementsRes);
    setAttendance(attendanceRes);
    setGrades(gradesRes);
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const navItems = useMemo(() => {
    if (user?.role === 'student') {
      return ['Dashboard', 'My classes', 'Attendance', 'Grades', 'Fees'];
    }
    if (user?.role === 'teacher') {
      return ['Dashboard', 'Students', 'Attendance', 'Grades', 'Fees'];
    }
    return ['Dashboard', 'Students', 'Attendance', 'Grades', 'Fees', 'Teachers'];
  }, [user]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginForm)
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || 'Login failed');
      return;
    }
    localStorage.setItem('schoolms-user', JSON.stringify(payload));
    setUser(payload);
    setStatus('Signed in successfully');
  };

  const handleAddStudent = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        grade: form.grade,
        guardian: form.guardian,
        status: 'Present'
      })
    });

    if (response.ok) {
      const created = await response.json();
      setStudents(prev => [created, ...prev]);
      setForm({ name: '', grade: '', guardian: '' });
      setStatus('Student added');
    }
  };

  const handleAddAnnouncement = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(announcementForm)
    });

    if (response.ok) {
      const created = await response.json();
      setAnnouncements(prev => [created, ...prev]);
      setAnnouncementForm({ title: '', detail: '' });
      setStatus('Announcement posted');
    }
  };

  const handleAttendanceToggle = async (studentId, status) => {
    const response = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, status })
    });
    if (response.ok) {
      const saved = await response.json();
      setAttendance(prev => [{ id: saved.id, student_id: saved.studentId, status: saved.status, name: '' }, ...prev]);
      setStatus('Attendance saved');
    }
  };

  const logout = () => {
    localStorage.removeItem('schoolms-user');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <p className="eyebrow">SCHOOL MANAGEMENT</p>
          <h1>Scholarly</h1>
          <p className="muted">Sign in with a demo account to access the school portal.</p>
          <form onSubmit={handleLogin} className="form-stack">
            <input value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} placeholder="Email" required />
            <input type="password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="Password" required />
            <button className="primary-btn" type="submit">Sign in</button>
          </form>
          <div className="demo-list">
            <button type="button" onClick={() => setLoginForm({ email: 'ava@student.edu', password: 'student123' })}>Student demo</button>
            <button type="button" onClick={() => setLoginForm({ email: 'maya@teacher.edu', password: 'teacher123' })}>Teacher demo</button>
            <button type="button" onClick={() => setLoginForm({ email: 'admin@school.edu', password: 'admin123' })}>Admin demo</button>
          </div>
          {error && <p className="status-text">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-badge">S</div>
          <div>
            <h1>Scholarly</h1>
            <p>Role-based school portal</p>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map(item => (
            <button key={item} className={`nav-item ${activeView === item ? 'active' : ''}`} onClick={() => setActiveView(item)}>
              {item}
            </button>
          ))}
        </nav>

        <button className="secondary-btn" onClick={logout}>Sign out</button>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">WELCOME BACK</p>
            <h2>{activeView}</h2>
          </div>
          <div className="profile-pill">
            <span>{user.initials}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>
          </div>
        </header>

        <section className="hero-card">
          <div>
            <p className="eyebrow">TODAY</p>
            <h3>Attendance and records are now backed by a live database.</h3>
          </div>
          <button className="primary-btn" onClick={loadData}>Refresh</button>
        </section>

        {status && <p className="status-text">{status}</p>}

        {activeView === 'Dashboard' && (
          <div className="card-grid">
            <article className="card">
              <h4>Overview</h4>
              <ul>
                <li>Students enrolled: {students.length}</li>
                <li>Teachers active: {teachers.length}</li>
                <li>Attendance updates: {attendance.length}</li>
              </ul>
            </article>
            <article className="card">
              <h4>Announcements</h4>
              {(user.role === 'admin' || user.role === 'teacher') && (
                <form onSubmit={handleAddAnnouncement} className="form-stack compact-form">
                  <input value={announcementForm.title} onChange={e => setAnnouncementForm({ ...announcementForm, title: e.target.value })} placeholder="Title" required />
                  <input value={announcementForm.detail} onChange={e => setAnnouncementForm({ ...announcementForm, detail: e.target.value })} placeholder="Details" required />
                  <button className="primary-btn" type="submit">Post</button>
                </form>
              )}
              {announcements.map(item => (
                <div key={item.id} className="list-row">
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
              ))}
            </article>
          </div>
        )}

        {activeView === 'Students' && (
          <div className="card-grid single-column">
            {(user.role === 'admin' || user.role === 'teacher') && (
              <article className="card">
                <h4>Add student</h4>
                <form onSubmit={handleAddStudent} className="form-stack">
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Student name" required />
                  <input value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })} placeholder="Grade" required />
                  <input value={form.guardian} onChange={e => setForm({ ...form, guardian: e.target.value })} placeholder="Guardian" required />
                  <button className="primary-btn" type="submit">Save student</button>
                </form>
              </article>
            )}
            <article className="card">
              <h4>Student roster</h4>
              {students.map(student => (
                <div key={student.id} className="list-row">
                  <strong>{student.name}</strong>
                  <span>{student.grade} • {student.guardian}</span>
                </div>
              ))}
            </article>
          </div>
        )}

        {activeView === 'Attendance' && (
          <article className="card">
            <h4>Attendance</h4>
            {students.map(student => (
              <div key={student.id} className="list-row">
                <strong>{student.name}</strong>
                <div className="pill-row">
                  <button className="pill-btn" onClick={() => handleAttendanceToggle(student.id, 'Present')}>Present</button>
                  <button className="pill-btn" onClick={() => handleAttendanceToggle(student.id, 'Absent')}>Absent</button>
                </div>
              </div>
            ))}
          </article>
        )}

        {activeView === 'Grades' && (
          <article className="card">
            <h4>Grades</h4>
            {grades.map(grade => (
              <div key={grade.id} className="list-row">
                <strong>{grade.name}</strong>
                <span>{grade.subject}: {grade.score}%</span>
              </div>
            ))}
          </article>
        )}

        {activeView === 'Teachers' && (
          <article className="card">
            <h4>Teachers</h4>
            {teachers.map(teacher => (
              <div key={teacher.id} className="list-row">
                <strong>{teacher.name}</strong>
                <span>{teacher.subject} • {teacher.status}</span>
              </div>
            ))}
          </article>
        )}

        {activeView === 'Fees' && (
          <article className="card">
            <h4>Fee status</h4>
            <div className="list-row"><strong>Collected</strong><span>$42,860</span></div>
            <div className="list-row"><strong>Pending</strong><span>3 families</span></div>
          </article>
        )}

        {activeView === 'My classes' && (
          <article className="card">
            <h4>My classes</h4>
            <div className="list-row"><strong>Mathematics</strong><span>Room 204</span></div>
            <div className="list-row"><strong>Physics</strong><span>Lab 3</span></div>
          </article>
        )}
      </main>
    </div>
  );
}
