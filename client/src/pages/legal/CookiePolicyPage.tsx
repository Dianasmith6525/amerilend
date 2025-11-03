import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Link,
} from '@mui/material';
import {
  Cookie,
  Security,
  Analytics,
  Settings,
  Schedule,
  Delete,
  Visibility,
} from '@mui/icons-material';

const CookiePolicyPage: React.FC = () => {
  const handleOpenCookieSettings = () => {
    // Trigger cookie settings modal
    localStorage.removeItem('amerilend_cookie_consent');
    window.location.reload();
  };

  const cookieTypes = [
    {
      category: 'Necessary Cookies',
      purpose: 'Essential for website functionality',
      retention: 'Session / 1 year',
      canDisable: false,
      icon: <Security />,
      color: '#d32f2f',
      examples: [
        { name: 'session_id', purpose: 'User session management', retention: 'Session' },
        { name: 'csrf_token', purpose: 'Security protection', retention: '24 hours' },
        { name: 'auth_token', purpose: 'User authentication', retention: '30 days' },
        { name: 'load_balancer', purpose: 'Server routing', retention: 'Session' },
      ]
    },
    {
      category: 'Functional Cookies',
      purpose: 'Enhance user experience and preferences',
      retention: '1 year',
      canDisable: true,
      icon: <Settings />,
      color: '#1976d2',
      examples: [
        { name: 'language_pref', purpose: 'Remember language selection', retention: '1 year' },
        { name: 'ui_theme', purpose: 'Interface theme preference', retention: '1 year' },
        { name: 'form_data', purpose: 'Save form progress', retention: '7 days' },
        { name: 'accessibility', purpose: 'Accessibility settings', retention: '1 year' },
      ]
    },
    {
      category: 'Analytics Cookies',
      purpose: 'Understand website usage and performance',
      retention: '2 years',
      canDisable: true,
      icon: <Analytics />,
      color: '#388e3c',
      examples: [
        { name: '_ga', purpose: 'Google Analytics identifier', retention: '2 years' },
        { name: '_gid', purpose: 'Google Analytics session', retention: '24 hours' },
        { name: 'page_views', purpose: 'Track page visits', retention: '1 year' },
        { name: 'user_journey', purpose: 'User behavior analysis', retention: '6 months' },
      ]
    },
    {
      category: 'Marketing Cookies',
      purpose: 'Deliver relevant advertisements',
      retention: '1 year',
      canDisable: true,
      icon: <Cookie />,
      color: '#f57c00',
      examples: [
        { name: 'ad_preference', purpose: 'Advertising personalization', retention: '1 year' },
        { name: 'conversion_track', purpose: 'Marketing campaign tracking', retention: '90 days' },
        { name: 'social_media', purpose: 'Social media integration', retention: '6 months' },
        { name: 'retargeting', purpose: 'Remarketing campaigns', retention: '180 days' },
      ]
    }
  ];

  const thirdPartyServices = [
    { name: 'Google Analytics', purpose: 'Website analytics', privacy: 'https://policies.google.com/privacy' },
    { name: 'Google reCAPTCHA', purpose: 'Spam protection', privacy: 'https://policies.google.com/privacy' },
    { name: 'Authorize.Net', purpose: 'Payment processing', privacy: 'https://www.authorize.net/company/privacy/' },
    { name: 'Plaid', purpose: 'Bank account verification', privacy: 'https://plaid.com/legal/privacy' },
    { name: 'Experian', purpose: 'Credit reporting', privacy: 'https://www.experian.com/privacy' },
  ];

  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Paper elevation={3} sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Cookie sx={{ fontSize: 40, mr: 2 }} />
            <Typography variant="h3" component="h1" fontWeight="bold">
              Cookie Policy
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            How AmeriLend uses cookies and similar technologies to enhance your experience
          </Typography>
          <Chip label="Last Updated: October 31, 2025" sx={{ mt: 2, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        </Paper>

        {/* What Are Cookies */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            What Are Cookies?
          </Typography>
          <Typography paragraph>
            Cookies are small text files that are stored on your device (computer, tablet, or mobile) when you visit our website. 
            They help us provide you with a better experience by remembering your preferences and understanding how you use our site.
          </Typography>
          <Typography paragraph>
            We also use similar technologies such as web beacons, pixels, and local storage to collect information about your 
            interaction with our services and to improve our offerings.
          </Typography>
        </Paper>

        {/* Cookie Settings Banner */}
        <Paper elevation={2} sx={{ p: 3, mb: 4, backgroundColor: '#f5f7fa' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: '#1e3c72' }}>
                Manage Your Cookie Preferences
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You can customize which cookies we use by clicking the button below.
              </Typography>
            </Box>
            <Button
              variant="contained"
              onClick={handleOpenCookieSettings}
              startIcon={<Settings />}
              sx={{
                backgroundColor: '#1e3c72',
                '&:hover': { backgroundColor: '#2a5298' }
              }}
            >
              Cookie Settings
            </Button>
          </Box>
        </Paper>

        {/* Types of Cookies */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            Types of Cookies We Use
          </Typography>
          <Typography paragraph sx={{ mb: 3 }}>
            We use different types of cookies for various purposes. Here's a detailed breakdown:
          </Typography>

          <Grid container spacing={3}>
            {cookieTypes.map((type, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card sx={{ height: '100%', border: `2px solid ${type.color}20` }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Box sx={{ color: type.color, mr: 1 }}>
                        {type.icon}
                      </Box>
                      <Typography variant="h6" fontWeight="bold" sx={{ color: type.color }}>
                        {type.category}
                      </Typography>
                    </Box>
                    <Typography variant="body2" paragraph>
                      {type.purpose}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                      <Chip 
                        icon={<Schedule />} 
                        label={`Retention: ${type.retention}`} 
                        size="small" 
                        variant="outlined"
                      />
                      <Chip 
                        icon={type.canDisable ? <Settings /> : <Security />}
                        label={type.canDisable ? 'Optional' : 'Required'} 
                        size="small" 
                        color={type.canDisable ? 'primary' : 'error'}
                      />
                    </Box>
                    
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
                      Examples:
                    </Typography>
                    {type.examples.map((example, idx) => (
                      <Box key={idx} sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                          {example.name}:
                        </Typography>
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          {example.purpose} ({example.retention})
                        </Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Third-Party Services */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            Third-Party Services
          </Typography>
          <Typography paragraph>
            We work with trusted third-party services that may also set cookies on your device. 
            These services help us provide our lending services and improve your experience.
          </Typography>

          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f7fa' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Service</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Purpose</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Privacy Policy</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {thirdPartyServices.map((service, index) => (
                  <TableRow key={index}>
                    <TableCell>{service.name}</TableCell>
                    <TableCell>{service.purpose}</TableCell>
                    <TableCell>
                      <Link href={service.privacy} target="_blank" rel="noopener">
                        View Policy
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* How to Control Cookies */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Delete sx={{ fontSize: 30, mr: 2, color: '#1e3c72' }} />
            <Typography variant="h4" sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
              How to Control Cookies
            </Typography>
          </Box>
          
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Through Our Website
          </Typography>
          <Typography paragraph>
            You can manage your cookie preferences at any time using our cookie settings tool. 
            Click the "Cookie Settings" button above to customize which types of cookies you allow.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Through Your Browser
          </Typography>
          <Typography paragraph>
            Most web browsers allow you to control cookies through their settings. You can:
          </Typography>
          <Box component="ul" sx={{ pl: 3 }}>
            <li>Block all cookies</li>
            <li>Accept only first-party cookies</li>
            <li>Delete existing cookies</li>
            <li>Set cookies to expire when you close your browser</li>
          </Box>

          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Browser-Specific Instructions
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="subtitle2" fontWeight="bold">Chrome</Typography>
                  <Typography variant="caption">Settings → Privacy → Cookies</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="subtitle2" fontWeight="bold">Firefox</Typography>
                  <Typography variant="caption">Options → Privacy → Cookies</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="subtitle2" fontWeight="bold">Safari</Typography>
                  <Typography variant="caption">Preferences → Privacy</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="subtitle2" fontWeight="bold">Edge</Typography>
                  <Typography variant="caption">Settings → Privacy → Cookies</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>

        {/* Impact of Disabling Cookies */}
        <Paper elevation={2} sx={{ p: 4, mb: 4, backgroundColor: '#fff3e0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Visibility sx={{ fontSize: 30, mr: 2, color: '#f57c00' }} />
            <Typography variant="h5" sx={{ color: '#e65100', fontWeight: 'bold' }}>
              Impact of Disabling Cookies
            </Typography>
          </Box>
          <Typography paragraph>
            While you can disable cookies, doing so may affect your experience on our website:
          </Typography>
          <Box component="ul" sx={{ pl: 3 }}>
            <li><strong>Necessary cookies:</strong> Disabling these will prevent the website from functioning properly</li>
            <li><strong>Functional cookies:</strong> You may lose personalized settings and preferences</li>
            <li><strong>Analytics cookies:</strong> We won't be able to improve our services based on usage data</li>
            <li><strong>Marketing cookies:</strong> You may see less relevant advertisements</li>
          </Box>
        </Paper>

        {/* Cookie Retention */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            Cookie Retention and Deletion
          </Typography>
          <Typography paragraph>
            Different cookies have different lifespans:
          </Typography>
          <Box component="ul" sx={{ pl: 3 }}>
            <li><strong>Session cookies:</strong> Deleted when you close your browser</li>
            <li><strong>Persistent cookies:</strong> Remain on your device for a set period (up to 2 years)</li>
            <li><strong>First-party cookies:</strong> Set directly by AmeriLend</li>
            <li><strong>Third-party cookies:</strong> Set by our partners and service providers</li>
          </Box>
          <Typography paragraph>
            We regularly review and delete unnecessary cookies to minimize data collection and storage.
          </Typography>
        </Paper>

        {/* Updates to This Policy */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            Updates to This Policy
          </Typography>
          <Typography paragraph>
            We may update this Cookie Policy from time to time to reflect changes in our practices or applicable laws. 
            When we make changes, we will update the "Last Updated" date at the top of this page.
          </Typography>
          <Typography paragraph>
            We encourage you to review this policy periodically to stay informed about how we use cookies.
          </Typography>
        </Paper>

        {/* Contact Information */}
        <Paper elevation={2} sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            Questions About Cookies?
          </Typography>
          <Typography paragraph>
            If you have any questions about our use of cookies or this policy, please contact us:
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Privacy Team</Typography>
                  <Typography>Email: privacy@amerilend.net</Typography>
                  <Typography>Phone: 1-800-AMERILEND</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Mailing Address</Typography>
                  <Typography>AmeriLend Inc.</Typography>
                  <Typography>Privacy Department</Typography>
                  <Typography>123 Finance Street</Typography>
                  <Typography>New York, NY 10001</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>

        <Divider sx={{ my: 4 }} />
        
        {/* Footer */}
        <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
          © 2025 AmeriLend Inc. All rights reserved. | Last updated: October 31, 2025
        </Typography>
      </Container>
    </Box>
  );
};

export default CookiePolicyPage;