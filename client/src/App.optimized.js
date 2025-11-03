
// React Code Splitting Configuration
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy load components
const Dashboard = lazy(() => import('./pages/Dashboard'));
const LoanApplication = lazy(() => import('./pages/LoanApplication'));
const Profile = lazy(() => import('./pages/Profile'));
const Payments = lazy(() => import('./pages/Payments'));
const Documents = lazy(() => import('./pages/Documents'));

function App() {
    return (
        <Router>
            <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/loan-application" element={<LoanApplication />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/payments" element={<Payments />} />
                    <Route path="/documents" element={<Documents />} />
                </Routes>
            </Suspense>
        </Router>
    );
}

export default App;
