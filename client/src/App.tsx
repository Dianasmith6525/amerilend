import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';

import PremiumLandingPage from './pages/PremiumLandingPage';
import LandingPage from './pages/LandingPage';
import PaymentDashboardPage from './pages/payments/PaymentDashboardPage';
import ProcessingFeePage from './pages/payments/ProcessingFeePage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import VerifyPhonePage from './pages/auth/VerifyPhonePage';
import LoginPage from './pages/auth/LoginPage';
import PremiumLoginPage from './pages/auth/PremiumLoginPage';
import RegisterPage from './pages/auth/RegisterPage';

const App: React.FC = () => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Routes>
          <Route path="/" element={<PremiumLandingPage />} />
          <Route path="/old-landing" element={<LandingPage />} />
          <Route path="/login" element={<PremiumLoginPage />} />
          <Route path="/old-login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          <Route path="/verify-phone" element={<VerifyPhonePage />} />
          <Route path="/dashboard" element={<PaymentDashboardPage />} />
          <Route path="/payment-dashboard" element={<PaymentDashboardPage />} />
          <Route path="/payments" element={<PaymentDashboardPage />} />
          <Route path="/payments/fee/:feeId" element={<ProcessingFeePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </Box>
  );
};

export default App;