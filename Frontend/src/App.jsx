import { Component, useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer/Footer';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import SeoHead from './components/SeoHead/SeoHead';
import Preloader from './components/Preloader/Preloader';
import SitePreferencesBanner from './components/SitePreferences/SitePreferencesBanner';
import { PreloaderProvider, usePreloader } from './context/PreloaderContext';
import './App.css';

// Eagerly load primary landing page for instant initial render
import Home from './pages/Home';

// Code-split all other secondary pages & heavy admin consoles
const Portfolio = lazy(() => import('./pages/Portfolio'));
const About = lazy(() => import('./pages/About'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Contact = lazy(() => import('./pages/Contact'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const AdminLogin = lazy(() => import('./pages/Admin/AdminLogin'));
const AdminRegister = lazy(() => import('./pages/Admin/AdminRegister'));
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'));
const AdminProtectedRoute = lazy(() => import('./components/AdminProtectedRoute'));

function AppLayout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className={`app-wrapper ${isAdminRoute ? 'admin-layout-wrapper' : ''}`}>
      <SeoHead />
      <ScrollToTop />
      {!isAdminRoute && <Navbar />}
      <Suspense fallback={<div className="route-loading-fallback"><div className="route-spinner" /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/contact-us" element={<Contact />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/service/:slug" element={<ServiceDetail />} />

          {/* Legal & Compliance Routes */}
          <Route path="/terms" element={<LegalPage initialTab="terms" />} />
          <Route path="/terms-of-service" element={<LegalPage initialTab="terms" />} />
          <Route path="/privacy" element={<LegalPage initialTab="privacy" />} />
          <Route path="/privacy-policy" element={<LegalPage initialTab="privacy" />} />
          <Route path="/cookies" element={<LegalPage initialTab="cookies" />} />
          <Route path="/cookie-policy" element={<LegalPage initialTab="cookies" />} />
          <Route path="/legal" element={<LegalPage initialTab="terms" />} />
          
          {/* Admin Authentication & Console Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/register" element={<AdminRegister />} />
          <Route 
            path="/admin/dashboard" 
            element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } 
          />
          <Route path="/admin" element={<AdminLogin />} />
        </Routes>
      </Suspense>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <SitePreferencesBanner />}
    </div>
  );
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('App render error caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#020b2d',
            color: '#f8fafc',
            fontFamily: 'Inter, system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: '0 0 10px', fontSize: '1.5rem' }}>Something went wrong</h1>
          <p style={{ margin: '0 0 18px', color: '#94a3b8', maxWidth: '460px' }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              border: '1px solid #38bdf8',
              background: '#0284c7',
              color: '#ffffff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const [showPreloader, setShowPreloader] = useState(() => {
    try {
      return !sessionStorage.getItem('genvaani_preloader_seen');
    } catch {
      return true;
    }
  });
  const { setIsPreloaderDone } = usePreloader();

  useEffect(() => {
    try {
      if (sessionStorage.getItem('genvaani_preloader_seen')) {
        setIsPreloaderDone(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [setIsPreloaderDone]);

  const handlePreloaderComplete = () => {
    try {
      sessionStorage.setItem('genvaani_preloader_seen', 'true');
    } catch {
      // Ignore storage access errors
    }
    setIsPreloaderDone(true);
    setShowPreloader(false);
  };

  return (
    <AppErrorBoundary>
      {showPreloader && (
        <Preloader onComplete={handlePreloaderComplete} />
      )}
      <Router>
        <AppLayout />
      </Router>
    </AppErrorBoundary>
  );
}

function App() {
  return (
    <PreloaderProvider>
      <AppContent />
    </PreloaderProvider>
  );
}

export default App;
