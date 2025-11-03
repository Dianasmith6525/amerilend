import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  Alert,
  Link,
  CircularProgress
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<string>('');
  const [resendingVerification, setResendingVerification] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [phoneCode, setPhoneCode] = useState('');
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [verifyingPhone, setVerifyingPhone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setRequiresVerification(false);
    setVerificationSent(false);
    setShowPhoneVerification(false);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      // Check if the error is due to unverified account
      if (err.response?.data?.requiresVerification) {
        setRequiresVerification(true);
        setVerificationMethod(err.response.data.verificationMethod);
        setError(err.response.data.message);
        
        // If phone verification is needed, show phone code input
        if (err.response.data.verificationMethod === 'phone' && !err.response.data.phoneVerified) {
          setShowPhoneVerification(true);
        }
      } else {
        setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async (method?: string) => {
    setResendingVerification(true);
    setError('');
    setVerificationSent(false);

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/resend-verification`, { 
        email,
        method: method || verificationMethod 
      });
      setVerificationSent(true);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend verification. Please try again.');
    } finally {
      setResendingVerification(false);
    }
  };

  const handleVerifyPhone = async () => {
    if (!phoneCode || phoneCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setVerifyingPhone(true);
    setError('');

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/verify-phone`, {
        email,
        code: phoneCode
      });

      if (response.data.isFullyVerified) {
        setVerificationSent(true);
        setError('');
        setTimeout(() => {
          // Try logging in again
          handleSubmit(new Event('submit') as any);
        }, 1500);
      } else {
        setError('Phone verified! Please also verify your email to complete the process.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
    } finally {
      setVerifyingPhone(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
            Welcome Back
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sign in to access your AmeriLend account
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {verificationSent && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Verification email sent! Please check your inbox and spam folder.
          </Alert>
        )}

        {requiresVerification && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Box>
              <Typography variant="body2" gutterBottom>
                Your account has not been verified yet.
              </Typography>
              
              {showPhoneVerification ? (
                <Box sx={{ mt: 2 }}>
                  <TextField
                    fullWidth
                    label="Enter 6-digit verification code"
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    margin="dense"
                    inputProps={{ maxLength: 6 }}
                  />
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={handleVerifyPhone}
                      disabled={verifyingPhone || phoneCode.length !== 6}
                      sx={{ bgcolor: '#1a365d' }}
                    >
                      {verifyingPhone ? 'Verifying...' : 'Verify Code'}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleResendVerification('phone')}
                      disabled={resendingVerification}
                    >
                      Resend Code
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {(verificationMethod === 'email' || verificationMethod === 'both') && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleResendVerification('email')}
                      disabled={resendingVerification}
                    >
                      {resendingVerification ? 'Sending...' : 'Resend Email'}
                    </Button>
                  )}
                  {(verificationMethod === 'phone' || verificationMethod === 'both') && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setShowPhoneVerification(true);
                        handleResendVerification('phone');
                      }}
                      disabled={resendingVerification}
                    >
                      {resendingVerification ? 'Sending...' : 'Send Phone Code'}
                    </Button>
                  )}
                </Box>
              )}
            </Box>
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            margin="normal"
            autoComplete="email"
            autoFocus
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            margin="normal"
            autoComplete="current-password"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              mt: 3,
              mb: 2,
              py: 1.5,
              bgcolor: '#1a365d',
              '&:hover': { bgcolor: '#2d4a7c' }
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>

          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Link component={RouterLink} to="/forgot-password" variant="body2">
              Forgot password?
            </Link>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link component={RouterLink} to="/register" sx={{ fontWeight: 'bold' }}>
                Sign Up
              </Link>
            </Typography>
          </Box>
        </form>

        <Box sx={{ mt: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Demo Admin Account:
          </Typography>
          <Typography variant="caption" display="block">
            Email: admin@amerilend.net
          </Typography>
          <Typography variant="caption" display="block">
            Password: Admin123!
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default LoginPage;