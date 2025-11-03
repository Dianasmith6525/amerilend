import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Link,
  InputAdornment,
  IconButton,
  Divider,
  Chip,
  alpha,
  styled,
  keyframes,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  ArrowBack,
} from '@mui/icons-material';
import Logo from '../../components/common/Logo';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const GlassCard = styled(Paper)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.98)',
  backdropFilter: 'blur(30px)',
  WebkitBackdropFilter: 'blur(30px)',
  borderRadius: 32,
  padding: theme.spacing(6),
  boxShadow: '0 16px 48px rgba(0, 0, 0, 0.12)',
  border: '1px solid rgba(255, 255, 255, 0.5)',
  animation: `${fadeIn} 0.6s ease-out`,
}));

const GradientButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
  borderRadius: 16,
  padding: '16px',
  fontSize: '1.1rem',
  fontWeight: 700,
  color: '#ffffff',
  textTransform: 'none',
  boxShadow: '0 8px 24px rgba(0, 184, 143, 0.35)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 32px rgba(0, 184, 143, 0.5)',
    background: 'linear-gradient(135deg, #4CD8B5 0%, #00B88F 100%)',
  },
  '&:disabled': {
    background: '#ccc',
    color: '#888',
  },
}));

const SocialButton = styled(Button)(({ theme }) => ({
  borderRadius: 16,
  padding: '14px',
  fontSize: '1rem',
  fontWeight: 600,
  textTransform: 'none',
  border: '2px solid #E5E7EB',
  color: '#1B1F3A',
  transition: 'all 0.3s ease',
  '&:hover': {
    borderColor: '#00B88F',
    backgroundColor: alpha('#00B88F', 0.05),
    transform: 'translateY(-2px)',
  },
}));

const PremiumLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev: any) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: any = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/dashboard');
      } else {
        setErrors({ general: data.message || 'Login failed' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1B1F3A 0%, #6B4DE7 50%, #00B88F 100%)',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        },
      }}
    >
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Back Button */}
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBack />}
          sx={{
            color: '#ffffff',
            mb: 3,
            fontWeight: 600,
            '&:hover': { backgroundColor: alpha('#ffffff', 0.1) },
          }}
        >
          Back to Home
        </Button>

        <GlassCard>
          {/* Logo */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Logo width={200} height={50} />
          </Box>

          {/* Header */}
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              textAlign: 'center',
              mb: 1,
              background: 'linear-gradient(135deg, #1B1F3A 0%, #00B88F 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Welcome Back!
          </Typography>
          <Typography
            variant="body1"
            sx={{ textAlign: 'center', color: 'text.secondary', mb: 4 }}
          >
            Sign in to your account to continue
          </Typography>

          {/* Error Message */}
          {errors.general && (
            <Box
              sx={{
                backgroundColor: alpha('#FF4757', 0.1),
                border: '1px solid #FF4757',
                borderRadius: 2,
                p: 2,
                mb: 3,
              }}
            >
              <Typography variant="body2" sx={{ color: '#FF4757', fontWeight: 600 }}>
                {errors.general}
              </Typography>
            </Box>
          )}

          {/* Social Login Buttons */}
          <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
            <SocialButton 
              fullWidth 
              startIcon={
                <svg width="20" height="20" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                  <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                  <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                  <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
                </svg>
              }
            >
              Google
            </SocialButton>
            <SocialButton 
              fullWidth 
              startIcon={
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" fill="currentColor"/>
                </svg>
              }
            >
              Apple
            </SocialButton>
          </Box>

          {/* Divider */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
            <Divider sx={{ flex: 1 }} />
            <Chip label="OR" sx={{ mx: 2, fontWeight: 600 }} />
            <Divider sx={{ flex: 1 }} />
          </Box>

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: alpha('#F8F9FD', 0.5),
                  '&:hover': {
                    backgroundColor: '#F8F9FD',
                  },
                },
              }}
            />

            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: alpha('#F8F9FD', 0.5),
                  '&:hover': {
                    backgroundColor: '#F8F9FD',
                  },
                },
              }}
            />

            {/* Forgot Password */}
            <Box sx={{ textAlign: 'right', mb: 4 }}>
              <Link
                component={RouterLink}
                to="/forgot-password"
                sx={{
                  color: '#00B88F',
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Forgot Password?
              </Link>
            </Box>

            {/* Submit Button */}
            <GradientButton
              type="submit"
              fullWidth
              disabled={loading}
              sx={{ mb: 3 }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </GradientButton>
          </form>

          {/* Sign Up Link */}
          <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
            Don't have an account?{' '}
            <Link
              component={RouterLink}
              to="/register"
              sx={{
                color: '#00B88F',
                fontWeight: 700,
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Sign Up Now
            </Link>
          </Typography>

          {/* Trust Indicators */}
          <Box
            sx={{
              mt: 4,
              pt: 4,
              borderTop: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              justifyContent: 'center',
              gap: 4,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            {/* Norton Secured */}
            <Box sx={{ textAlign: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="48" fill="#FFC600" stroke="#000" strokeWidth="2"/>
                <path d="M50 20 L70 40 L70 70 L50 85 L30 70 L30 40 Z" fill="#000"/>
                <path d="M50 30 L62 42 L62 65 L50 75 L38 65 L38 42 Z" fill="#FFC600"/>
                <circle cx="50" cy="50" r="8" fill="#000"/>
              </svg>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontWeight: 600 }}>
                Norton Secured
              </Typography>
            </Box>

            {/* SSL Certificate */}
            <Box sx={{ textAlign: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 100 100">
                <rect x="25" y="40" width="50" height="45" rx="5" fill="#4CAF50"/>
                <path d="M40 40 L40 30 C40 20 60 20 60 30 L60 40" stroke="#4CAF50" strokeWidth="6" fill="none"/>
                <circle cx="50" cy="62" r="6" fill="#FFF"/>
                <rect x="48" y="62" width="4" height="12" fill="#FFF"/>
              </svg>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontWeight: 600 }}>
                256-bit SSL
              </Typography>
            </Box>

            {/* FDIC */}
            <Box sx={{ textAlign: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="#003B7A"/>
                <text x="50" y="45" fontFamily="Arial" fontSize="16" fontWeight="bold" fill="#FFF" textAnchor="middle">FDIC</text>
                <text x="50" y="65" fontFamily="Arial" fontSize="10" fill="#FFF" textAnchor="middle">INSURED</text>
              </svg>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontWeight: 600 }}>
                FDIC Insured
              </Typography>
            </Box>

            {/* Better Business Bureau */}
            <Box sx={{ textAlign: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="#0066B2"/>
                <text x="50" y="45" fontFamily="Arial" fontSize="24" fontWeight="bold" fill="#FFF" textAnchor="middle">BBB</text>
                <text x="50" y="65" fontFamily="Arial" fontSize="10" fill="#FFF" textAnchor="middle">A+ RATED</text>
              </svg>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontWeight: 600 }}>
                BBB Accredited
              </Typography>
            </Box>

            {/* SSL Secure */}
            <Box sx={{ textAlign: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 100 100">
                <rect width="100" height="100" rx="8" fill="#00A86B"/>
                <path d="M50 25 L50 35 M65 40 L58 40 M35 40 L42 40" stroke="#FFF" strokeWidth="3"/>
                <rect x="35" y="40" width="30" height="25" rx="3" fill="#FFF" stroke="#00A86B" strokeWidth="2"/>
                <circle cx="50" cy="52" r="3" fill="#00A86B"/>
                <rect x="48" y="52" width="4" height="8" fill="#00A86B"/>
                <text x="50" y="82" fontFamily="Arial" fontSize="10" fontWeight="bold" fill="#FFF" textAnchor="middle">SSL Secure</text>
                <text x="50" y="95" fontFamily="Arial" fontSize="8" fill="#00A86B" textAnchor="middle">256-bit</text>
              </svg>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontWeight: 600 }}>
                Encrypted
              </Typography>
            </Box>
          </Box>

          {/* Payment Methods */}
          <Box
            sx={{
              mt: 3,
              pt: 3,
              borderTop: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              justifyContent: 'center',
              gap: 2,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <Typography variant="caption" sx={{ color: 'text.secondary', mr: 1 }}>
              Accepted Payment Methods:
            </Typography>
            {/* Visa */}
            <svg width="40" height="24" viewBox="0 0 48 30">
              <rect width="48" height="30" rx="4" fill="#1565C0"/>
              <text x="24" y="20" fontFamily="Arial" fontSize="12" fontWeight="bold" fill="#FFF" textAnchor="middle">VISA</text>
            </svg>
            {/* Mastercard */}
            <svg width="40" height="24" viewBox="0 0 48 30">
              <rect width="48" height="30" rx="4" fill="#EB001B"/>
              <circle cx="18" cy="15" r="8" fill="#FF5F00"/>
              <circle cx="30" cy="15" r="8" fill="#F79E1B"/>
            </svg>
            {/* American Express */}
            <svg width="40" height="24" viewBox="0 0 48 30">
              <rect width="48" height="30" rx="4" fill="#006FCF"/>
              <text x="24" y="14" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#FFF" textAnchor="middle">AMERICAN</text>
              <text x="24" y="23" fontFamily="Arial" fontSize="8" fontWeight="bold" fill="#FFF" textAnchor="middle">EXPRESS</text>
            </svg>
            {/* PayPal */}
            <svg width="50" height="24" viewBox="0 0 124 33">
              <path fill="#003087" d="M46.211 6.749h-6.839a.95.95 0 0 0-.939.802l-2.766 17.537a.57.57 0 0 0 .564.658h3.265a.95.95 0 0 0 .939-.803l.746-4.73a.95.95 0 0 1 .938-.803h2.165c4.505 0 7.105-2.18 7.784-6.5.306-1.89.013-3.375-.872-4.415-.972-1.142-2.696-1.746-4.985-1.746zM47 13.154c-.374 2.454-2.249 2.454-4.062 2.454h-1.032l.724-4.583a.57.57 0 0 1 .563-.481h.473c1.235 0 2.4 0 3.002.704.359.42.469 1.044.332 1.906zM66.654 13.075h-3.275a.57.57 0 0 0-.563.481l-.145.916-.229-.332c-.709-1.029-2.29-1.373-3.868-1.373-3.619 0-6.71 2.741-7.312 6.586-.313 1.918.132 3.752 1.22 5.031.998 1.176 2.426 1.666 4.125 1.666 2.916 0 4.533-1.875 4.533-1.875l-.146.91a.57.57 0 0 0 .562.66h2.95a.95.95 0 0 0 .939-.803l1.77-11.209a.568.568 0 0 0-.561-.658zm-4.565 6.374c-.316 1.871-1.801 3.127-3.695 3.127-.951 0-1.711-.305-2.199-.883-.484-.574-.668-1.391-.514-2.301.295-1.855 1.805-3.152 3.67-3.152.93 0 1.686.309 2.184.892.499.589.697 1.411.554 2.317z"/>
              <path fill="#009CDE" d="M84.096 13.075h-3.291a.954.954 0 0 0-.787.417l-4.539 6.686-1.924-6.425a.953.953 0 0 0-.912-.678h-3.234a.57.57 0 0 0-.541.754l3.625 10.638-3.408 4.811a.57.57 0 0 0 .465.9h3.287a.949.949 0 0 0 .781-.408l10.946-15.8a.57.57 0 0 0-.468-.895z"/>
              <path fill="#003087" d="M94.992 6.749h-6.84a.95.95 0 0 0-.938.802l-2.766 17.537a.569.569 0 0 0 .562.658h3.51a.665.665 0 0 0 .656-.562l.785-4.971a.95.95 0 0 1 .938-.803h2.164c4.506 0 7.105-2.18 7.785-6.5.307-1.89.012-3.375-.873-4.415-.971-1.142-2.694-1.746-4.983-1.746zm.789 6.405c-.373 2.454-2.248 2.454-4.062 2.454h-1.031l.725-4.583a.568.568 0 0 1 .562-.481h.473c1.234 0 2.4 0 3.002.704.359.42.468 1.044.331 1.906zM115.434 13.075h-3.273a.567.567 0 0 0-.562.481l-.145.916-.23-.332c-.709-1.029-2.289-1.373-3.867-1.373-3.619 0-6.709 2.741-7.311 6.586-.312 1.918.131 3.752 1.219 5.031 1 1.176 2.426 1.666 4.125 1.666 2.916 0 4.533-1.875 4.533-1.875l-.146.91a.57.57 0 0 0 .564.66h2.949a.95.95 0 0 0 .938-.803l1.771-11.209a.571.571 0 0 0-.565-.658zm-4.565 6.374c-.314 1.871-1.801 3.127-3.695 3.127-.949 0-1.711-.305-2.199-.883-.484-.574-.666-1.391-.514-2.301.297-1.855 1.805-3.152 3.67-3.152.93 0 1.686.309 2.184.892.501.589.699 1.411.554 2.317z"/>
            </svg>
            {/* Bitcoin */}
            <svg width="32" height="32" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="16" fill="#F7931A"/>
              <path fill="#FFF" d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z"/>
            </svg>
            {/* Ethereum */}
            <svg width="32" height="32" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="16" fill="#627EEA"/>
              <g fill="#FFF" fillOpacity=".8">
                <path d="M16.498 4v8.87l7.497 3.35z"/>
                <path d="M16.498 4L9 16.22l7.498-3.35z"/>
                <path d="M16.498 21.968v6.027L24 17.616z"/>
                <path d="M16.498 27.995v-6.028L9 17.616z"/>
                <path fillOpacity=".6" d="M16.498 20.573l7.497-4.353-7.497-3.348z"/>
                <path fillOpacity=".6" d="M9 16.22l7.498 4.353v-7.701z"/>
              </g>
            </svg>
            {/* Solana */}
            <svg width="32" height="32" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="16" fill="#14F195"/>
              <defs>
                <linearGradient id="solGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00FFA3"/>
                  <stop offset="100%" stopColor="#DC1FFF"/>
                </linearGradient>
              </defs>
              <g fill="url(#solGradient)">
                <path d="M8.5 19.5c.2-.2.4-.3.7-.3h14c.4 0 .6.5.3.8l-2.8 2.8c-.2.2-.4.3-.7.3H6c-.4 0-.6-.5-.3-.8l2.8-2.8z"/>
                <path d="M8.5 9.2c.2-.2.4-.3.7-.3h14c.4 0 .6.5.3.8l-2.8 2.8c-.2.2-.4.3-.7.3H6c-.4 0-.6-.5-.3-.8l2.8-2.8z"/>
                <path d="M23.5 14.2c-.2-.2-.4-.3-.7-.3H8.8c-.4 0-.6.5-.3.8l2.8 2.8c.2.2.4.3.7.3h14c.4 0 .6-.5.3-.8l-2.8-2.8z"/>
              </g>
            </svg>
          </Box>

          {/* Authorize.Net Verified Merchant Seal */}
          <Box 
            sx={{ 
              mt: 3,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Box
              component="a"
              href="https://verify.authorize.net/anetseal/?pid=2be1fcff-517b-4ceb-aa13-06e36deec1ff&rurl=https://amerilend.net"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-block',
                textDecoration: 'none',
              }}
            >
              <Box
                component="img"
                src="https://verify.authorize.net/anetseal/images/secure90x72.gif"
                alt="Authorize.Net Merchant Verification"
                sx={{
                  border: 0,
                  cursor: 'pointer',
                }}
              />
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Click to Verify
            </Typography>
          </Box>
        </GlassCard>
      </Container>
    </Box>
  );
};

export default PremiumLoginPage;
