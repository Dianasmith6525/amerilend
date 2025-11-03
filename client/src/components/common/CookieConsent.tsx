import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Collapse,
  Switch,
  FormControlLabel,
  Link,
  Divider,
  Chip,
} from '@mui/material';
import {
  Close,
  Settings,
  Cookie,
  Security,
  Analytics,
  ExpandLess,
  ExpandMore,
} from '@mui/icons-material';

interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

const CookieConsent: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true, // Always required
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('amerilend_cookie_consent');
    if (!consent) {
      setShowBanner(true);
    } else {
      const savedPreferences = JSON.parse(consent);
      setPreferences(savedPreferences);
      applyCookieSettings(savedPreferences);
    }
  }, []);

  const applyCookieSettings = (prefs: CookiePreferences) => {
    // Apply analytics cookies
    if (prefs.analytics) {
      // Initialize Google Analytics or other analytics
      console.log('Analytics cookies enabled');
      // Example: gtag('config', 'GA_MEASUREMENT_ID');
    } else {
      // Disable analytics
      console.log('Analytics cookies disabled');
    }

    // Apply marketing cookies
    if (prefs.marketing) {
      console.log('Marketing cookies enabled');
      // Initialize marketing tools
    } else {
      console.log('Marketing cookies disabled');
    }

    // Apply functional cookies
    if (prefs.functional) {
      console.log('Functional cookies enabled');
      // Enable enhanced features
    } else {
      console.log('Functional cookies disabled');
    }
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(allAccepted);
    localStorage.setItem('amerilend_cookie_consent', JSON.stringify(allAccepted));
    localStorage.setItem('amerilend_cookie_consent_date', new Date().toISOString());
    applyCookieSettings(allAccepted);
    setShowBanner(false);
  };

  const handleAcceptSelected = () => {
    localStorage.setItem('amerilend_cookie_consent', JSON.stringify(preferences));
    localStorage.setItem('amerilend_cookie_consent_date', new Date().toISOString());
    applyCookieSettings(preferences);
    setShowBanner(false);
  };

  const handleRejectAll = () => {
    const minimal: CookiePreferences = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    setPreferences(minimal);
    localStorage.setItem('amerilend_cookie_consent', JSON.stringify(minimal));
    localStorage.setItem('amerilend_cookie_consent_date', new Date().toISOString());
    applyCookieSettings(minimal);
    setShowBanner(false);
  };

  const handlePreferenceChange = (category: keyof CookiePreferences) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (category === 'necessary') return; // Can't disable necessary cookies
    
    setPreferences(prev => ({
      ...prev,
      [category]: event.target.checked,
    }));
  };

  const cookieCategories = [
    {
      key: 'necessary' as const,
      title: 'Necessary Cookies',
      description: 'These cookies are essential for the website to function properly. They enable core functionality such as security, network management, and accessibility.',
      examples: 'Authentication, security, load balancing',
      required: true,
      icon: <Security sx={{ fontSize: 20 }} />,
    },
    {
      key: 'functional' as const,
      title: 'Functional Cookies',
      description: 'These cookies enable enhanced functionality and personalization, such as remembering your preferences and settings.',
      examples: 'Language preferences, form data, user interface customization',
      required: false,
      icon: <Settings sx={{ fontSize: 20 }} />,
    },
    {
      key: 'analytics' as const,
      title: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.',
      examples: 'Google Analytics, page views, user behavior tracking',
      required: false,
      icon: <Analytics sx={{ fontSize: 20 }} />,
    },
    {
      key: 'marketing' as const,
      title: 'Marketing Cookies',
      description: 'These cookies are used to deliver relevant advertisements and track the effectiveness of our marketing campaigns.',
      examples: 'Ad targeting, conversion tracking, social media integration',
      required: false,
      icon: <Cookie sx={{ fontSize: 20 }} />,
    },
  ];

  if (!showBanner) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        p: 2,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          maxWidth: 600,
          mx: 'auto',
          p: 3,
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
          color: 'white',
          borderRadius: 2,
        }}
      >
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Cookie sx={{ fontSize: 28 }} />
            <Typography variant="h6" fontWeight="bold">
              Cookie Preferences
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={() => setShowBanner(false)}
            sx={{ color: 'white' }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Main Message */}
        <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
          We use cookies to enhance your experience, analyze site usage, and assist in our marketing efforts. 
          By clicking "Accept All", you consent to our use of cookies.
        </Typography>

        {/* Quick Actions */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={handleAcceptAll}
            sx={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' },
            }}
          >
            Accept All
          </Button>
          <Button
            variant="outlined"
            onClick={handleRejectAll}
            sx={{
              borderColor: 'rgba(255,255,255,0.5)',
              color: 'white',
              '&:hover': {
                borderColor: 'white',
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
            }}
          >
            Reject All
          </Button>
          <Button
            variant="text"
            onClick={() => setShowSettings(!showSettings)}
            sx={{ color: 'white' }}
            startIcon={showSettings ? <ExpandLess /> : <ExpandMore />}
          >
            Customize
          </Button>
        </Box>

        {/* Detailed Settings */}
        <Collapse in={showSettings}>
          <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.3)' }} />
          
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold' }}>
            Cookie Categories
          </Typography>

          {cookieCategories.map((category) => (
            <Box key={category.key} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {category.icon}
                  <Typography variant="subtitle2" fontWeight="bold">
                    {category.title}
                  </Typography>
                  {category.required && (
                    <Chip
                      label="Required"
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        fontSize: '0.75rem',
                      }}
                    />
                  )}
                </Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences[category.key]}
                      onChange={handlePreferenceChange(category.key)}
                      disabled={category.required}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: 'white',
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: 'rgba(255,255,255,0.5)',
                        },
                      }}
                    />
                  }
                  label=""
                />
              </Box>
              <Typography variant="caption" sx={{ display: 'block', opacity: 0.8, mb: 0.5 }}>
                {category.description}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.6, fontStyle: 'italic' }}>
                Examples: {category.examples}
              </Typography>
            </Box>
          ))}

          <Box sx={{ mt: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              onClick={handleAcceptSelected}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' },
              }}
            >
              Save Preferences
            </Button>
            <Button
              variant="text"
              onClick={() => setShowSettings(false)}
              sx={{ color: 'white' }}
            >
              Cancel
            </Button>
          </Box>
        </Collapse>

        {/* Footer Links */}
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            Learn more in our{' '}
            <Link href="/legal/privacy-policy" sx={{ color: 'white', textDecoration: 'underline' }}>
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link href="/legal/cookie-policy" sx={{ color: 'white', textDecoration: 'underline' }}>
              Cookie Policy
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default CookieConsent;