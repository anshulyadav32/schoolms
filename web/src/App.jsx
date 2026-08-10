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
  const [assignments, setAssignments] = useState([]);
  const [fees, setFees] = useState([]);
  const [form, setForm] = useState({ name: '', grade: '', guardian: '' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', detail: '' });
  const [assignmentForm, setAssignmentForm] = useState({ title: '', subject: 'Mathematics', dueDate: '2026-08-20', teacher: 'Maya Patel' });
  const [feeForm, setFeeForm] = useState({ studentId: '', amount: '', dueDate: '2026-08-20', status: 'Pending' });
  const [loginForm, setLoginForm] = useState({ email: 'ava@student.edu', password: 'student123' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const [studentsRes, teachersRes, announcementsRes, attendanceRes, gradesRes, assignmentsRes, feesRes] = await Promise.all([
      fetch('/api/students').then(res => res.json()),
      fetch('/api/teachers').then(res => res.json()),
      fetch('/api/announcements').then(res => res.json()),
      fetch('/api/attendance').then(res => res.json()),
      fetch('/api/grades').then(res => res.json()),
      fetch('/api/assignments').then(res => res.json()),
      fetch('/api/fees').then(res => res.json())
    ]);
    setStudents(studentsRes);
    setTeachers(teachersRes);
    setAnnouncements(announcementsRes);
    setAttendance(attendanceRes);
    setGrades(gradesRes);
    setAssignments(assignmentsRes);
    setFees(feesRes);
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  useEffect(() => {
    if (students.length && !feeForm.studentId) {
      setFeeForm(prev => ({ ...prev, studentId: String(students[0].id) }));
    }
  }, [students, feeForm.studentId]);

  const navItems = useMemo(() => {
    if (user?.role === 'student') {
      return ['Dashboard', 'My classes', 'Attendance', 'Grades', 'Assignments', 'Fees'];
    }
    if (user?.role === 'teacher') {
      return ['Dashboard', 'Students', 'Attendance', 'Grades', 'Assignments', 'Fees'];
    }
    return ['Dashboard', 'Students', 'Attendance', 'Grades', 'Assignments', 'Fees', 'Teachers'];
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

  const handleAddAssignment = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assignmentForm)
    });

    if (response.ok) {
      const created = await response.json();
      setAssignments(prev => [created, ...prev]);
      setAssignmentForm({ title: '', subject: 'Mathematics', dueDate: '2026-08-20', teacher: 'Maya Patel' });
      setStatus('Assignment saved');
    }
  };

  const handleAddFee = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/fees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: feeForm.studentId,
        amount: feeForm.amount,
        status: feeForm.status,
        dueDate: feeForm.dueDate
      })
    });

    if (response.ok) {
      const created = await response.json();
      setFees(prev => [created, ...prev]);
      setFeeForm(prev => ({ ...prev, amount: '', dueDate: '2026-08-20' }));
      setStatus('Fee record saved');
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
                <li>Assignments due: {assignments.length}</li>
                <li>Pending fees: {fees.filter(fee => fee.status === 'Pending').length}</li>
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
                <strong>{grade.studentName || 'Student'}</strong>
                <span>{grade.subject}: {grade.score}%</span>
              </div>
            ))}
          </article>
        )}

        {activeView === 'Assignments' && (
          <div className="card-grid single-column">
            {(user.role === 'admin' || user.role === 'teacher') && (
              <article className="card">
                <h4>Create assignment</h4>
                <form onSubmit={handleAddAssignment} className="form-stack">
                  <input value={assignmentForm.title} onChange={e => setAssignmentForm({ ...assignmentForm, title: e.target.value })} placeholder="Assignment title" required />
                  <input value={assignmentForm.subject} onChange={e => setAssignmentForm({ ...assignmentForm, subject: e.target.value })} placeholder="Subject" required />
                  <input type="date" value={assignmentForm.dueDate} onChange={e => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} required />
                  <input value={assignmentForm.teacher} onChange={e => setAssignmentForm({ ...assignmentForm, teacher: e.target.value })} placeholder="Teacher" required />
                  <button className="primary-btn" type="submit">Save assignment</button>
                </form>
              </article>
            )}
            <article className="card">
              <h4>Assignments</h4>
              {assignments.map(item => (
                <div key={item.id} className="list-row">
                  <strong>{item.title}</strong>
                  <span>{item.subject} • {item.dueDate}</span>
                </div>
              ))}
            </article>
          </div>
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
          <div className="card-grid single-column">
            {(user.role === 'admin' || user.role === 'teacher') && (
              <article className="card">
                <h4>Add fee entry</h4>
                <form onSubmit={handleAddFee} className="form-stack">
                  <select value={feeForm.studentId} onChange={e => setFeeForm({ ...feeForm, studentId: e.target.value })} required>
                    <option value="">Select student</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>{student.name}</option>
                    ))}
                  </select>
                  <input type="number" min="0" value={feeForm.amount} onChange={e => setFeeForm({ ...feeForm, amount: e.target.value })} placeholder="Amount" required />
                  <input type="date" value={feeForm.dueDate} onChange={e => setFeeForm({ ...feeForm, dueDate: e.target.value })} required />
                  <select value={feeForm.status} onChange={e => setFeeForm({ ...feeForm, status: e.target.value })}>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                  </select>
                  <button className="primary-btn" type="submit">Save fee</button>
                </form>
              </article>
            )}
            <article className="card">
              <h4>Fee status</h4>
              {fees.map(fee => (
                <div key={fee.id} className="list-row">
                  <strong>{fee.studentName}</strong>
                  <span>{fee.status} • ${Number(fee.amount).toLocaleString()} • {fee.dueDate}</span>
                </div>
              ))}
            </article>
          </div>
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
