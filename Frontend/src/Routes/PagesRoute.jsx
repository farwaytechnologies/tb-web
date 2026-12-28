// src/Routes/PagesRoute.jsx
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// 🌍 General Pages
import Home from '../Pages/Home';
const About = lazy(() => import('../Pages/About'));
const Courses = lazy(() => import('../Pages/Courses'));
const Contact = lazy(() => import('../Pages/Contact'));
const Innovation = lazy(() => import('../Pages/Inoovation'));
const Blog = lazy(() => import('../Pages/Blog'));
const Learn = lazy(() => import('../Pages/Learn'));
const Support = lazy(() => import('../Pages/Support'));
const Notifications = lazy(() => import('../Pages/Notifications'));
const News = lazy(() => import('../Pages/News'));
const JobAlert = lazy(() => import('../Pages/JobAlert'));
const JobApplication = lazy(() => import('../Pages/JobApplication'));
const CourseDetail = lazy(() => import('../Pages/CourseDetails'));
const CourseModules = lazy(() => import('../Pages/CourseModule'));
const CourseTextContent = lazy(() => import('../Pages/CourseTextContent'));
const BlogDetails = lazy(() => import('../Pages/BlogDetails'));
const InnovationDetail = lazy(() => import('../Pages/InnovationDetail'));
const EnrollmentForm = lazy(() => import('../Pages/EnrollmentForm'));
const Certificates = lazy(() => import('../Pages/Certificates'));
const Invoice = lazy(() => import('../Pages/Invoice'));
const Exam = lazy(() => import('../Pages/Exam'));
const Settings = lazy(() => import('../Pages/Settings'));
const Login = lazy(() => import('../Pages/Login'));
const TutorLogin = lazy(() => import('../Pages/TutorLogin'));
const AdminLogin = lazy(() => import('../Pages/AdminLogin'));
const ResetPassword = lazy(() => import('../Pages/ResetPassword'));
const CertificateVerify = lazy(() => import('../Pages/CertificateVerify'));

// 🎓 Exam Guides
const Polytechnic = lazy(() => import('../ExamGuide/Polytechnic'));
const Engineering = lazy(() => import('../ExamGuide/Engineering'));
const Degree = lazy(() => import('../ExamGuide/Degree'));
const PG = lazy(() => import('../ExamGuide/PG'));

// 🧑‍💼 Dashboards
const UserDashboard = lazy(() => import('../Dashboard/UserDashbord'));
const TutorDashboard = lazy(() => import('../Dashboard/TutorDashbord'));
const AdminDashboard = lazy(() => import('../Dashboard/AdminDashbord'));

// ⚙️ Admin Management
const AdminManageCourses = lazy(() => import('../Dashboard/AdminManageCourse'));
const AdminManageUser = lazy(() => import('../Dashboard/AdminManageUser'));
const AdminManageBlogs = lazy(() => import('../Dashboard/AdminManageBlogs'));
const AdminManageTutor = lazy(() => import('../Dashboard/AdminManageTutor'));
const AdminManageAdmin = lazy(() => import('../Dashboard/AdminManageAdmin'));
const AdminManageEnrollments = lazy(() => import('../Dashboard/AdminManageEnrollments'));
const AdminManageInnovation = lazy(() => import('../Dashboard/AdminManageInnovation'));
const AdminManageCms = lazy(() => import('../Dashboard/AdminManageCms'));
const AdminManageNotifications = lazy(() => import('../Dashboard/AdminManageNotifications'));
const AdminAddJob = lazy(() => import('../Dashboard/AdminAddJob'));
const AdminViewContact = lazy(() => import('../Dashboard/AdminViewContact'));
const AdminViewApplications = lazy(() => import('../Dashboard/AdminViewApplications'));
const AdminManageNews = lazy(() => import('../Dashboard/AdminManageNews'));
const AdminManageRewards = lazy(() => import('../Dashboard/AdminManageRewards'));
const AdminBorgCoins = lazy(() => import('../Dashboard/AdminBorgCoins'));
const AdminManageExams = lazy(() => import('../Dashboard/AdminManageExams'));
const AdminManageInvoices = lazy(() => import('../Dashboard/AdminManageInvoices'));
const AdminSecurityDashboard = lazy(() => import('../Dashboard/AdminSecurityDashboard'));
const AdminReferralTracking = lazy(() => import('../Dashboard/AdminReferralTracking'));

// 🧠 Tutor Management
const TutorManageBlog = lazy(() => import('../Dashboard/TutorManageBlog'));
const TutorManageCourse = lazy(() => import('../Dashboard/TutorManageCourse'));
const TutorManageStudents = lazy(() => import('../Dashboard/TutorManageStudents'));
const TutorManageLearn = lazy(() => import('../Dashboard/TutorMangeLearn'));
const TutorRewards = lazy(() => import('../Dashboard/TutorRewards'));
const TutorBorgCoins = lazy(() => import('../Dashboard/TutorBorgCoins'));
const UserReferral = lazy(() => import('../Dashboard/UserReferral'));
const TutorReferral = lazy(() => import('../Dashboard/TutorReferral'));
const SalesRepDashboard = lazy(() => import('../Dashboard/SalesRepDashboard'));
const AdminManageSalesReps = lazy(() => import('../Dashboard/AdminManageSalesReps'));
const SalesExecutiveLogin = lazy(() => import('../Pages/SalesExecutiveLogin'));
const SalesExecutiveRewards = lazy(() => import('../Dashboard/SalesExecutiveRewards'));
const AdminManageSEWithdrawals = lazy(() => import('../Dashboard/AdminManageSEWithdrawals'));
const SalesExecutiveReport = lazy(() => import('../Dashboard/SalesExecutiveReport'));
const AdminSEReportTracking = lazy(() => import('../Dashboard/AdminSEReportTracking'));


// 👤 Profiles
const AdminProfile = lazy(() => import('../Profile/AdminProfile'));
const TutorProfile = lazy(() => import('../Profile/TutorProfile'));
const UserProfile = lazy(() => import('../Profile/UserProfile'));
const SalesExecutiveProfile = lazy(() => import('../Profile/SalesExecutiveProfile'));

// 📝 CMS Editing
const HomeCms = lazy(() => import('../AdminCms/HomeCms'));
const AboutCms = lazy(() => import('../AdminCms/AboutCms'));
const ContactCms = lazy(() => import('../AdminCms/ContactCms'));
const SupportCms = lazy(() => import('../AdminCms/SupportCms'));
const PrivacyCms = lazy(() => import('../AdminCms/PrivacyCms'));
const TermCondCms = lazy(() => import('../AdminCms/TermCondCms'));
const LearnDetails = lazy(() => import('../Pages/LearnDetails'));
const AdminManageLearn = lazy(() => import('../Dashboard/AdminManageLearn'));
const VisitorAnalytics = lazy(() => import('../Dashboard/VisitorAnalytics'));
const NewsDetail = lazy(() => import('../Pages/NewsDetail'));
const Community = lazy(() => import('../Pages/Community'));
const MyLearning = lazy(() => import('../Pages/MyLearning'));

// ✅ Legal / Static Pages (added)
const Privacy = lazy(() => import('../Legal/Privacy'));
const Terms = lazy(() => import('../Legal/Terms'));
const Cookies = lazy(() => import('../Legal/Cookies'));
const Faq = lazy(() => import('../Legal/Faq'));
const Accessibility = lazy(() => import('../Legal/Accessibility'));
const Sitemap = lazy(() => import('../Legal/Sitemap'));

// =============================
// 🚀 Main Route Component
// =============================
function PagesRoute() {
  return (
    <Suspense fallback={<div role="status" style={{ minHeight: '70vh', padding: '6rem 5%' }}>Loading…</div>}>
      <Routes>

      {/* 🌐 General Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/innovation" element={<Innovation />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/learn/:id" element={<LearnDetails />} />
      <Route path="/news" element={<News />} />
      <Route path="/support" element={<Support />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/job-alerts" element={<JobAlert />} />
      <Route path="/apply/:jobId" element={<JobApplication />} />
      <Route path="/news/:id" element={<NewsDetail />} />
      <Route path="/community" element={<Community />} />
      <Route path="/my-learning" element={<MyLearning />} />
      <Route path="/user/referral" element={<UserReferral />} />

      {/* 📘 Course Routes */}
      <Route path="/courses/:id" element={<CourseDetail />} />
      <Route path="/courses/:id/modules" element={<CourseModules />} />
      <Route path="/courses/:id/content" element={<CourseTextContent />} />
      <Route path="/enroll" element={<EnrollmentForm />} />

      {/* 🧩 Dynamic Pages */}
      <Route path="/blog/:id" element={<BlogDetails />} />
      <Route path="/innovation/:id" element={<InnovationDetail />} />

      {/* 🎓 Exam Guide */}
      <Route path="/exam-guide/polytechnic" element={<Polytechnic />} />
      <Route path="/exam-guide/engineering" element={<Engineering />} />
      <Route path="/exam-guide/degree" element={<Degree />} />
      <Route path="/exam-guide/pg" element={<PG />} />

      {/* 📊 Dashboards */}
      <Route path="/user/dashboard" element={<UserDashboard />} />
      <Route path="/tutor/dashboard" element={<TutorDashboard />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />

      {/* 🧩 Admin Management */}
      <Route path="/admin/courses" element={<AdminManageCourses />} />
      <Route path="/admin/users" element={<AdminManageUser />} />
      <Route path="/admin/blogs" element={<AdminManageBlogs />} />
      <Route path="/admin/tutors" element={<AdminManageTutor />} />
      <Route path="/admin/manage-admins" element={<AdminManageAdmin />} />
      <Route path="/admin/enrollments" element={<AdminManageEnrollments />} />
      <Route path="/admin/innovations" element={<AdminManageInnovation />} />
      <Route path="/admin/manage-cms" element={<AdminManageCms />} />
      <Route path="/admin/manage-notifications" element={<AdminManageNotifications />} />
      <Route path="/admin/add-job" element={<AdminAddJob />} />
      <Route path="/admin/view-contact" element={<AdminViewContact />} />
      <Route path="/admin/applications" element={<AdminViewApplications />} />
      <Route path="/admin/news" element={<AdminManageNews />} />
      <Route path="/admin/manage-learn" element={<AdminManageLearn />} />
      <Route path="/admin/visitors" element={<VisitorAnalytics />} />
      <Route path="/admin/rewards" element={<AdminManageRewards />} />
      <Route path="/admin/borgcoins" element={<AdminBorgCoins />} />
      <Route path="/admin/exams" element={<AdminManageExams />} />
      <Route path="/admin/invoices" element={<AdminManageInvoices />} />
      <Route path="/admin/security" element={<AdminSecurityDashboard />} />
      <Route path="/admin/referrals" element={<AdminReferralTracking />} />
      <Route path="/admin/sales-reps" element={<AdminManageSalesReps />} />

      {/* 🧾 CMS Editing */}
      <Route path="/admin/edit-home" element={<HomeCms />} />
      <Route path="/admin/edit-about" element={<AboutCms />} />
      <Route path="/admin/edit-contact" element={<ContactCms />} />
      <Route path="/admin/edit-support" element={<SupportCms />} />
      <Route path="/admin/edit-privacy-policy" element={<PrivacyCms />} />
      <Route path="/admin/edit-terms" element={<TermCondCms />} />

      {/* 🧠 Tutor Management */}
      <Route path="/tutor/blogs" element={<TutorManageBlog />} />
      <Route path="/tutor/courses" element={<TutorManageCourse />} />
      <Route path="/tutor/students" element={<TutorManageStudents />} />
      <Route path="/tutor/learn" element={<TutorManageLearn />} />
      <Route path="/tutor/rewards" element={<TutorRewards />} />
      <Route path="/tutor/borgcoins" element={<TutorBorgCoins />} />
      <Route path="/tutor/referral" element={<TutorReferral />} />

      {/* 💼 Sales Executive */}
      <Route path="/sales-executive/dashboard" element={<SalesRepDashboard />} />
      <Route path="/sales-executive/rewards" element={<SalesExecutiveRewards />} />
      <Route path="/sales-executive/report" element={<SalesExecutiveReport />} />
      <Route path="/sales-executive-login" element={<SalesExecutiveLogin />} />
      <Route path="/admin/se-withdrawals" element={<AdminManageSEWithdrawals />} />
      <Route path="/admin/se-report-tracking" element={<AdminSEReportTracking />} />

      {/* 👤 Profiles */}
      <Route path="/admin-profile" element={<AdminProfile />} />
      <Route path="/tutor-profile" element={<TutorProfile />} />
      <Route path="/user-profile" element={<UserProfile />} />
      <Route path="/sales-executive-profile" element={<SalesExecutiveProfile />} />

      {/* ⚙️ General Utility Pages */}
      <Route path="/settings" element={<Settings />} />
      <Route path="/certificates" element={<Certificates />} />
      <Route path="/invoices" element={<Invoice />} />
      <Route path="/exam" element={<Exam />} />

      {/* 🔐 Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/tutor-login" element={<TutorLogin />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/certificate/:certId" element={<CertificateVerify />} />

      {/* 📜 Legal / Static Pages */}
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/cookies" element={<Cookies />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/accessibility" element={<Accessibility />} />
      <Route path="/sitemap" element={<Sitemap />} />

      {/* 404 fallback (optional) */}
      {/* <Route path="*" element={<NotFound />} /> */}
      </Routes>
    </Suspense>
  );
}

export default PagesRoute;
