import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import AdminDashBoard from "./pages/AdminDashBoard";
import ManageStudent from "./pages/ManageStudent";
import AddStudent from "./pages/AddStudent";
import StudentDetails from "./pages/StudentDetails";
import ManageHOD from "./pages/ManageHOD";
import Profile from "./pages/Profile";
import ManageTeacher from "./pages/ManageTeacher";
import AddTeacher from "./pages/AddTeacher";
import EditTeacher from "./pages/EditTeacher";
import ManageSubject from "./pages/ManageSubject";
import ManageHolidays from "./pages/ManageHolidays";
import TeacherAttendance from "./pages/TeacherAttendance";
import StudentAttendance from "./pages/StudentAttendance";
import StudentMarkAttendance from "./pages/StudentMarkAttendance";
import JoinAttendance from "./pages/JoinAttendance";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<AdminDashBoard />} />
        <Route path="/manage-student" element={<ManageStudent />} />
        <Route path="/add-student" element={<AddStudent />} />
        <Route path="/student/:enrollmentNumber" element={<StudentDetails />} />
        <Route path="/manage-teacher" element={<ManageTeacher />} />
        <Route path="/add-teacher" element={<AddTeacher />} />
        <Route path="/edit-teacher/:id" element={<EditTeacher />} />
        <Route path="/manage-hod" element={<ManageHOD />} />
        <Route path="/manage-holidays" element={<ManageHolidays />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/manage-subject" element={<ManageSubject />} />
        <Route path="/teacher-attendance" element={<TeacherAttendance />} />
        <Route path="/student-attendance" element={<StudentAttendance />} />
        <Route path="/student/mark-attendance" element={<StudentMarkAttendance />} />
        <Route path="/join-attendance" element={<JoinAttendance />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
