import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './components/Toast';
import ChatBot from './components/ChatBot';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Result from './pages/Result';
import Analytics from './pages/Analytics';
import History from './pages/History';
import Settings from './pages/Settings';
import Encyclopedia from './pages/Encyclopedia';
import CropCalendar from './pages/CropCalendar';
import BatchScan from './pages/BatchScan';
import MandiPrices from './pages/MandiPrices';
import TreatmentTracker from './pages/TreatmentTracker';
import CostCalculator from './pages/CostCalculator';
import AlertMap from './pages/AlertMap';
import ExpertConsultation from './pages/ExpertConsultation';
import CommunityForum from './pages/CommunityForum';
import Notifications from './pages/Notifications';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Uncaught error in App:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="max-w-2xl w-full glass-light rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-2">Application Error</h2>
            <p className="text-sm text-gray-700 mb-4">An error occurred while rendering the app. See console for details.</p>
            <details className="text-xs text-left p-2 bg-white/30 rounded">
              <summary>Show error</summary>
              <pre className="whitespace-pre-wrap text-xs">{String(this.state.error)}</pre>
            </details>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/app" element={<Layout />}>
          <Route index element={<PageTransition><Dashboard /></PageTransition>} />
          <Route path="upload" element={<PageTransition><Upload /></PageTransition>} />
          <Route path="result" element={<PageTransition><Result /></PageTransition>} />
          <Route path="analytics" element={<PageTransition><Analytics /></PageTransition>} />
          <Route path="history" element={<PageTransition><History /></PageTransition>} />
          <Route path="encyclopedia" element={<PageTransition><Encyclopedia /></PageTransition>} />
          <Route path="calendar" element={<PageTransition><CropCalendar /></PageTransition>} />
          <Route path="batch-scan" element={<PageTransition><BatchScan /></PageTransition>} />
          <Route path="mandi" element={<PageTransition><MandiPrices /></PageTransition>} />
          <Route path="treatment-tracker" element={<PageTransition><TreatmentTracker /></PageTransition>} />
          <Route path="cost-calculator" element={<PageTransition><CostCalculator /></PageTransition>} />
          <Route path="alerts" element={<PageTransition><AlertMap /></PageTransition>} />
          <Route path="experts" element={<PageTransition><ExpertConsultation /></PageTransition>} />
          <Route path="forum" element={<PageTransition><CommunityForum /></PageTransition>} />
          <Route path="notifications" element={<PageTransition><Notifications /></PageTransition>} />
          <Route path="settings" element={<PageTransition><Settings /></PageTransition>} />
        </Route>
        <Route path="/admin" element={<PageTransition><AdminLogin /></PageTransition>} />
        <Route path="/admin/dashboard" element={<PageTransition><AdminDashboard /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider>
          <ToastProvider>
            <Router>
              <AnimatedRoutes />
              <ChatBot />
            </Router>
          </ToastProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
