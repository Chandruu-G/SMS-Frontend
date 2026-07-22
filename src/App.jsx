import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ThemeProvider } from './theme/ThemeContext';
import { ProtectedRoute, RoleRoute } from './auth/Routes';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Toaster } from 'react-hot-toast';

// Admin Pages
import { Dashboard } from './pages/admin/Dashboard';
import { StudentList } from './pages/admin/StudentList';
import { AdminTeachers } from './pages/admin/AdminTeachers';
import { AdminAnnouncements } from './pages/admin/AdminAnnouncements';
import { AdminLeaveApprovals } from './pages/admin/AdminLeaveApprovals';
import { AdminApprovals } from './pages/admin/AdminApprovals';
import { AdminAssessmentGrades } from './pages/admin/AdminAssessmentGrades';


// Student Pages
import { MyProfile } from './pages/student/MyProfile';
import { StudentDepartment } from './pages/student/StudentDepartment';
import { ChangePassword } from './pages/student/ChangePassword';
import { MyMarks } from './pages/student/MyMarks';
import { MyAttendance } from './pages/student/MyAttendance';
import { StudentAnnouncements } from './pages/student/StudentAnnouncements';
import { StudentLeaveRequest } from './pages/student/StudentLeaveRequest';
import { StudentAssessments } from './pages/student/StudentAssessments';

// Teacher Pages
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherStudents } from './pages/teacher/TeacherStudents';
import { TeacherAssessments } from './pages/teacher/TeacherAssessments';
import { TeacherAnnouncements } from './pages/teacher/TeacherAnnouncements';
import { TeacherLeaveApprovals } from './pages/teacher/TeacherLeaveApprovals';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Protected Routes inside Layout */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                {/* Admin Routes */}
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin" element={<Dashboard />} />
                  <Route path="/admin/students" element={<StudentList />} />
                  <Route path="/admin/teachers" element={<AdminTeachers />} />
                  <Route path="/admin/announcements" element={<AdminAnnouncements />} />
                  <Route path="/admin/leave" element={<AdminLeaveApprovals />} />
                  <Route path="/admin/approvals" element={<AdminApprovals />} />
                  <Route path="/admin/assessment-grades" element={<AdminAssessmentGrades />} />
                </Route>

                {/* Teacher Routes */}
                <Route element={<RoleRoute allowedRoles={['TEACHER']} />}>
                  <Route path="/teacher" element={<TeacherDashboard />} />
                  <Route path="/teacher/students" element={<TeacherStudents />} />
                  <Route path="/teacher/assessments" element={<TeacherAssessments />} />
                  <Route path="/teacher/announcements" element={<TeacherAnnouncements />} />
                  <Route path="/teacher/leave" element={<TeacherLeaveApprovals />} />
                </Route>

                {/* Student Routes */}
                <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
                  <Route path="/student/profile" element={<MyProfile />} />
                  <Route path="/student/department" element={<StudentDepartment />} />
                  <Route path="/student/announcements" element={<StudentAnnouncements />} />
                  <Route path="/student/marks" element={<MyMarks />} />
                  <Route path="/student/attendance" element={<MyAttendance />} />
                  <Route path="/student/assessments" element={<StudentAssessments />} />
                  <Route path="/student/leave" element={<StudentLeaveRequest />} />
                  <Route path="/student/change-password" element={<ChangePassword />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </Router>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
