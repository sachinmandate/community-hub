import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import ForgotPassword from "./components/auth/ForgotPassword";
import ProtectedRoute from "./components/protected/ProtectedRoute";
import "./App.css";
import TeacherDashboard from "./pages/TeacherDashboard";
import UserDashboardLayout from "./components/userdashboard/dashboard/UserDashboardLayout";
import DashboardHome from "./components/userdashboard/dashboard/DashboardHome";
import Profile from "./components/userdashboard/dashboard/Profile";
import Settings from "./components/userdashboard/dashboard/Settings";
import Skills from "./components/userdashboard/dashboard/Skills";
import SendFriendRequest from "./components/userdashboard/dashboard/SendFriendRequest";
import AcceptFriendRequest from "./components/userdashboard/dashboard/AcceptFriendRequest";
import MyFriends from "./components/userdashboard/dashboard/MyFriends";
import Post from "./components/userdashboard/dashboard/Post";
import CompanyDashboard from "./components/companydashboard/dashboard/CompanyDashboard";
import CompanyDashboardLayout from "./components/companydashboard/dashboard/CompanyDashboardLayout";
import PostJob from "./components/companydashboard/dashboard/PostJob";
import ApplyJob from "./components/userdashboard/dashboard/ApplyJob";
import SavedJobs from "./components/userdashboard/dashboard/SavedJobs";
import MyApplications from "./components/userdashboard/dashboard/MyApplications";
import JobApplicants from "./components/companydashboard/dashboard/JobApplicants";
import ApplicationDetails from "./components/companydashboard/dashboard/ApplicationDetails";
import Selection from "./components/companydashboard/dashboard/Selection";
import UserProfile from "./components/userdashboard/dashboard/UserProfile";
import PostWithId from "./components/userdashboard/dashboard/PostWithId";
import Courses from "./components/userdashboard/dashboard/Courses";
import Message from "./components/userdashboard/dashboard/Message";
import CoursesA from "./components/companydashboard/dashboard/Courses";
import GetVideosDocNotes from "./components/companydashboard/dashboard/GetVideosDocNotes";
import Exam from "./components/companydashboard/dashboard/Exam";
import AddQuestions from "./components/companydashboard/dashboard/AddQuestions";
import GetQuestions from "./components/companydashboard/dashboard/GetQuestions";
import StudentExam from "./components/userdashboard/dashboard/StudentExam";
import WriteExam from "./components/userdashboard/dashboard/WriteExam";
import LeaderBoard from "./components/companydashboard/dashboard/LeaderBoard";
import CertificateModal from "./components/userdashboard/dashboard/CertificateModal";



const StudentDashboard = () => (
  <div className="p-20 bg-[#fdfbf7] min-h-screen">
    <div className="max-w-4xl mx-auto grounded-card">
      <h1 className="text-3xl font-bold mb-4">Student Dashboard</h1>
      <p className="text-slate-600">Welcome to your academic portal. Your preparation starts here.</p>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Common Auth */}
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
            <Route path="/user/dashboard" element={<UserDashboardLayout />}>
              <Route index element={<DashboardHome />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              <Route path="skills" element={<Skills />} />
              <Route path="findfriends" element={<SendFriendRequest />} />
              <Route path="acceptfriends" element={<AcceptFriendRequest />} />
              <Route path="myfriends" element={<MyFriends />} />
              <Route path="post" element={<Post />} />
              <Route path="applyjob" element={<ApplyJob />} />
              <Route path="savedjob" element={<SavedJobs />} />
              <Route path="myjob" element={<MyApplications />} />
              <Route path="userprofile/:userId" element={<UserProfile />} />
              <Route path="post/:postId" element={<PostWithId />} />
              <Route path="courses" element={<Courses />} />
              <Route path="message" element={<Message />} />
              <Route path="studentexam" element={<StudentExam />} />
              <Route path="write-exam/:examId" element={<WriteExam />} />
              <Route path="certificate/:id" element={<CertificateModal />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["COMPANY"]} />}>
            <Route path="/company" element={<CompanyDashboardLayout />}>
              <Route path="dashboard" element={<CompanyDashboard />} />
              <Route path="postjob" element={<PostJob />} />
              <Route path="applicants" element={<JobApplicants />} />
              <Route path="applicationdetails" element={<ApplicationDetails />} />
              <Route path="selection" element={<Selection />} />
              <Route path="courses" element={<CoursesA />} />
              <Route path="exams" element={<Exam />} />
              <Route path="materials/:courseId" element={<GetVideosDocNotes />} />
              <Route path="add-questions/:examId" element={<AddQuestions />} />
              <Route path="get-questions/:examId" element={<GetQuestions />} />
              <Route path="leaderboard" element={<LeaderBoard />} />


            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
