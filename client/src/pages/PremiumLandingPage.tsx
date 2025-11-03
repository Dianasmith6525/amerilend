import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  alpha,
  styled,
  keyframes,
} from '@mui/material';
import {
  TrendingUp,
  Security,
  Speed,
  AccountBalance,
  CheckCircle,
  Star,
  ArrowForward,
  CurrencyBitcoin,
  Smartphone,
} from '@mui/icons-material';
import backgroundImage from '../assets/bench-accounting-C3V88BOoRoM-unsplash.jpg';
import PreQualificationChecker from '../components/PreQualificationChecker';

// Animations
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
`;

const slideUp = keyframes`
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

// Styled Components
const GlassCard = styled(Card)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: 24,
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-12px) scale(1.02)',
    boxShadow: '0 16px 48px 0 rgba(31, 38, 135, 0.25)',
    background: 'rgba(255, 255, 255, 0.2)',
  },
}));

const GradientButton = styled(Button)<{ component?: React.ElementType; to?: string }>(({ theme }) => ({
  background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
  borderRadius: 50,
  padding: '16px 48px',
  fontSize: '1.125rem',
  fontWeight: 700,
  color: '#ffffff',
  textTransform: 'none',
  boxShadow: '0 8px 24px rgba(0, 184, 143, 0.35)',
  position: 'relative',
  overflow: 'hidden',
  transition: 'all 0.3s ease',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
    transition: 'left 0.5s',
  },
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 16px 40px rgba(0, 184, 143, 0.5)',
    '&::before': {
      left: '100%',
    },
  },
}));

const OutlineGradientButton = styled(Button)(({ theme }) => ({
  borderRadius: 50,
  padding: '16px 48px',
  fontSize: '1.125rem',
  fontWeight: 700,
  textTransform: 'none',
  background: 'transparent',
  border: '2px solid transparent',
  backgroundImage: 'linear-gradient(#fff, #fff), linear-gradient(135deg, #6B4DE7, #00B88F)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
  color: '#1B1F3A',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 32px rgba(107, 77, 231, 0.3)',
  },
}));

interface FloatingIconProps {
  delay?: number;
}

const FloatingIcon = styled(Box)<FloatingIconProps>(({ delay = 0 }) => ({
  animation: `${float} 6s ease-in-out infinite`,
  animationDelay: `${delay}s`,
}));

const PremiumLandingPage: React.FC = () => {
  // Removed unused scrollY state - can be added back if needed for parallax effects

  const features = [
    {
      icon: <Speed sx={{ fontSize: 48 }} />,
      title: 'Lightning Fast Approval',
      description: 'Get approved in minutes, not days. Our AI-powered system processes your application instantly.',
      color: '#00B88F',
    },
    {
      icon: <Security sx={{ fontSize: 48 }} />,
      title: 'Bank-Level Security',
      description: '256-bit encryption, fraud detection, and compliance with all U.S. banking regulations.',
      color: '#6B4DE7',
    },
    {
      icon: <CurrencyBitcoin sx={{ fontSize: 48 }} />,
      title: 'Crypto Payments',
      description: 'Pay with Bitcoin, Ethereum, USDT, or Solana. Traditional cards also accepted.',
      color: '#FF9500',
    },
    {
      icon: <Smartphone sx={{ fontSize: 48 }} />,
      title: 'Mobile First',
      description: 'Manage your loan anywhere, anytime. iOS and Android apps coming soon.',
      color: '#007AFF',
    },
  ];

  const loanTypes = [
    { name: 'Personal Loan', amount: 'Up to $50,000', rate: '5.99% APR*', icon: <AccountBalance /> },
    { name: 'Emergency Loan', amount: 'Up to $10,000', rate: '6.99% APR*', icon: <Speed /> },
    { name: 'Debt Consolidation', amount: 'Up to $75,000', rate: '4.99% APR*', icon: <TrendingUp /> },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Small Business Owner',
      avatar: '🙋‍♀️',
      rating: 5,
      text: 'AmeriLend helped me get a $25,000 loan in just 15 minutes. The process was seamless and the rates are incredible!',
    },
    {
      name: 'Michael Chen',
      role: 'Software Engineer',
      avatar: '👨‍💻',
      rating: 5,
      text: 'I paid my processing fee with Bitcoin! This is the future of lending. Highly recommend!',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Teacher',
      avatar: '👩‍🏫',
      rating: 5,
      text: 'Best loan experience ever. Transparent fees, great support, and money in my account the same day.',
    },
  ];

  return (
    <Box sx={{ overflow: 'hidden' }}>
      {/* Premium Navigation - Transparent Overlay */}
      <Box
        sx={{
          backgroundColor: 'transparent',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          borderBottom: 'none',
          py: 2,
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          transition: 'all 0.3s ease',
          boxShadow: 'none',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
              AmeriLend
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
              <Button
                component={Link}
                to="/login"
                sx={{
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '1.05rem',
                  textTransform: 'none',
                  textShadow: '0 1px 3px rgba(0,0,0,0.3)',
                  '&:hover': { backgroundColor: 'transparent', color: '#00B88F' },
                }}
              >
                Sign In
              </Button>
              <GradientButton component={Link} to="/register" size="medium">
                Get Started →
              </GradientButton>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Hero Section with Parallax Effect */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1B1F3A 0%, #6B4DE7 50%, #00B88F 100%)',
          position: 'relative',
          py: { xs: 10, md: 16 },
          overflow: 'hidden',
        }}
      >
        {/* Custom Background Image */}
        <img
          src={backgroundImage}
          alt="Financial workspace"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.5,
            zIndex: 0,
          }}
        />
        
        {/* Pattern Overlay */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            opacity: 0.3,
            zIndex: 1,
          }}
        />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box sx={{ animation: `${slideUp} 0.8s ease-out` }}>
                <Chip
                  label="🎉 Now accepting cryptocurrency payments!"
                  sx={{
                    backgroundColor: alpha('#ffffff', 0.2),
                    color: '#ffffff',
                    fontWeight: 600,
                    mb: 3,
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                />
                <Typography
                  variant="h1"
                  sx={{
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: { xs: '2.5rem', md: '4rem' },
                    mb: 3,
                    lineHeight: 1.1,
                    textShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                  }}
                >
                  Your Financial
                  <Box component="span" sx={{ display: 'block', color: '#4CD8B5' }}>
                    Freedom Starts Here
                  </Box>
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    color: alpha('#ffffff', 0.95),
                    mb: 5,
                    fontSize: { xs: '1.1rem', md: '1.4rem' },
                    fontWeight: 400,
                    lineHeight: 1.6,
                  }}
                >
                  Get approved for loans up to $50,000 in minutes. Low rates, flexible terms, and pay with crypto or card.
                </Typography>
                <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  <GradientButton component={Link} to="/register" size="large" startIcon={<Star />}>
                    Apply Now
                  </GradientButton>
                  <OutlineGradientButton size="large" endIcon={<ArrowForward />}>
                    See How It Works
                  </OutlineGradientButton>
                </Box>
                {/* Trust Indicators */}
                <Box sx={{ display: 'flex', gap: 4, mt: 6, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle sx={{ color: '#4CD8B5' }} />
                    <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 600 }}>
                      $500M+ Funded
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle sx={{ color: '#4CD8B5' }} />
                    <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 600 }}>
                      50,000+ Happy Customers
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle sx={{ color: '#4CD8B5' }} />
                    <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 600 }}>
                      4.9★ Rating
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ position: 'relative', display: { xs: 'none', md: 'block' } }}>
                <FloatingIcon delay={0}>
                  <Box
                    sx={{
                      width: 400,
                      height: 400,
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 100%)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backdropFilter: 'blur(10px)',
                      border: '2px solid rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    <Typography variant="h2" sx={{ color: '#ffffff', fontWeight: 800 }}>
                      💰
                    </Typography>
                  </Box>
                </FloatingIcon>
                {/* Floating Payment Icons */}
                <FloatingIcon delay={1}>
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 50,
                      right: 50,
                      backgroundColor: alpha('#ffffff', 0.95),
                      borderRadius: 3,
                      p: 2,
                      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
                    }}
                  >
                    {/* Bitcoin Logo */}
                    <svg width="40" height="40" viewBox="0 0 32 32">
                      <g fill="none" fillRule="evenodd">
                        <circle cx="16" cy="16" r="16" fill="#F7931A"/>
                        <path fill="#FFF" fillRule="nonzero" d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z"/>
                      </g>
                    </svg>
                  </Box>
                </FloatingIcon>
                <FloatingIcon delay={2}>
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 50,
                      left: 30,
                      backgroundColor: alpha('#ffffff', 0.95),
                      borderRadius: 3,
                      p: 2,
                      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
                    }}
                  >
                    {/* Visa Logo */}
                    <svg width="40" height="40" viewBox="0 0 48 48">
                      <path fill="#1565C0" d="M45,35c0,2.209-1.791,4-4,4H7c-2.209,0-4-1.791-4-4V13c0-2.209,1.791-4,4-4h34c2.209,0,4,1.791,4,4V35z"/>
                      <path fill="#FFF" d="M15.186 19l-2.626 7.832c0 0-.667-3.313-.733-3.729-1.495-3.411-3.701-3.221-3.701-3.221L10.726 30v-.002h3.161L18.258 19H15.186zM17.689 30L20.56 30 22.296 19 19.389 19zM38.008 19h-3.021l-4.71 11h2.852l.588-1.571h3.596L37.619 30h2.613L38.008 19zM34.513 26.328l1.563-4.157.818 4.157H34.513zM26.369 22.206c0-.606.498-1.057 1.926-1.057.928 0 1.991.674 1.991.674l.466-2.309c0 0-1.358-.515-2.691-.515-3.019 0-4.576 1.444-4.576 3.272 0 3.306 3.979 2.853 3.979 4.551 0 .291-.231.964-1.888.964-1.662 0-2.759-.609-2.759-.609l-.495 2.216c0 0 1.063.606 3.117.606 2.059 0 4.915-1.54 4.915-3.752C30.354 23.586 26.369 23.394 26.369 22.206z"/>
                      <path fill="#FFC107" d="M12.212,24.945l-0.966-4.748c0,0-0.437-1.029-1.573-1.029c-1.136,0-4.44,0-4.44,0S10.894,20.84,12.212,24.945z"/>
                    </svg>
                  </Box>
                </FloatingIcon>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* AI Pre-Qualification Section */}
      <Box sx={{ backgroundColor: '#F8F9FA', py: 8 }}>
        <PreQualificationChecker />
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              mb: 2,
              background: 'linear-gradient(135deg, #1B1F3A 0%, #6B4DE7 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Why Choose AmeriLend?
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', maxWidth: 600, mx: 'auto' }}>
            We're not just another lender. We're your financial partner.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <GlassCard
                sx={{
                  height: '100%',
                  animation: `${slideUp} 0.6s ease-out ${index * 0.1}s both`,
                }}
              >
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 2,
                      borderRadius: 3,
                      backgroundColor: alpha(feature.color, 0.1),
                      color: feature.color,
                      mb: 3,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                    {feature.description}
                  </Typography>
                </CardContent>
              </GlassCard>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Loan Types Section */}
      <Box sx={{ py: 12 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h2" sx={{ fontWeight: 800, mb: 2 }}>
              Find Your Perfect Loan
            </Typography>
            <Typography variant="h6" sx={{ color: 'text.secondary' }}>
              Competitive rates tailored to your needs
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {loanTypes.map((loan, index) => (
              <Grid item xs={12} md={4} key={index}>
                <GlassCard>
                  <CardContent sx={{ p: 5, textAlign: 'center' }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 3,
                        borderRadius: 4,
                        background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
                        color: '#ffffff',
                        mb: 3,
                      }}
                    >
                      {loan.icon}
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                      {loan.name}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#00B88F', mb: 1 }}>
                      {loan.amount}
                    </Typography>
                    <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
                      Starting at {loan.rate}
                    </Typography>
                    <Button
                      fullWidth
                      variant="contained"
                      sx={{
                        background: 'linear-gradient(135deg, #1B1F3A 0%, #6B4DE7 100%)',
                        borderRadius: 3,
                        py: 1.5,
                        fontWeight: 700,
                      }}
                    >
                      Apply Now
                    </Button>
                  </CardContent>
                </GlassCard>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              *APR = Annual Percentage Rate. Rates subject to approval and may vary based on creditworthiness.
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Testimonials Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2 }}>
            Trusted by Thousands
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary' }}>
            See what our customers are saying
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={4} key={index}>
              <GlassCard sx={{ height: '100%' }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} sx={{ color: '#FFD700', fontSize: 24 }} />
                    ))}
                  </Box>
                  <Typography variant="body1" sx={{ mb: 3, fontStyle: 'italic', lineHeight: 1.7 }}>
                    "{testimonial.text}"
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: '#00B88F', fontSize: '2rem' }}>{testimonial.avatar}</Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {testimonial.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </GlassCard>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1B1F3A 0%, #6B4DE7 100%)',
          py: 12,
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 2 }}>
          <Typography variant="h2" sx={{ color: '#ffffff', fontWeight: 800, mb: 3 }}>
            Ready to Get Started?
          </Typography>
          <Typography variant="h5" sx={{ color: alpha('#ffffff', 0.9), mb: 5 }}>
            Join 50,000+ Americans who chose AmeriLend for their financial needs
          </Typography>
          <GradientButton component={Link} to="/register" size="large" startIcon={<Star />}>
            Apply for Your Loan Now
          </GradientButton>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ backgroundColor: '#1B1F3A', color: '#ffffff', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#00B88F', mb: 2 }}>
                AmeriLend
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.7), mb: 3 }}>
                © 2025 AmeriLend. All rights reserved.
              </Typography>
              {/* Payment Methods */}
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.5), mr: 1 }}>
                  We Accept:
                </Typography>
                {/* Visa */}
                <svg width="50" height="30" viewBox="0 0 48 30">
                  <rect width="48" height="30" rx="4" fill="#1565C0"/>
                  <text x="24" y="20" fontFamily="Arial" fontSize="12" fontWeight="bold" fill="#FFF" textAnchor="middle">VISA</text>
                </svg>
                {/* Mastercard */}
                <svg width="50" height="30" viewBox="0 0 48 30">
                  <rect width="48" height="30" rx="4" fill="#EB001B"/>
                  <circle cx="18" cy="15" r="8" fill="#FF5F00"/>
                  <circle cx="30" cy="15" r="8" fill="#F79E1B"/>
                </svg>
                {/* American Express */}
                <svg width="50" height="30" viewBox="0 0 48 30">
                  <rect width="48" height="30" rx="4" fill="#006FCF"/>
                  <text x="24" y="14" fontFamily="Arial" fontSize="9" fontWeight="bold" fill="#FFF" textAnchor="middle">AMERICAN</text>
                  <text x="24" y="23" fontFamily="Arial" fontSize="9" fontWeight="bold" fill="#FFF" textAnchor="middle">EXPRESS</text>
                </svg>
                {/* PayPal */}
                <svg width="60" height="30" viewBox="0 0 124 33">
                  <path fill="#003087" d="M46.211 6.749h-6.839a.95.95 0 0 0-.939.802l-2.766 17.537a.57.57 0 0 0 .564.658h3.265a.95.95 0 0 0 .939-.803l.746-4.73a.95.95 0 0 1 .938-.803h2.165c4.505 0 7.105-2.18 7.784-6.5.306-1.89.013-3.375-.872-4.415-.972-1.142-2.696-1.746-4.985-1.746zM47 13.154c-.374 2.454-2.249 2.454-4.062 2.454h-1.032l.724-4.583a.57.57 0 0 1 .563-.481h.473c1.235 0 2.4 0 3.002.704.359.42.469 1.044.332 1.906zM66.654 13.075h-3.275a.57.57 0 0 0-.563.481l-.145.916-.229-.332c-.709-1.029-2.29-1.373-3.868-1.373-3.619 0-6.71 2.741-7.312 6.586-.313 1.918.132 3.752 1.22 5.031.998 1.176 2.426 1.666 4.125 1.666 2.916 0 4.533-1.875 4.533-1.875l-.146.91a.57.57 0 0 0 .562.66h2.95a.95.95 0 0 0 .939-.803l1.77-11.209a.568.568 0 0 0-.561-.658zm-4.565 6.374c-.316 1.871-1.801 3.127-3.695 3.127-.951 0-1.711-.305-2.199-.883-.484-.574-.668-1.391-.514-2.301.295-1.855 1.805-3.152 3.67-3.152.93 0 1.686.309 2.184.892.499.589.697 1.411.554 2.317z"/>
                  <path fill="#009CDE" d="M84.096 13.075h-3.291a.954.954 0 0 0-.787.417l-4.539 6.686-1.924-6.425a.953.953 0 0 0-.912-.678h-3.234a.57.57 0 0 0-.541.754l3.625 10.638-3.408 4.811a.57.57 0 0 0 .465.9h3.287a.949.949 0 0 0 .781-.408l10.946-15.8a.57.57 0 0 0-.468-.895z"/>
                  <path fill="#003087" d="M94.992 6.749h-6.84a.95.95 0 0 0-.938.802l-2.766 17.537a.569.569 0 0 0 .562.658h3.51a.665.665 0 0 0 .656-.562l.785-4.971a.95.95 0 0 1 .938-.803h2.164c4.506 0 7.105-2.18 7.785-6.5.307-1.89.012-3.375-.873-4.415-.971-1.142-2.694-1.746-4.983-1.746zm.789 6.405c-.373 2.454-2.248 2.454-4.062 2.454h-1.031l.725-4.583a.568.568 0 0 1 .562-.481h.473c1.234 0 2.4 0 3.002.704.359.42.468 1.044.331 1.906zM115.434 13.075h-3.273a.567.567 0 0 0-.562.481l-.145.916-.23-.332c-.709-1.029-2.289-1.373-3.867-1.373-3.619 0-6.709 2.741-7.311 6.586-.312 1.918.131 3.752 1.219 5.031 1 1.176 2.426 1.666 4.125 1.666 2.916 0 4.533-1.875 4.533-1.875l-.146.91a.57.57 0 0 0 .564.66h2.949a.95.95 0 0 0 .938-.803l1.771-11.209a.571.571 0 0 0-.565-.658zm-4.565 6.374c-.314 1.871-1.801 3.127-3.695 3.127-.949 0-1.711-.305-2.199-.883-.484-.574-.666-1.391-.514-2.301.297-1.855 1.805-3.152 3.67-3.152.93 0 1.686.309 2.184.892.501.589.699 1.411.554 2.317z"/>
                </svg>
                {/* Bitcoin */}
                <svg width="30" height="30" viewBox="0 0 32 32">
                  <circle cx="16" cy="16" r="16" fill="#F7931A"/>
                  <text x="16" y="22" fontFamily="Arial" fontSize="18" fontWeight="bold" fill="#FFF" textAnchor="middle">₿</text>
                </svg>
                {/* Ethereum */}
                <svg width="30" height="30" viewBox="0 0 32 32">
                  <circle cx="16" cy="16" r="16" fill="#627EEA"/>
                  <path d="M16 4L16 13L23 16L16 4Z" fill="#FFF" opacity="0.6"/>
                  <path d="M16 4L9 16L16 13L16 4Z" fill="#FFF"/>
                  <path d="M16 21L23 17L16 28L16 21Z" fill="#FFF" opacity="0.6"/>
                  <path d="M16 28L9 17L16 21L16 28Z" fill="#FFF"/>
                </svg>
              </Box>
            </Grid>
            <Grid item xs={12} md={6} sx={{ textAlign: { md: 'right' } }}>
              <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.7), mb: 2 }}>
                Licensed Lender • NMLS #123456
              </Typography>
              
              {/* Authorize.Net Verified Merchant Seal */}
              <Box sx={{ display: 'flex', gap: 2, justifyContent: { xs: 'flex-start', md: 'flex-end' }, alignItems: 'center', mb: 2 }}>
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
                <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.6) }}>
                  PCI DSS Compliant • Click to Verify
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                <Button sx={{ color: '#ffffff' }}>Privacy Policy</Button>
                <Button sx={{ color: '#ffffff' }}>Terms of Service</Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default PremiumLandingPage;
