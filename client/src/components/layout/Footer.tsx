import React from 'react';
import { Box, Container, Typography, Grid, Link, Divider } from '@mui/material';
import CookieSettingsButton from '../common/CookieSettingsButton';

const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'primary.main',
        color: 'white',
        py: 4,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
              AmeriLend
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Trusted U.S. loan services with competitive rates and exceptional customer service.
            </Typography>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link href="/loans" color="inherit" underline="hover">
                Apply for Loan
              </Link>
              <Link href="/dashboard" color="inherit" underline="hover">
                Dashboard
              </Link>
              <Link href="/profile" color="inherit" underline="hover">
                My Profile
              </Link>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Legal & Compliance
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link href="/legal/terms-and-conditions" color="inherit" underline="hover">
                Terms & Conditions
              </Link>
              <Link href="/legal/privacy-policy" color="inherit" underline="hover">
                Privacy Policy
              </Link>
              <Link href="/legal/cookie-policy" color="inherit" underline="hover">
                Cookie Policy
              </Link>
              <Link href="/legal/loan-terms" color="inherit" underline="hover">
                Loan Terms
              </Link>
              <Link href="/legal/compliance" color="inherit" underline="hover">
                Regulatory Compliance
              </Link>
              <Link href="/legal/responsible-lending" color="inherit" underline="hover">
                Responsible Lending
              </Link>
            </Box>
          </Grid>
        </Grid>
        
        <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.2)' }} />
        
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" color="rgba(255, 255, 255, 0.8)">
            © 2025 AmeriLend. All rights reserved. | Licensed Lender | NMLS ID: 123456
          </Typography>
          <Typography variant="caption" color="rgba(255, 255, 255, 0.6)" sx={{ mt: 1, display: 'block' }}>
            AmeriLend is committed to responsible lending practices and full compliance with U.S. federal and state regulations.
          </Typography>
          <Box sx={{ mt: 2 }}>
            <CookieSettingsButton
              color="inherit"
              sx={{ color: 'rgba(255, 255, 255, 0.8)', '&:hover': { color: 'white' } }}
            />
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;