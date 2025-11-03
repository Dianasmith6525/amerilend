import React, { useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Alert,
  Button,
  TextField
} from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import axios from 'axios';

const VerifyPhonePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';
  
  const [phoneCode, setPhoneCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (!phoneCode || phoneCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setVerifying(true);
    setError('');

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/verify-phone`, {
        email,
        code: phoneCode
      });

      setSuccess(true);
      setError('');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login', { 
          state: { 
            message: response.data.isFullyVerified 
              ? 'Phone verified! You can now log in.' 
              : 'Phone verified! Please also verify your email to complete the process.' 
          } 
        });
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
      setSuccess(false);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/resend-verification`, {
        email,
        method: 'phone'
      });
      setError('');
      alert('New verification code sent to your phone!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        {!success ? (
          <Box>
            <PhoneIcon sx={{ fontSize: 80, color: '#1a365d', mb: 2 }} />
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              Verify Your Phone Number
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter the 6-digit code we sent to your phone
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Verification Code"
              value={phoneCode}
              onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              margin="normal"
              inputProps={{ 
                maxLength: 6,
                style: { textAlign: 'center', fontSize: '24px', letterSpacing: '8px' }
              }}
              placeholder="000000"
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleVerify}
              disabled={verifying || phoneCode.length !== 6}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                bgcolor: '#1a365d',
                '&:hover': { bgcolor: '#2d4a7c' }
              }}
            >
              {verifying ? 'Verifying...' : 'Verify Phone'}
            </Button>

            <Box sx={{ mt: 2 }}>
              <Button
                variant="text"
                onClick={handleResend}
                disabled={resending}
              >
                {resending ? 'Sending...' : "Didn't receive the code? Resend"}
              </Button>
            </Box>

            <Box sx={{ mt: 2 }}>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
              >
                Back to Login
              </Button>
            </Box>
          </Box>
        ) : (
          <Box>
            <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom sx={{ color: 'success.main', fontWeight: 'bold' }}>
              Phone Verified Successfully!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Redirecting to login page...
            </Typography>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default VerifyPhonePage;
