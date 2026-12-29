import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import VerifyOtp from './pages/VerifyOtp';
import Dashboard from './pages/Dashboard';
import Navigator from './pages/Navigator';
import Timetable from './pages/Timetable';
import QueryWall from './pages/QueryWall';
import PreLab from './pages/PreLab';
import ClubMatch from './pages/ClubMatch';
import DocumentTracker from './pages/DocumentTracker';
import CampusPulse from './pages/CampusPulse';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route
            path="/dashboard"
            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/navigator"
            element={<ProtectedRoute><Navigator /></ProtectedRoute>}
          />
          <Route
            path="/timetable"
            element={<ProtectedRoute><Timetable /></ProtectedRoute>}
          />
          <Route
            path="/queries"
            element={<ProtectedRoute><QueryWall /></ProtectedRoute>}
          />
          <Route
            path="/pre-lab"
            element={<ProtectedRoute><PreLab /></ProtectedRoute>}
          />
          <Route
            path="/club-match"
            element={<ProtectedRoute><ClubMatch /></ProtectedRoute>}
          />
          <Route
            path="/doc-tracker"
            element={<ProtectedRoute><DocumentTracker /></ProtectedRoute>}
          />
          <Route
            path="/campus-pulse"
            element={<ProtectedRoute><CampusPulse /></ProtectedRoute>}
          />
          <Route
            path="/profile"
            element={<ProtectedRoute><Profile /></ProtectedRoute>}
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}