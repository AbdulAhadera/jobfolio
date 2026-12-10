/**
 * AppRoutes.jsx - Route table with role-based access (simulated RBAC).
 * RequireRole sends logged-out users to /login and users of the wrong role to their own home page.
 * To add a page: create it under src/pages/<role>/, add a <Route> here and a menu entry in navConfig.js.
 */
import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import AppLayout from '../components/layout/AppLayout.jsx';
import { HOME } from '../components/layout/navConfig.js';
import { PageLoader } from '../components/ui/Spinner.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import StudentDashboard from '../pages/student/StudentDashboard.jsx';
import BrowseInternships from '../pages/student/BrowseInternships.jsx';
import MyApplications from '../pages/student/MyApplications.jsx';
import StudentApplicationDetail from '../pages/student/StudentApplicationDetail.jsx';
import StudentInterviews from '../pages/student/StudentInterviews.jsx';
import ProfileCv from '../pages/student/ProfileCv.jsx';
import Notifications from '../pages/student/Notifications.jsx';
import EmployerDashboard from '../pages/employer/EmployerDashboard.jsx';
import CompanyProfile from '../pages/employer/CompanyProfile.jsx';
import MyPostings from '../pages/employer/MyPostings.jsx';
import Applicants from '../pages/employer/Applicants.jsx';
import ApplicantDetail from '../pages/employer/ApplicantDetail.jsx';
import EmployerInterviews from '../pages/employer/EmployerInterviews.jsx';
import OfficerDashboard from '../pages/officer/OfficerDashboard.jsx';
import EmployerApprovals from '../pages/officer/EmployerApprovals.jsx';
import PostingApprovals from '../pages/officer/PostingApprovals.jsx';
import Users from '../pages/officer/Users.jsx';
import PlacementReport from '../pages/officer/PlacementReport.jsx';

// Shown for a moment on startup while a saved login is restored
function Loading() {
  return <PageLoader />;
}

// Guard: only the given role may see the nested routes
function RequireRole({ role }) {
  const { user, authReady } = useApp();
  if (!authReady) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role_name !== role) return <Navigate to={HOME[user.role_name]} replace />;
  return <AppLayout />;
}

// "/" goes to the right home page (or login)
function RootRedirect() {
  const { user, authReady } = useApp();
  if (!authReady) return <Loading />;
  return <Navigate to={user ? HOME[user.role_name] : '/login'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/student" element={<RequireRole role="Student" />}>
        <Route index element={<StudentDashboard />} />
        <Route path="internships" element={<BrowseInternships />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="applications/:id" element={<StudentApplicationDetail />} />
        <Route path="interviews" element={<StudentInterviews />} />
        <Route path="profile" element={<ProfileCv />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      <Route path="/employer" element={<RequireRole role="Employer" />}>
        <Route index element={<EmployerDashboard />} />
        <Route path="company" element={<CompanyProfile />} />
        <Route path="postings" element={<MyPostings />} />
        <Route path="applicants" element={<Applicants />} />
        <Route path="applicants/:id" element={<ApplicantDetail />} />
        <Route path="interviews" element={<EmployerInterviews />} />
      </Route>

      <Route path="/officer" element={<RequireRole role="Placement Officer" />}>
        <Route index element={<OfficerDashboard />} />
        <Route path="employers" element={<EmployerApprovals />} />
        <Route path="postings" element={<PostingApprovals />} />
        <Route path="users" element={<Users />} />
        <Route path="report" element={<PlacementReport />} />
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}
