import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
} from '@mui/material';
import {
  Security,
  Speed,
  Support,
} from '@mui/icons-material';
import PreQualificationTool from '../components/common/PreQualificationTool';
import FinancialEducationHub from '../components/common/FinancialEducationHub';
import Logo from '../components/common/Logo';
import backgroundImage from '../assets/bench-accounting-C3V88BOoRoM-unsplash.jpg';

const LandingPage: React.FC = () => {
  return (
    <Box sx={{ backgroundColor: '#ffffff' }}>
      {/* Navigation Bar with Logo */}
      <Box
        sx={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e0e0e0',
          py: 2,
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            {/* Logo */}
            <Logo width={200} height={50} />
            
            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                sx={{
                  borderColor: '#1a365d',
                  color: '#1a365d',
                  '&:hover': {
                    borderColor: '#2d4a7c',
                    backgroundColor: 'rgba(26, 54, 93, 0.04)',
                  },
                }}
              >
                Login
              </Button>
              <Button
                component={Link}
                to="/register"
                variant="contained"
                sx={{
                  backgroundColor: '#1a365d',
                  '&:hover': {
                    backgroundColor: '#2d4a7c',
                  },
                }}
              >
                Sign Up
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Hero Section - Premium UX with Real Background Image */}
      <Box
        sx={{
          position: 'relative',
          minHeight: '90vh',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%)',
        }}
      >
        {/* Real Background Image - Using img tag for reliability */}
        <img
          src={backgroundImage}
          alt="Financial workspace background"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: 0.8,
            zIndex: 0,
          }}
        />
        
        {/* Animated Gradient Overlay */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, rgba(26,54,93,0.3) 0%, rgba(45,74,124,0.2) 100%)',
            zIndex: 1,
          }}
        />

        {/* Unique Floating Elements - Financial Icons */}
        {/* Dollar Bill */}
        <Box
          sx={{
            position: 'absolute',
            top: '15%',
            left: '10%',
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '40px',
            fontWeight: 'bold',
            color: '#1a365d',
            boxShadow: '0 8px 32px rgba(212, 175, 55, 0.3)',
            animation: 'float 6s ease-in-out infinite',
            zIndex: 2,
            '@keyframes float': {
              '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
              '50%': { transform: 'translateY(-20px) rotate(5deg)' },
            },
          }}
        >
          $
        </Box>

        {/* Credit Card */}
        <Box
          sx={{
            position: 'absolute',
            top: '60%',
            right: '12%',
            width: '100px',
            height: '65px',
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
            borderRadius: '8px',
            boxShadow: '0 8px 32px rgba(255, 255, 255, 0.2)',
            animation: 'float2 7s ease-in-out infinite',
            zIndex: 2,
            '@keyframes float2': {
              '0%, 100%': { transform: 'translateY(0px) rotate(-3deg)' },
              '50%': { transform: 'translateY(-25px) rotate(3deg)' },
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '15px',
              left: '10px',
              width: '30px',
              height: '20px',
              background: '#d4af37',
              borderRadius: '4px',
            },
          }}
        />

        {/* Chart Arrow Up */}
        <Box
          sx={{
            position: 'absolute',
            bottom: '20%',
            left: '15%',
            width: '70px',
            height: '70px',
            background: 'rgba(76, 216, 181, 0.2)',
            borderRadius: '50%',
            border: '3px solid #4CD8B5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'pulse 3s ease-in-out infinite',
            zIndex: 2,
            '@keyframes pulse': {
              '0%, 100%': { transform: 'scale(1)', opacity: 1 },
              '50%': { transform: 'scale(1.1)', opacity: 0.8 },
            },
          }}
        >
          <Box
            sx={{
              width: 0,
              height: 0,
              borderLeft: '15px solid transparent',
              borderRight: '15px solid transparent',
              borderBottom: '25px solid #4CD8B5',
            }}
          />
        </Box>

        {/* Piggy Bank Icon */}
        <Box
          sx={{
            position: 'absolute',
            top: '25%',
            right: '20%',
            fontSize: '60px',
            animation: 'float3 8s ease-in-out infinite',
            zIndex: 2,
            filter: 'drop-shadow(0 8px 16px rgba(212, 175, 55, 0.3))',
            '@keyframes float3': {
              '0%, 100%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-30px)' },
            },
          }}
        >
          🏦
        </Box>

        {/* Money Bag */}
        <Box
          sx={{
            position: 'absolute',
            bottom: '30%',
            right: '8%',
            fontSize: '50px',
            animation: 'float 5s ease-in-out infinite',
            animationDelay: '1s',
            zIndex: 2,
            filter: 'drop-shadow(0 8px 16px rgba(76, 216, 181, 0.3))',
          }}
        >
          💰
        </Box>

        {/* Percentage Symbol */}
        <Box
          sx={{
            position: 'absolute',
            top: '40%',
            left: '8%',
            width: '60px',
            height: '60px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#d4af37',
            border: '2px solid rgba(212, 175, 55, 0.5)',
            animation: 'rotate 10s linear infinite',
            zIndex: 2,
            '@keyframes rotate': {
              '0%': { transform: 'rotate(0deg)' },
              '100%': { transform: 'rotate(360deg)' },
            },
          }}
        >
          %
        </Box>

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 3 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography 
                variant="h1" 
                component="h1" 
                gutterBottom
                sx={{ 
                  fontSize: { xs: '2.5rem', md: '4.5rem' },
                  fontWeight: 800,
                  mb: 3,
                  color: 'white',
                  textShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  lineHeight: 1.2,
                }}
              >
                Your Financial<br />
                Freedom Starts Here
              </Typography>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 5, 
                  color: 'rgba(255,255,255,0.95)',
                  fontSize: { xs: '1.1rem', md: '1.4rem' },
                  fontWeight: 400,
                  lineHeight: 1.6,
                  textShadow: '0 2px 8px rgba(0,0,0,0.2)',
                }}
              >
                Fast, secure loans designed for Americans. Get up to $50,000 with competitive rates starting at <span style={{ color: '#4CD8B5', fontWeight: 600 }}>2% processing fee</span>. Your journey to financial freedom begins today.
              </Typography>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  component={Link}
                  to="/register"
                  sx={{ 
                    px: 6, 
                    py: 2.5,
                    fontSize: '1.2rem',
                    background: 'linear-gradient(135deg, #4CD8B5 0%, #00B88F 100%)',
                    borderRadius: '50px',
                    textTransform: 'none',
                    fontWeight: 700,
                    boxShadow: '0 12px 40px rgba(76, 216, 181, 0.4)',
                    border: 'none',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      boxShadow: '0 16px 50px rgba(76, 216, 181, 0.5)',
                      background: 'linear-gradient(135deg, #5DE3C6 0%, #00C99D 100%)',
                    },
                  }}
                >
                  Get Started Now →
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  sx={{ 
                    px: 6,
                    py: 2.5,
                    fontSize: '1.1rem',
                    color: 'white', 
                    borderColor: 'rgba(255,255,255,0.4)',
                    borderWidth: '2px',
                    borderRadius: '50px',
                    textTransform: 'none',
                    fontWeight: 600,
                    backdropFilter: 'blur(10px)',
                    background: 'rgba(255,255,255,0.08)',
                    transition: 'all 0.3s ease',
                    '&:hover': { 
                      borderColor: 'white',
                      borderWidth: '2px',
                      background: 'rgba(255,255,255,0.15)',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 8px 24px rgba(255,255,255,0.2)',
                    }
                  }}
                >
                  Learn More
                </Button>
              </Box>
              
              {/* Trust Indicators */}
              <Box sx={{ display: 'flex', gap: 4, mt: 6, flexWrap: 'wrap' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ color: '#4CD8B5', fontWeight: 700 }}>
                    10K+
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                    Happy Customers
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ color: '#4CD8B5', fontWeight: 700 }}>
                    $50M+
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                    Loans Funded
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ color: '#4CD8B5', fontWeight: 700 }}>
                    4.9★
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                    Customer Rating
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Hero Image/Illustration */}
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box
                sx={{
                  width: '100%',
                  height: '500px',
                  background: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '24px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=800&q=80"
                  alt="Financial Success"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.8,
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 30,
                    left: 30,
                    right: 30,
                    background: 'rgba(26, 54, 93, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '16px',
                    padding: '20px',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                  }}
                >
                  <Typography variant="h6" sx={{ color: '#d4af37', fontWeight: 600, mb: 1 }}>
                    Fast Approval
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                    Get approved in minutes with our AI-powered system
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section - MoneyLion Style */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography 
            variant="h2" 
            component="h2" 
            gutterBottom
            sx={{ 
              fontSize: { xs: '2rem', md: '3rem' },
              fontWeight: 700,
              color: '#1B1F3A',
              mb: 3,
            }}
          >
            Why Choose AmeriLend?
          </Typography>
          <Typography 
            variant="h6" 
            color="text.secondary" 
            sx={{ 
              fontSize: { xs: '1rem', md: '1.25rem' },
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Fast, secure, and reliable financial solutions designed specifically for Americans
          </Typography>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                border: '2px solid transparent',
                borderRadius: '20px',
                '&:hover': {
                  borderColor: '#00B88F',
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 60px rgba(0, 184, 143, 0.15)',
                },
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 3,
                  background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Security sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography 
                variant="h5" 
                gutterBottom
                sx={{ 
                  fontWeight: 600,
                  color: '#1B1F3A',
                  mb: 2,
                }}
              >
                Bank-Level Security
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ lineHeight: 1.6 }}
              >
                Your data is protected with enterprise-grade encryption and security protocols trusted by major financial institutions.
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                border: '2px solid transparent',
                borderRadius: '20px',
                '&:hover': {
                  borderColor: '#6B4DE7',
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 60px rgba(107, 77, 231, 0.15)',
                },
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 3,
                  background: 'linear-gradient(135deg, #6B4DE7 0%, #9977ED 100%)',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Speed sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography 
                variant="h5" 
                gutterBottom
                sx={{ 
                  fontWeight: 600,
                  color: '#1B1F3A',
                  mb: 2,
                }}
              >
                Lightning Fast
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ lineHeight: 1.6 }}
              >
                Get approved in minutes and receive funds as fast as the same day. No lengthy paperwork or waiting periods.
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                border: '2px solid transparent',
                borderRadius: '20px',
                '&:hover': {
                  borderColor: '#F59E0B',
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 60px rgba(245, 158, 11, 0.15)',
                },
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 3,
                  background: 'linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%)',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Support sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography 
                variant="h5" 
                gutterBottom
                sx={{ 
                  fontWeight: 600,
                  color: '#1B1F3A',
                  mb: 2,
                }}
              >
                24/7 Support
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ lineHeight: 1.6 }}
              >
                Our dedicated support team is available around the clock to help you with any questions or concerns.
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Pre-Qualification Tool Section */}
      <Box 
        sx={{ 
          bgcolor: '#f8fafc',
          py: { xs: 8, md: 12 },
        }}
      >
        <Container maxWidth="lg">
          <PreQualificationTool />
        </Container>
      </Box>

      {/* Financial Education Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <FinancialEducationHub />
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #00B88F 0%, #6B4DE7 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography 
            variant="h2" 
            component="h2" 
            gutterBottom
            sx={{ 
              fontSize: { xs: '2rem', md: '3rem' },
              fontWeight: 700,
              mb: 3,
            }}
          >
            Ready to Get Started?
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              mb: 4, 
              opacity: 0.95,
              fontSize: { xs: '1rem', md: '1.25rem' },
              lineHeight: 1.6,
            }}
          >
            Join thousands of Americans who trust AmeriLend for their financial needs. Apply now and get approved in minutes.
          </Typography>
          <Button
            variant="contained"
            size="large"
            component={Link}
            to="/register"
            sx={{ 
              px: 6, 
              py: 2.5,
              fontSize: '1.2rem',
              background: 'rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)',
              borderRadius: '50px',
              textTransform: 'none',
              fontWeight: 600,
              border: '2px solid rgba(255,255,255,0.3)',
              '&:hover': {
                background: 'rgba(255,255,255,0.3)',
                transform: 'translateY(-2px)',
                boxShadow: '0 12px 40px rgba(255,255,255,0.2)',
              },
            }}
          >
            Apply Now - It's Free
          </Button>
        </Container>
      </Box>

      {/* Equal Housing Lender & FDIC Footer */}
      <Box
        sx={{
          backgroundColor: '#f5f5f5',
          py: 4,
          borderTop: '1px solid #e0e0e0',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              textAlign: 'center',
            }}
          >
            {/* Equal Housing Lender */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                component="img"
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Equal_Housing_Lender.svg/1200px-Equal_Housing_Lender.svg.png"
                alt="Equal Housing Lender"
                sx={{
                  width: 50,
                  height: 50,
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  color: '#666',
                  fontWeight: 500,
                }}
              >
                Equal Housing Lender
              </Typography>
            </Box>

            {/* Divider */}
            <Box
              sx={{
                width: { xs: '100%', md: '1px' },
                height: { xs: '1px', md: '50px' },
                backgroundColor: '#d0d0d0',
              }}
            />

            {/* Member FDIC */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 50,
                  height: 50,
                  backgroundColor: '#003366',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  color: 'white',
                  fontSize: '14px',
                  textAlign: 'center',
                  lineHeight: 1.2,
                  padding: '4px',
                }}
              >
                FDIC
              </Box>
              <Typography
                variant="body2"
                sx={{
                  color: '#666',
                  fontWeight: 500,
                }}
              >
                Member FDIC
              </Typography>
            </Box>

            {/* Divider */}
            <Box
              sx={{
                width: { xs: '100%', md: '1px' },
                height: { xs: '1px', md: '50px' },
                backgroundColor: '#d0d0d0',
              }}
            />

            {/* NMLS Disclosure */}
            <Box>
              <Typography
                variant="body2"
                sx={{
                  color: '#666',
                  fontWeight: 500,
                }}
              >
                NMLS ID: Pending
              </Typography>
            </Box>
          </Box>

          {/* Disclaimer Text */}
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography
              variant="caption"
              sx={{
                color: '#999',
                fontSize: '0.75rem',
                lineHeight: 1.6,
                display: 'block',
                maxWidth: '900px',
                mx: 'auto',
              }}
            >
              AmeriLend is committed to ensuring that all persons have equal access to credit. We comply with the Equal Credit Opportunity Act and Fair Housing Act. 
              Loans are subject to credit approval. Terms and conditions apply. FDIC insurance covers deposits only; loans and investments are not FDIC insured.
              All loans are made in accordance with state and federal lending regulations.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;