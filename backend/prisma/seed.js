import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

async function main() {
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    console.log('Seed already applied.');
    return;
  }

  await prisma.user.createMany({
    data: [
      { name: 'Ava Wilson', email: 'ava@student.edu', username: 'ava.student', phone: '5550001111', password: hashPassword('student123'), role: 'student', grade: 'Grade 10A', section: '10A', profilePic: 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=facearea&facepad=4&w=256&h=256', initials: 'AW' },
      { name: 'Maya Patel', email: 'maya@teacher.edu', username: 'maya.teacher', phone: '5550002222', password: hashPassword('teacher123'), role: 'teacher', grade: 'Mathematics', section: 'Math Dept', profilePic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=4&w=256&h=256', initials: 'MP' },
      { name: 'Alex Morgan', email: 'admin@school.edu', username: 'admin.school', phone: '5550003333', password: hashPassword('admin123'), role: 'admin', grade: 'Administration', section: 'Admin', profilePic: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=facearea&facepad=4&w=256&h=256', initials: 'AM' }
    ]
  });

  await prisma.student.createMany({
    data: [
      { name: 'Ava Wilson', grade: 'Grade 10A', section: '10A', subject: 'Mathematics', guardian: 'Mina Wilson', status: 'Present', email: 'ava@student.edu', attendance: 96 },
      { name: 'Liam Carter', grade: 'Grade 10A', section: '10A', subject: 'Physics', guardian: 'Noah Carter', status: 'Present', email: 'liam@student.edu', attendance: 92 },
      { name: 'Sofia Martin', grade: 'Grade 10A', section: '10A', subject: 'English', guardian: 'Elena Martin', status: 'Absent', email: 'sofia@student.edu', attendance: 89 }
    ]
  });

  await prisma.teacher.createMany({
    data: [
      { name: 'Maya Patel', subject: 'Mathematics', experience: 10, status: 'Available', email: 'maya@teacher.edu', department: 'STEM' },
      { name: 'Omar Hassan', subject: 'English', experience: 8, status: 'Busy', email: 'omar@teacher.edu', department: 'Language' }
    ]
  });

  await prisma.announcement.createMany({
    data: [
      { title: 'Parent-teacher meeting', detail: 'Friday at 4:00 PM' },
      { title: 'Sports day', detail: 'Register before Thursday' }
    ]
  });

  await prisma.assignment.createMany({
    data: [
      { title: 'Algebra Quiz', subject: 'Mathematics', dueDate: '2026-08-12', status: 'Upcoming', teacher: 'Maya Patel' },
      { title: 'Essay Draft', subject: 'English', dueDate: '2026-08-15', status: 'In progress', teacher: 'Omar Hassan' }
    ]
  });

  const students = await prisma.student.findMany();
  await prisma.attendance.createMany({
    data: [
      { studentId: students[0].id, status: 'Present', recordedOn: new Date('2026-08-10') },
      { studentId: students[1].id, status: 'Present', recordedOn: new Date('2026-08-10') },
      { studentId: students[2].id, status: 'Absent', recordedOn: new Date('2026-08-10') }
    ]
  });

  await prisma.grade.createMany({
    data: [
      { studentId: students[0].id, subject: 'Mathematics', score: 88 },
      { studentId: students[0].id, subject: 'English', score: 82 },
      { studentId: students[1].id, subject: 'Mathematics', score: 91 }
    ]
  });

  await prisma.fee.createMany({
    data: [
      { studentId: students[0].id, amount: 240, status: 'Pending', dueDate: '2026-08-18' },
      { studentId: students[1].id, amount: 180, status: 'Paid', dueDate: '2026-08-10' },
      { studentId: students[2].id, amount: 260, status: 'Pending', dueDate: '2026-08-22' }
    ]
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
