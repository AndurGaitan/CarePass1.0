import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import { LoginPage } from './pages/LoginPage';
import { RoleSelectionPage } from './pages/RoleSelectionPage';
import { InstitutionsPage } from './pages/InstitutionsPage';
import { UnitsPage } from './pages/UnitsPage';
import { VoicePassPage } from './pages/VoicePassPage';
function ProtectedRoute({
  children
}: {
  children: React.ReactNode;
}) {
  const {
    userName
  } = useUser();
  if (!userName) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}
function RoleProtectedRoute({
  children
}: {
  children: React.ReactNode;
}) {
  const {
    userName,
    role
  } = useUser();
  if (!userName) {
    return <Navigate to="/login" replace />;
  }
  if (!role) {
    return <Navigate to="/role" replace />;
  }
  return <>{children}</>;
}
function AppRoutes() {
  const {
    login
  } = useUser();
  return <Routes>
      <Route path="/login" element={<LoginPage onLogin={login} />} />
      <Route path="/role" element={<ProtectedRoute>
            <RoleSelectionPage />
          </ProtectedRoute>} />
      <Route path="/institutions" element={<RoleProtectedRoute>
            <InstitutionsPage />
          </RoleProtectedRoute>} />
      <Route path="/institutions/:institutionId/units" element={<RoleProtectedRoute>
            <UnitsPage />
          </RoleProtectedRoute>} />
      <Route path="/units/:unitId/voice-pass" element={<RoleProtectedRoute>
            <VoicePassPage />
          </RoleProtectedRoute>} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>;
}
export function App() {
  return <BrowserRouter>
      <UserProvider>
        <AppRoutes />
      </UserProvider>
    </BrowserRouter>;
}