import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Link,
  InputAdornment,
  IconButton,
  Divider,
  Chip,
  LinearProgress,
  alpha,
  styled,
  keyframes,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  Phone,
  CheckCircle,
  Cancel,
  ArrowBack,
} from '@mui/icons-material';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const GlassCard = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: 24,
  padding: theme.spacing(5),
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
  animation: `${fadeIn} 0.6s ease-out`,
}));

const GradientButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
  borderRadius: 50,
  padding: '14px 32px',
  fontSize: '1rem',
  fontWeight: 700,
  color: '#ffffff',
  textTransform: 'none',
  boxShadow: '0 8px 24px rgba(0, 184, 143, 0.35)',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'linear-gradient(135deg, #00D4A0 0%, #5CEAC5 100%)',
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 32px rgba(0, 184, 143, 0.45)',
  },
  '&:disabled': {
    background: alpha('#00B88F', 0.5),
    color: alpha('#ffffff', 0.7),
  },
}));

const SocialButton = styled(Button)(({ theme }) => ({
  borderRadius: 50,
  padding: '12px 24px',
  fontSize: '0.95rem',
  fontWeight: 600,
  textTransform: 'none',
  border: '2px solid #E0E0E0',
  color: '#1B1F3A',
  backgroundColor: '#ffffff',
  transition: 'all 0.3s ease',
  '&:hover': {
    borderColor: '#00B88F',
    backgroundColor: alpha('#00B88F', 0.05),
    transform: 'translateY(-2px)',
  },
}));

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

const PremiumRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    score: 0,
    label: '',
    color: '#E0E0E0',
  });

  const calculatePasswordStrength = (password: string): PasswordStrength => {
    let score = 0;
    if (!password) return { score: 0, label: '', color: '#E0E0E0' };

    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    
    // Character variety checks
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    // Determine strength label and color
    if (score <= 2) return { score: 25, label: 'Weak', color: '#FF4757' };
    if (score <= 4) return { score: 50, label: 'Fair', color: '#FFA502' };
    if (score <= 5) return { score: 75, label: 'Good', color: '#2ED573' };
    return { score: 100, label: 'Strong', color: '#00B88F' };
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    const newValue = name === 'agreeToTerms' ? checked : value;
    
    setFormData(prev => ({ ...prev, [name]: newValue }));
    
    // Update password strength
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev: any) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: any = {};
    
    // Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    // Phone validation
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?1?\d{10,14}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number is invalid';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      if (formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      }
      if (!/[a-z]/.test(formData.password)) {
        newErrors.password = 'Password must contain lowercase letter';
      }
      if (!/[A-Z]/.test(formData.password)) {
        newErrors.password = 'Password must contain uppercase letter';
      }
      if (!/[0-9]/.test(formData.password)) {
        newErrors.password = 'Password must contain a number';
      }
      if (!/[^a-zA-Z0-9]/.test(formData.password)) {
        newErrors.password = 'Password must contain a special character';
      }
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    // Terms agreement validation
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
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
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/dashboard');
      } else {
        setErrors({ general: data.message || 'Registration failed' });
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
        background: 'linear-gradient(135deg, #1B1F3A 0%, #2D4A7C 50%, #00B88F 100%)',
        py: 8,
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
            mb: 3,
            color: '#ffffff',
            fontWeight: 600,
            textTransform: 'none',
            '&:hover': { backgroundColor: alpha('#ffffff', 0.1) },
          }}
        >
          Back to Home
        </Button>

        <GlassCard>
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
            Create Your Account
          </Typography>
          <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary', mb: 4 }}>
            Join AmeriLend and get your loan approved in minutes
          </Typography>

          {/* Error Message */}
          {errors.general && (
            <Box
              sx={{
                mb: 3,
                p: 2,
                borderRadius: 2,
                backgroundColor: alpha('#FF4757', 0.1),
                border: '1px solid #FF4757',
              }}
            >
              <Typography variant="body2" sx={{ color: '#FF4757', fontWeight: 600 }}>
                {errors.general}
              </Typography>
            </Box>
          )}

          {/* Social Registration Buttons */}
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

          {/* Registration Form */}
          <form onSubmit={handleSubmit}>
            {/* Name Fields */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <TextField
                fullWidth
                label="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                error={!!errors.firstName}
                helperText={errors.firstName}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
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
                label="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                error={!!errors.lastName}
                helperText={errors.lastName}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    backgroundColor: alpha('#F8F9FD', 0.5),
                    '&:hover': {
                      backgroundColor: '#F8F9FD',
                    },
                  },
                }}
              />
            </Box>

            {/* Email */}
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

            {/* Phone */}
            <TextField
              fullWidth
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              error={!!errors.phone}
              helperText={errors.phone}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone sx={{ color: 'text.secondary' }} />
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

            {/* Password */}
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

            {/* Password Strength Indicator */}
            {formData.password && (
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Password Strength
                  </Typography>
                  <Typography variant="caption" sx={{ color: passwordStrength.color, fontWeight: 600 }}>
                    {passwordStrength.label}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={passwordStrength.score}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#E0E0E0',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: passwordStrength.color,
                      borderRadius: 4,
                    },
                  }}
                />
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  <Chip
                    size="small"
                    icon={formData.password.length >= 8 ? <CheckCircle /> : <Cancel />}
                    label="8+ characters"
                    sx={{
                      fontSize: '0.7rem',
                      color: formData.password.length >= 8 ? '#2ED573' : '#E0E0E0',
                    }}
                  />
                  <Chip
                    size="small"
                    icon={/[A-Z]/.test(formData.password) ? <CheckCircle /> : <Cancel />}
                    label="Uppercase"
                    sx={{
                      fontSize: '0.7rem',
                      color: /[A-Z]/.test(formData.password) ? '#2ED573' : '#E0E0E0',
                    }}
                  />
                  <Chip
                    size="small"
                    icon={/[0-9]/.test(formData.password) ? <CheckCircle /> : <Cancel />}
                    label="Number"
                    sx={{
                      fontSize: '0.7rem',
                      color: /[0-9]/.test(formData.password) ? '#2ED573' : '#E0E0E0',
                    }}
                  />
                  <Chip
                    size="small"
                    icon={/[^a-zA-Z0-9]/.test(formData.password) ? <CheckCircle /> : <Cancel />}
                    label="Special char"
                    sx={{
                      fontSize: '0.7rem',
                      color: /[^a-zA-Z0-9]/.test(formData.password) ? '#2ED573' : '#E0E0E0',
                    }}
                  />
                </Box>
              </Box>
            )}

            {/* Confirm Password */}
            <TextField
              fullWidth
              label="Confirm Password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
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

            {/* Terms Agreement */}
            <FormControlLabel
              control={
                <Checkbox
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  sx={{
                    color: errors.agreeToTerms ? '#FF4757' : 'inherit',
                  }}
                />
              }
              label={
                <Typography variant="body2" sx={{ color: errors.agreeToTerms ? '#FF4757' : 'text.secondary' }}>
                  I agree to the{' '}
                  <Link href="#" sx={{ color: '#00B88F', fontWeight: 600 }}>
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="#" sx={{ color: '#00B88F', fontWeight: 600 }}>
                    Privacy Policy
                  </Link>
                </Typography>
              }
              sx={{ mb: 4 }}
            />

            {/* Register Button */}
            <GradientButton
              fullWidth
              type="submit"
              disabled={loading}
              sx={{ mb: 3 }}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </GradientButton>
          </form>

          {/* Login Link */}
          <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
            Already have an account?{' '}
            <Link
              component={RouterLink}
              to="/login"
              sx={{
                color: '#00B88F',
                fontWeight: 600,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}
            >
              Sign In
            </Link>
          </Typography>
        </GlassCard>
      </Container>
    </Box>
  );
};

export default PremiumRegisterPage;
