'use client';

import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
// Load react-easy-crop dynamically on client to avoid build-time module resolution in Docker
const noop = () => null;

const initialLoginForm = { identifier: 'ava@student.edu', password: 'student123', otp: '' };
const initialResetForm = { identifier: 'ava@student.edu', otp: '', newPassword: '' };

const defaultSubjectList = [
  { name: 'Mathematics', teacher: 'Maya Patel', room: 'Room 204' },
  { name: 'English', teacher: 'Omar Hassan', room: 'Room 114' },
  { name: 'Physics', teacher: 'Aisha Khan', room: 'Lab 3' },
  { name: 'Biology', teacher: 'Grace James', room: 'Lab 2' },
  { name: 'Computer Science', teacher: 'Daniel Reed', room: 'Tech Hub' },
  { name: 'History', teacher: 'Liam Brooks', room: 'Room 306' },
];

const defaultTimetable = [
  { day: 'Monday', slots: ['Math • 9:00 AM', 'English • 11:00 AM', 'Science • 2:00 PM'] },
  { day: 'Tuesday', slots: ['Physics • 9:30 AM', 'Art • 1:00 PM', 'Computer Science • 3:00 PM'] },
  { day: 'Wednesday', slots: ['Biology • 9:00 AM', 'History • 10:30 AM', 'Sports • 2:30 PM'] },
  { day: 'Thursday', slots: ['Mathematics • 8:30 AM', 'English • 12:00 PM', 'Coding Lab • 3:00 PM'] },
  { day: 'Friday', slots: ['Physics • 9:00 AM', 'Geography • 11:30 AM', 'Club • 3:00 PM'] },
];

const defaultGradeSummary = [
  { subject: 'Mathematics', grade: 'A', average: 92 },
  { subject: 'English', grade: 'A-', average: 88 },
  { subject: 'Physics', grade: 'A', average: 94 },
  { subject: 'Biology', grade: 'B+', average: 84 },
  { subject: 'Computer Science', grade: 'A+', average: 97 },
];

const defaultTestCopies = [
  { title: 'Unit Test - Algebra', subject: 'Mathematics', score: '92%', status: 'Checked' },
  { title: 'Essay Review', subject: 'English', score: '88%', status: 'Reviewed' },
  { title: 'Motion Quiz', subject: 'Physics', score: '95%', status: 'Published' },
  { title: 'Lab Test', subject: 'Biology', score: '86%', status: 'Pending' },
];

const defaultSyllabusCoverage = [
  { subject: 'Mathematics', progress: 86, target: 'Algebra and geometry complete' },
  { subject: 'English', progress: 78, target: 'Poetry unit in progress' },
  { subject: 'Physics', progress: 91, target: 'Motion and forces completed' },
  { subject: 'History', progress: 68, target: 'World wars revision pending' },
];

const defaultBusRoutes = [
  { route: 'North Loop', driver: 'Ravi Kumar', time: '7:15 AM', seats: 18 },
  { route: 'City Center', driver: 'Nisha Roy', time: '7:40 AM', seats: 14 },
  { route: 'Hill View', driver: 'Arjun Sen', time: '8:00 AM', seats: 12 },
];

export default function Page() {
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('Dashboard');
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [grades, setGrades] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [fees, setFees] = useState([]);
  const [subjectList, setSubjectList] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [testCopies, setTestCopies] = useState([]);
  const [syllabusCoverage, setSyllabusCoverage] = useState([]);
  const [busRoutes, setBusRoutes] = useState([]);
  const [form, setForm] = useState({ name: '', grade: '', guardian: '' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', detail: '' });
  const [assignmentForm, setAssignmentForm] = useState({ title: '', subject: 'Mathematics', dueDate: '2026-08-20', teacher: 'Maya Patel' });
  const [feeForm, setFeeForm] = useState({ studentId: '', amount: '', dueDate: '2026-08-20', status: 'Pending' });
  const [testForm, setTestForm] = useState({ title: '', subject: 'Mathematics', score: '0%', status: 'Pending' });
  const [syllabusForm, setSyllabusForm] = useState({ subject: 'Mathematics', progress: 0, target: '' });
  const [routeForm, setRouteForm] = useState({ route: '', driver: '', time: '', seats: 12 });
  const [loginForm, setLoginForm] = useState(initialLoginForm);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Profile editing state
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ username: '', profilePic: '' });
  // Upload/crop helper state
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState('');
  const [cropping, setCropping] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadUser = async () => {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const profile = await response.json();
        setUser(profile);
        setProfileForm({ username: profile.username || '', profilePic: profile.profilePic || '' });
      }
    };

    loadUser();
  }, []);

  const loadData = async () => {
    const [studentsRes, teachersRes, announcementsRes, attendanceRes, gradesRes, assignmentsRes, feesRes, subjectsRes, timetableRes, testsRes, syllabusRes, transportRes] = await Promise.all([
      fetch('/api/students').then((res) => res.json()),
      fetch('/api/teachers').then((res) => res.json()),
      fetch('/api/announcements').then((res) => res.json()),
      fetch('/api/attendance').then((res) => res.json()),
      fetch('/api/grades').then((res) => res.json()),
      fetch('/api/assignments').then((res) => res.json()),
      fetch('/api/fees').then((res) => res.json()),
      fetch('/api/subjects').then((res) => res.json()),
      fetch('/api/timetable').then((res) => res.json()),
      fetch('/api/tests').then((res) => res.json()),
      fetch('/api/syllabus').then((res) => res.json()),
      fetch('/api/transport').then((res) => res.json()),
    ]);

    setStudents(studentsRes);
    setTeachers(teachersRes);
    setAnnouncements(announcementsRes);
    setAttendance(attendanceRes);
    setGrades(gradesRes);
    setAssignments(assignmentsRes);
    setFees(feesRes);
    setSubjectList(subjectsRes);
    setTimetable(timetableRes);
    setTestCopies(testsRes);
    setSyllabusCoverage(syllabusRes);
    setBusRoutes(transportRes);
  };

  const loadDataForView = async (view) => {
    if (!user) return;
    setLoading(true);
    try {
      switch (view) {
        case 'Students': {
          const studentsRes = await fetch('/api/students').then((r) => r.json());
          setStudents(studentsRes);
          break;
        }
        case 'Attendance': {
          const studentsRes = await fetch('/api/students').then((r) => r.json());
          const attendanceRes = await fetch('/api/attendance').then((r) => r.json());
          setStudents(studentsRes);
          setAttendance(attendanceRes);
          break;
        }
        case 'Grades': {
          const gradesRes = await fetch('/api/grades').then((r) => r.json());
          setGrades(gradesRes);
          break;
        }
        case 'Tests': {
          const testsRes = await fetch('/api/tests').then((r) => r.json());
          setTestCopies(testsRes);
          break;
        }
        case 'Syllabus': {
          const syllabusRes = await fetch('/api/syllabus').then((r) => r.json());
          setSyllabusCoverage(syllabusRes);
          break;
        }
        case 'Assignments': {
          const assignmentsRes = await fetch('/api/assignments').then((r) => r.json());
          setAssignments(assignmentsRes);
          break;
        }
        case 'Fees': {
          const feesRes = await fetch('/api/fees').then((r) => r.json());
          setFees(feesRes);
          break;
        }
        case 'Transport': {
          const transportRes = await fetch('/api/transport').then((r) => r.json());
          setBusRoutes(transportRes);
          break;
        }
        default: {
          // Dashboard or other views: fetch small set
          const [studentsRes, teachersRes, announcementsRes] = await Promise.all([
            fetch('/api/students').then((r) => r.json()),
            fetch('/api/teachers').then((r) => r.json()),
            fetch('/api/announcements').then((r) => r.json()),
          ]);
          setStudents(studentsRes);
          setTeachers(teachersRes);
          setAnnouncements(announcementsRes);
        }
      }
    } catch (e) {
      console.error('loadDataForView error', e);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDataForView(activeView);
    }
  }, [user]);

  useEffect(() => {
    // when user switches active view, load only required data
    if (user) loadDataForView(activeView);
  }, [activeView, user]);

  useEffect(() => {
    if (students.length && !feeForm.studentId) {
      setFeeForm((prev) => ({ ...prev, studentId: String(students[0].id) }));
    }
  }, [students, feeForm.studentId]);

  const displayedSubjectList = subjectList.length ? subjectList : defaultSubjectList;
  const displayedTimetable = timetable.length ? timetable : defaultTimetable;
  const displayedTestCopies = testCopies.length ? testCopies : defaultTestCopies;
  const displayedSyllabusCoverage = syllabusCoverage.length ? syllabusCoverage : defaultSyllabusCoverage;
  const displayedBusRoutes = busRoutes.length ? busRoutes : defaultBusRoutes;

  const gradeSummary = useMemo(() => {
    if (!grades.length) return defaultGradeSummary;

    const mapped = grades.reduce((acc, grade) => {
      const score = Number(grade.score || 0);
      const subject = grade.subject || 'General';
      const entry = acc[subject] || { total: 0, count: 0 };
      entry.total += score;
      entry.count += 1;
      acc[subject] = entry;
      return acc;
    }, {});

    return Object.entries(mapped).map(([subject, data]) => {
      const average = Math.round(data.total / data.count);
      const grade = average >= 96 ? 'A+' : average >= 90 ? 'A' : average >= 85 ? 'A-' : average >= 80 ? 'B+' : average >= 75 ? 'B' : 'C';
      return { subject, average, grade };
    });
  }, [grades]);

  const navItems = useMemo(() => {
    if (user?.role === 'student') return ['Dashboard', 'My classes', 'Attendance', 'Grades', 'Tests', 'Syllabus', 'Assignments', 'Fees', 'Transport'];
    if (user?.role === 'teacher') return ['Dashboard', 'Students', 'Attendance', 'Grades', 'Tests', 'Syllabus', 'Assignments', 'Fees', 'Teachers', 'Transport'];
    return ['Dashboard', 'Students', 'Attendance', 'Grades', 'Tests', 'Syllabus', 'Assignments', 'Fees', 'Teachers', 'Transport'];
  }, [user]);

  const createAuthPayload = (identifier) => {
    const payload = {};
    if (!identifier) return payload;
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) {
      payload.email = trimmed;
    } else if (/^\d+$/.test(trimmed)) {
      payload.phone = trimmed;
    } else {
      payload.username = trimmed;
    }
    return payload;
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setStatus('');

    const payload = {
      ...createAuthPayload(loginForm.identifier),
      password: loginForm.password,
      otp: loginForm.otp,
    };

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const payloadJson = await response.json();
    if (!response.ok) {
      setError(payloadJson.error || 'Login failed');
      return;
    }

    setUser(payloadJson);
    setStatus('Signed in successfully');
  };

  const handleRequestOtp = async () => {
    setStatus('');
    setError('');
    setResetStatus('');
    setResetError('');

    const payload = createAuthPayload(loginForm.identifier);
    if (!payload.email && !payload.username && !payload.phone) {
      setError('Enter email, username, or phone to request OTP');
      return;
    }

    const response = await fetch('/api/auth/request-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      setError(result.error || 'Unable to request OTP');
      return;
    }

    setStatus('OTP requested. Check your email or phone for the code.');
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setResetError('');
    setResetStatus('');

    const payload = {
      ...createAuthPayload(resetForm.identifier),
      otp: resetForm.otp,
      newPassword: resetForm.newPassword,
    };

    const response = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      setResetError(result.error || 'Unable to reset password');
      return;
    }

    setResetStatus('Password updated successfully. You can login with the new password.');
    setResetForm(initialResetForm);
  };

  // Handle profile save. Sends profileForm to the server; if profilePic is a data URL the server stores it directly in PostgreSQL.
  const handleSaveProfile = async (event) => {
    event && event.preventDefault && event.preventDefault();
    if (!user) return;
    setStatus('');
    setError('');
    try {
      const response = await fetch(`/api/auth/me`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        setError(err.error || 'Failed to update profile');
        return;
      }
      const updated = await response.json();
      setUser(updated);
      setProfileOpen(false);
      setPreviewSrc('');
      setSelectedImageFile(null);
      setStatus('Profile updated');
    } catch (e) {
      console.error(e);
      setError('Failed to update profile');
    }
  };

  // File selection -> preview as data URL
  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setSelectedImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      setPreviewSrc(result);
      setProfileForm((prev) => ({ ...prev, profilePic: result }));
    };
    reader.readAsDataURL(file);
  };

  // Helper to create an Image element from a URL
  const createImage = (url) => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });

  // Returns a data URL for the cropped area using a canvas
  const getCroppedImg = async (imageSrc, pixelCrop) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );
    // Resize to 256x256
    const outCanvas = document.createElement('canvas');
    const outSize = 256;
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const outCtx = outCanvas.getContext('2d');
    outCtx.drawImage(canvas, 0, 0, outCanvas.width, outCanvas.height);
    return outCanvas.toDataURL('image/png');
  };

  // Cropper states
  const [CropperComponent, setCropperComponent] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // Dynamically import react-easy-crop on the client when we need it
  useEffect(() => {
    let mounted = true;
    if (previewSrc && !CropperComponent) {
      import('react-easy-crop')
        .then((mod) => {
          if (mounted) setCropperComponent(() => mod.default || mod);
        })
        .catch((err) => {
          console.warn('react-easy-crop not available, falling back to simple crop', err);
        });
    }
    return () => {
      mounted = false;
    };
  }, [previewSrc, CropperComponent]);

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const applyCropperCrop = async () => {
    if (!previewSrc || !croppedAreaPixels) return;
    try {
      setCropping(true);
      const dataUrl = await getCroppedImg(previewSrc, croppedAreaPixels);
      setProfileForm((p) => ({ ...p, profilePic: dataUrl }));
      setPreviewSrc('');
      setSelectedImageFile(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    } catch (err) {
      console.error('Cropper failed', err);
      setError('Failed to crop image');
    } finally {
      setCropping(false);
    }
  };

  const handleToggleProfile = () => {
    setProfileOpen((s) => !s);
    // reset form to current user values
    setProfileForm({ username: user?.username || '', profilePic: user?.profilePic || '' });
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
        status: 'Present',
      }),
    });

    if (response.ok) {
      const created = await response.json();
      setStudents((prev) => [created, ...prev]);
      setForm({ name: '', grade: '', guardian: '' });
      setStatus('Student added');
    }
  };

  const handleAddAnnouncement = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(announcementForm),
    });

    if (response.ok) {
      const created = await response.json();
      setAnnouncements((prev) => [created, ...prev]);
      setAnnouncementForm({ title: '', detail: '' });
      setStatus('Announcement posted');
    }
  };

  const handleAddAssignment = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assignmentForm),
    });

    if (response.ok) {
      const created = await response.json();
      setAssignments((prev) => [created, ...prev]);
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
        dueDate: feeForm.dueDate,
      }),
    });

    if (response.ok) {
      const created = await response.json();
      setFees((prev) => [created, ...prev]);
      setFeeForm((prev) => ({ ...prev, amount: '', dueDate: '2026-08-20' }));
      setStatus('Fee record saved');
    }
  };

  const handleAddTest = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testForm),
    });

    if (response.ok) {
      const created = await response.json();
      setTestCopies((prev) => [created, ...prev]);
      setTestForm({ title: '', subject: 'Mathematics', score: '0%', status: 'Pending' });
      setStatus('Test copy saved');
    }
  };

  const handleAddSyllabus = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/syllabus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(syllabusForm),
    });

    if (response.ok) {
      const created = await response.json();
      setSyllabusCoverage((prev) => [created, ...prev]);
      setSyllabusForm({ subject: 'Mathematics', progress: 0, target: '' });
      setStatus('Syllabus item saved');
    }
  };

  const handleAddRoute = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/transport', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(routeForm),
    });

    if (response.ok) {
      const created = await response.json();
      setBusRoutes((prev) => [created, ...prev]);
      setRouteForm({ route: '', driver: '', time: '', seats: 12 });
      setStatus('Route saved');
    }
  };

  const handleAttendanceToggle = async (studentId, status) => {
    const response = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, status }),
    });

    if (response.ok) {
      const saved = await response.json();
      setAttendance((prev) => [{ id: saved.id, studentId: saved.studentId, status: saved.status, recordedOn: saved.recordedOn }, ...prev]);
      setStatus('Attendance saved');
    }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setStatus('Signed out');
  };

  if (!user) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-700 to-emerald-500 p-5 flex items-center justify-center">
        <div className="w-full max-w-md rounded-3xl bg-white/95 p-7 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">School Management</p>
          <h1 className="mt-3 text-4xl font-bold text-slate-900">Scholarly</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in with a demo account to access the school portal.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-3">
            <input
              value={loginForm.identifier}
              onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
              placeholder="Email, username, or phone"
              className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none ring-0 focus:border-emerald-500"
              required
            />
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              placeholder="Password"
              className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none ring-0 focus:border-emerald-500"
              required
            />
            <button type="submit" className="w-full rounded-full bg-emerald-700 px-4 py-3 font-medium text-white shadow-md transition hover:bg-emerald-800">
              Sign in
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setLoginForm({ identifier: 'ava@student.edu', password: 'student123', otp: '' })} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">Student demo</button>
            <button type="button" onClick={() => setLoginForm({ identifier: 'maya@teacher.edu', password: 'teacher123', otp: '' })} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">Teacher demo</button>
            <button type="button" onClick={() => setLoginForm({ identifier: 'admin@school.edu', password: 'admin123', otp: '' })} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">Admin demo</button>
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:p-6">
        <aside className={`rounded-3xl bg-emerald-900 p-5 text-white shadow-soft ${sidebarOpen ? 'block' : 'hidden'} md:block`}>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-amber-300 text-lg font-black text-emerald-900">S</div>
            <div>
              <h1 className="text-2xl font-bold">Scholarly</h1>
              <p className="text-sm text-emerald-100">Role-based portal</p>
            </div>
          </div>

          <button onClick={() => setSidebarOpen(false)} className="mt-4 md:hidden rounded-md bg-white/10 px-3 py-2 text-xs">Close menu</button>

          <nav className="mt-8 space-y-2">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => setActiveView(item)}
                className={`w-full rounded-xl px-3 py-3 text-left text-sm font-medium transition ${activeView === item ? 'bg-white/15 text-white' : 'text-emerald-100 hover:bg-white/10'}`}
              >
                {item}
              </button>
            ))}
          </nav>

          <button onClick={logout} className="mt-8 w-full rounded-xl border border-white/20 bg-white/5 px-3 py-3 text-sm font-medium text-white transition hover:bg-white/10">
            Sign out
          </button>
        </aside>

        <main className="space-y-5">
          <header className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3 md:hidden">
              <button onClick={() => setSidebarOpen((s) => !s)} className="rounded-md bg-slate-100 px-3 py-2">☰</button>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">Welcome back</p>
              <h2 className="mt-1 text-2xl font-bold">{activeView}</h2>
            </div>
            <div className="flex items-center gap-3 rounded-full bg-slate-50 px-3 py-2">
             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-fuchsia-500 via-yellow-300 to-orange-500 p-[2px] shadow-sm">
               <img src={user.profilePic || '/default-avatar.png'} alt="avatar" className="h-full w-full rounded-full border-2 border-white object-cover" />
             </div>
             <div>
               <strong className="block text-sm">{user.name}</strong>
               <small className="text-xs capitalize text-slate-500">{user.role}</small>
             </div>
             <div className="ml-3 flex gap-2">
               <button onClick={handleToggleProfile} className="text-xs rounded-md border px-2 py-1">Edit profile</button>
             </div>
            </div>
          </header>

          {profileOpen && (
            <div className="rounded-3xl bg-white p-4 shadow-soft">
              <h4 className="text-sm font-semibold">Edit profile</h4>
              <form onSubmit={handleSaveProfile} className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="flex flex-col gap-2">
                  <input value={profileForm.username} onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })} placeholder="Username" className="rounded-xl border border-slate-200 px-3 py-2.5" />
                  <div className="flex items-center gap-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-fuchsia-500 via-yellow-300 to-orange-500 p-[2px] shadow-sm">
                      <img src={profileForm.profilePic || '/default-avatar.png'} alt="preview" className="h-full w-full rounded-full border-2 border-white object-cover" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-full bg-emerald-700 px-3 py-2 text-sm font-medium text-white">Upload image</button>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                      </div>
                      <p className="text-sm text-slate-500">Choose a photo from your device or paste an image URL below.</p>
                      <small className="text-xs text-slate-500">Paste an image URL below</small>
                      <input value={profileForm.profilePic} onChange={(e) => setProfileForm({ ...profileForm, profilePic: e.target.value })} placeholder="Profile picture URL" className="rounded-xl border border-slate-200 px-3 py-2.5" />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Save</button>
                  <button type="button" onClick={() => { setProfileOpen(false); setPreviewSrc(''); setSelectedImageFile(null); }} className="rounded-full border px-4 py-2.5 text-sm">Cancel</button>
                </div>
              </form>
            </div>
          )}

          <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">Today</p>
              <h3 className="mt-1 text-xl font-semibold">Attendance and records are now backed by a live database.</h3>
            </div>
            <button onClick={loadData} className="rounded-full bg-emerald-700 px-4 py-3 font-medium text-white transition hover:bg-emerald-800">
              Refresh
            </button>
          </section>

          {status && <p className="text-sm font-medium text-emerald-700">{status}</p>}

          {loading && (
            <div className="flex items-center gap-2">
              <div className="spinner" aria-hidden />
              <span className="text-sm text-slate-600">Loading...</span>
            </div>
          )}

          {activeView === 'Dashboard' && (
            <div className="grid gap-5 md:grid-cols-2">
              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Overview</h4>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li>Students enrolled: {students.length}</li>
                  <li>Teachers active: {teachers.length}</li>
                  <li>Attendance updates: {attendance.length}</li>
                  <li>Assignments due: {assignments.length}</li>
                  <li>Pending fees: {fees.filter((fee) => fee.status === 'Pending').length}</li>
                </ul>
              </article>

              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Announcements</h4>
                {(user.role === 'admin' || user.role === 'teacher') && (
                  <form onSubmit={handleAddAnnouncement} className="mt-4 space-y-3">
                    <input value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} placeholder="Title" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={announcementForm.detail} onChange={(e) => setAnnouncementForm({ ...announcementForm, detail: e.target.value })} placeholder="Details" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Post</button>
                  </form>
                )}
                <div className="mt-4 space-y-3">
                  {announcements.map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                      <strong className="block text-sm">{item.title}</strong>
                      <span className="mt-1 block text-xs text-slate-600">{item.detail}</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-3xl bg-white p-5 shadow-soft md:col-span-2">
                <h4 className="text-lg font-semibold">Subject list</h4>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {displayedSubjectList.map((subject) => (
                    <div key={subject.name} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <strong className="text-sm">{subject.name}</strong>
                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">Core</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600">Teacher: {subject.teacher}</p>
                      <p className="text-xs text-slate-500">{subject.room}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-3xl bg-white p-5 shadow-soft md:col-span-2">
                <h4 className="text-lg font-semibold">Timetable</h4>
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                  {displayedTimetable.map((day) => (
                    <div key={day.day} className="rounded-2xl border border-slate-200 p-3">
                      <h5 className="text-sm font-semibold text-emerald-700">{day.day}</h5>
                      <ul className="mt-3 space-y-2 text-xs text-slate-600">
                        {day.slots.map((slot) => (
                          <li key={slot} className="rounded-lg bg-slate-50 px-2 py-1.5">{slot}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'Students' && (
            <div className="grid gap-5">
              {(user.role === 'admin' || user.role === 'teacher') && (
                <article className="rounded-3xl bg-white p-5 shadow-soft">
                  <h4 className="text-lg font-semibold">Add student</h4>
                  <form onSubmit={handleAddStudent} className="mt-4 space-y-3">
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Student name" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="Grade" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={form.guardian} onChange={(e) => setForm({ ...form, guardian: e.target.value })} placeholder="Guardian" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Save student</button>
                  </form>
                </article>
              )}

              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Student roster</h4>
                <div className="mt-4 space-y-3">
                  {students.map((student) => (
                    <div key={student.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                      <div>
                        <strong className="block text-sm">{student.name}</strong>
                        <span className="text-xs text-slate-600">{student.grade} • {student.guardian}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'Attendance' && (
            <article className="rounded-3xl bg-white p-5 shadow-soft">
              <h4 className="text-lg font-semibold">Attendance</h4>
              <div className="mt-4 space-y-3">
                {students.map((student) => (
                  <div key={student.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                    <strong className="text-sm">{student.name}</strong>
                    <div className="flex gap-2">
                      <button onClick={() => handleAttendanceToggle(student.id, 'Present')} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700">Present</button>
                      <button onClick={() => handleAttendanceToggle(student.id, 'Absent')} className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700">Absent</button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )}

          {activeView === 'Grades' && (
            <div className="grid gap-5">
              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Grades</h4>
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                  {gradeSummary.map((item) => (
                    <div key={item.subject} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-500">{item.subject}</p>
                      <p className="mt-3 text-2xl font-bold text-emerald-700">{item.grade}</p>
                      <p className="text-xs text-slate-600">Average {item.average}%</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Detailed marks</h4>
                <div className="mt-4 space-y-3">
                  {grades.map((grade) => (
                    <div key={grade.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                      <strong className="text-sm">{grade.studentName || 'Student'}</strong>
                      <span className="text-xs text-slate-600">{grade.subject}: {grade.score}%</span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'Tests' && (
            <div className="grid gap-5">
              {(user.role === 'admin' || user.role === 'teacher') && (
                <article className="rounded-3xl bg-white p-5 shadow-soft">
                  <h4 className="text-lg font-semibold">Create test copy</h4>
                  <form onSubmit={handleAddTest} className="mt-4 space-y-3">
                    <input value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} placeholder="Test title" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={testForm.subject} onChange={(e) => setTestForm({ ...testForm, subject: e.target.value })} placeholder="Subject" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={testForm.score} onChange={(e) => setTestForm({ ...testForm, score: e.target.value })} placeholder="Score" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <select value={testForm.status} onChange={(e) => setTestForm({ ...testForm, status: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5">
                      <option value="Pending">Pending</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Checked">Checked</option>
                      <option value="Published">Published</option>
                    </select>
                    <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Save test</button>
                  </form>
                </article>
              )}
              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Test copies</h4>
                <div className="mt-4 space-y-3">
                  {displayedTestCopies.map((item) => (
                    <div key={item.title} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                      <div>
                        <strong className="block text-sm">{item.title}</strong>
                        <span className="text-xs text-slate-600">{item.subject}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-emerald-700">{item.score}</div>
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">{item.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'Syllabus' && (
            <div className="grid gap-5">
              {(user.role === 'admin' || user.role === 'teacher') && (
                <article className="rounded-3xl bg-white p-5 shadow-soft">
                  <h4 className="text-lg font-semibold">Add syllabus item</h4>
                  <form onSubmit={handleAddSyllabus} className="mt-4 space-y-3">
                    <input value={syllabusForm.subject} onChange={(e) => setSyllabusForm({ ...syllabusForm, subject: e.target.value })} placeholder="Subject" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input type="number" min="0" max="100" value={syllabusForm.progress} onChange={(e) => setSyllabusForm({ ...syllabusForm, progress: Number(e.target.value) })} placeholder="Progress" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={syllabusForm.target} onChange={(e) => setSyllabusForm({ ...syllabusForm, target: e.target.value })} placeholder="Target" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Save syllabus</button>
                  </form>
                </article>
              )}
              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Syllabus coverage</h4>
                <div className="mt-4 space-y-4">
                  {displayedSyllabusCoverage.map((item) => (
                    <div key={item.subject} className="rounded-xl border border-slate-200 p-3">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <strong className="text-sm">{item.subject}</strong>
                        <span className="text-xs text-slate-600">{item.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${item.progress}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-slate-600">{item.target}</p>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'Assignments' && (
            <div className="grid gap-5">
              {(user.role === 'admin' || user.role === 'teacher') && (
                <article className="rounded-3xl bg-white p-5 shadow-soft">
                  <h4 className="text-lg font-semibold">Create assignment</h4>
                  <form onSubmit={handleAddAssignment} className="mt-4 space-y-3">
                    <input value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} placeholder="Assignment title" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={assignmentForm.subject} onChange={(e) => setAssignmentForm({ ...assignmentForm, subject: e.target.value })} placeholder="Subject" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input type="date" value={assignmentForm.dueDate} onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input value={assignmentForm.teacher} onChange={(e) => setAssignmentForm({ ...assignmentForm, teacher: e.target.value })} placeholder="Teacher" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Save assignment</button>
                  </form>
                </article>
              )}

              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Assignments</h4>
                <div className="mt-4 space-y-3">
                  {assignments.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                      <div>
                        <strong className="block text-sm">{item.title}</strong>
                        <span className="text-xs text-slate-600">{item.subject} • {item.teacher}</span>
                      </div>
                      <span className="text-xs text-slate-600">Due {item.dueDate}</span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'Teachers' && (
            <article className="rounded-3xl bg-white p-5 shadow-soft">
              <h4 className="text-lg font-semibold">Teachers</h4>
              <div className="mt-4 space-y-3">
                {teachers.map((teacher) => (
                  <div key={teacher.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                    <div>
                      <strong className="block text-sm">{teacher.name}</strong>
                      <span className="text-xs text-slate-600">{teacher.subject} • {teacher.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )}

          {activeView === 'Fees' && (
            <div className="grid gap-5">
              {(user.role === 'admin' || user.role === 'teacher') && (
                <article className="rounded-3xl bg-white p-5 shadow-soft">
                  <h4 className="text-lg font-semibold">Add fee entry</h4>
                  <form onSubmit={handleAddFee} className="mt-4 space-y-3">
                    <select value={feeForm.studentId} onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required>
                      <option value="">Select student</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>{student.name}</option>
                      ))}
                    </select>
                    <input type="number" min="0" value={feeForm.amount} onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })} placeholder="Amount" className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <input type="date" value={feeForm.dueDate} onChange={(e) => setFeeForm({ ...feeForm, dueDate: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" required />
                    <select value={feeForm.status} onChange={(e) => setFeeForm({ ...feeForm, status: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5">
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                    </select>
                    <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white">Save fee</button>
                  </form>
                </article>
              )}

              <article className="rounded-3xl bg-white p-5 shadow-soft">
                <h4 className="text-lg font-semibold">Fee status</h4>
                <div className="mt-4 space-y-3">
                  {fees.map((fee) => (
                    <div key={fee.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                      <div>
                        <strong className="block text-sm">{fee.studentName}</strong>
                        <span className="text-xs text-slate-600">{fee.studentGrade}</span>
                      </div>
                      <span className="text-xs text-slate-600">{fee.status} • ${Number(fee.amount).toLocaleString()} • {fee.dueDate}</span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          )}

          {activeView === 'My classes' && (
            <article className="rounded-3xl bg-white p-5 shadow-soft">
              <h4 className="text-lg font-semibold">My classes</h4>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3"><strong className="text-sm">Mathematics</strong><span className="text-xs text-slate-600">Room 204</span></div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3"><strong className="text-sm">Physics</strong><span className="text-xs text-slate-600">Lab 3</span></div>
              </div>
            </article>
          )}

          {activeView === 'Transport' && (
            <article className="rounded-3xl bg-white p-5 shadow-soft">
              <h4 className="text-lg font-semibold">School transport</h4>
              <div className="mt-4 space-y-3">
                {displayedBusRoutes.map((route) => (
                  <div key={route.route} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                    <div>
                      <strong className="block text-sm">{route.route}</strong>
                      <span className="text-xs text-slate-600">Driver: {route.driver}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-600">{route.time}</div>
                      <div className="text-[10px] uppercase tracking-wide text-emerald-700">{route.seats} seats</div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )}
        </main>
      </div>
    </div>
  );
}
