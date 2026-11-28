import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingContact from './components/FloatingContact';
import RouteAnalytics from './components/RouteAnalytics';
import Home from './pages/Home';
import Business from './pages/Business';
import Schools from './pages/Schools';
import Curriculum from './pages/Curriculum';
import ComplimentarySession from './pages/ComplimentarySession';
import AIReadiness from './pages/AIReadiness';
import Rakez from './pages/Rakez';
import QuoteRequest from './pages/QuoteRequest';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import VerifyRegistration from './pages/VerifyRegistration';
import Resources from './pages/Resources';
import ResourceArticle from './pages/ResourceArticle';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Faculty from './pages/Faculty';
import FacultyDetail from './pages/FacultyDetail';
import { REGISTRATION_FORM_ANCHOR, REGISTRATION_FORM_BASE_PATH } from './courses/registrationLinks';

/**
 * Permanent, email-friendly alias for a course registration form.
 *
 * Outreach emails point at `${REGISTRATION_FORM_BASE_PATH}/<slug>` (see
 * `registrationLinks.ts`). This forwards to the course page's registration form
 * anchor so the link keeps working even if the course page layout changes.
 */
function RegisterFormRedirect() {
  const { slug = '' } = useParams<{ slug: string }>();

  return <Navigate to={`/courses/${slug}#${REGISTRATION_FORM_ANCHOR}`} replace />;
}


export default function App() {
  return (
    <Router>
      {/* Reports client-side navigations to GA4 (see services/analytics.ts). */}
      <RouteAnalytics />
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        {/* Main layout container with padding-top offset for fixed navbar */}
        <main className="flex-grow pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/business" element={<Business />} />
            <Route path="/schools" element={<Schools />} />
            <Route path="/schools/complimentary-session" element={<ComplimentarySession />} />
            <Route path="/schools/ai-readiness" element={<AIReadiness />} />
            <Route path="/curriculum" element={<Curriculum />} />
            <Route path="/rakez" element={<Rakez />} />
            <Route path="/quote" element={<QuoteRequest />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:slug" element={<CourseDetail />} />
            <Route path={`${REGISTRATION_FORM_BASE_PATH}/:slug`} element={<RegisterFormRedirect />} />
            <Route path="/verify" element={<VerifyRegistration />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:slug" element={<ResourceArticle />} />
            <Route path="/faculty" element={<Faculty />} />
            <Route path="/faculty/:slug" element={<FacultyDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
          </Routes>
        </main>
        <Footer />
        <FloatingContact />
      </div>
    </Router>
  );
}
