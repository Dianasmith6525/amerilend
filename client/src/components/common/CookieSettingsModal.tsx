import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Switch,
  FormControlLabel,
  Button,
  Box,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  IconButton,
} from '@mui/material';
import {
  Close,
  ExpandMore,
  Cookie,
  Security,
  Settings,
  Analytics,
  Campaign,
} from '@mui/icons-material';
import { cookieManager, CookiePreferences } from '../../services/cookieManager';

interface CookieSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSave?: (preferences: CookiePreferences) => void;
}

const CookieSettingsModal: React.FC<CookieSettingsModalProps> = ({
  open,
  onClose,
  onSave
}) => {
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });

  const [expanded, setExpanded] = useState<string | false>('necessary');

  useEffect(() => {
    if (open) {
      // Load current preferences
      const consent = cookieManager.getConsentData();
      if (consent) {
        setPreferences(consent.preferences);
      }
    }
  }, [open]);

  const handlePreferenceChange = (category: keyof CookiePreferences) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (category === 'necessary') return; // Can't disable necessary cookies
    
    setPreferences(prev => ({
      ...prev,
      [category]: event.target.checked,
    }));
  };

  const handleAccordionChange = (panel: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleSave = () => {
    cookieManager.saveConsent(preferences);
    onSave?.(preferences);
    onClose();
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(allAccepted);
    cookieManager.saveConsent(allAccepted);
    onSave?.(allAccepted);
    onClose();
  };

  const handleRejectAll = () => {
    const minimal: CookiePreferences = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    setPreferences(minimal);
    cookieManager.saveConsent(minimal);
    onSave?.(minimal);
    onClose();
  };

  const cookieCategories = [
    {
      key: 'necessary' as const,
      title: 'Necessary Cookies',
      description: 'Essential for website functionality and security. These cannot be disabled.',
      icon: <Security sx={{ color: '#d32f2f' }} />,
      examples: [
        'Authentication and login sessions',
        'Security and fraud prevention',
        'Load balancing and performance',
        'Form submission and CSRF protection'
      ],
      required: true,
      color: '#d32f2f'
    },
    {
      key: 'functional' as const,
      title: 'Functional Cookies',
      description: 'Enhance your experience by remembering preferences and providing personalized features.',
      icon: <Settings sx={{ color: '#1976d2' }} />,
      examples: [
        'Language and region preferences',
        'User interface customization',
        'Form auto-completion and progress',
        'Accessibility settings'
      ],
      required: false,
      color: '#1976d2'
    },
    {
      key: 'analytics' as const,
      title: 'Analytics Cookies',
      description: 'Help us understand how visitors use our website to improve performance and user experience.',
      icon: <Analytics sx={{ color: '#388e3c' }} />,
      examples: [
        'Google Analytics tracking',
        'Page view and user behavior analysis',
        'Performance monitoring',
        'A/B testing and optimization'
      ],
      required: false,
      color: '#388e3c'
    },
    {
      key: 'marketing' as const,
      title: 'Marketing Cookies',
      description: 'Used to deliver relevant advertisements and measure the effectiveness of marketing campaigns.',
      icon: <Campaign sx={{ color: '#f57c00' }} />,
      examples: [
        'Personalized advertising',
        'Social media integration',
        'Conversion tracking',
        'Remarketing and retargeting'
      ],
      required: false,
      color: '#f57c00'
    }
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2, maxHeight: '90vh' }
      }}
    >
      <DialogTitle sx={{ 
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Cookie />
          <Typography variant="h6" component="div">
            Cookie Preferences
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{ color: 'white' }}
          size="small"
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary" paragraph>
            We use cookies to provide you with the best possible experience. You can choose which 
            categories of cookies to allow. Note that disabling some cookies may impact website functionality.
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              onClick={handleAcceptAll}
              sx={{
                backgroundColor: '#1e3c72',
                '&:hover': { backgroundColor: '#2a5298' }
              }}
            >
              Accept All
            </Button>
            <Button
              variant="outlined"
              onClick={handleRejectAll}
              sx={{
                borderColor: '#1e3c72',
                color: '#1e3c72',
                '&:hover': {
                  borderColor: '#2a5298',
                  backgroundColor: 'rgba(30, 60, 114, 0.04)'
                }
              }}
            >
              Reject All
            </Button>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {cookieCategories.map((category) => (
            <Accordion
              key={category.key}
              expanded={expanded === category.key}
              onChange={handleAccordionChange(category.key)}
              sx={{ 
                mb: 2, 
                '&:before': { display: 'none' },
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                borderRadius: '8px !important',
                overflow: 'hidden'
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMore />}
                sx={{
                  backgroundColor: `${category.color}10`,
                  '& .MuiAccordionSummary-content': {
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {category.icon}
                    <Typography variant="subtitle1" fontWeight="bold">
                      {category.title}
                    </Typography>
                    {category.required && (
                      <Chip
                        label="Required"
                        size="small"
                        sx={{
                          backgroundColor: category.color,
                          color: 'white',
                          fontSize: '0.75rem'
                        }}
                      />
                    )}
                  </Box>
                  <Box sx={{ ml: 'auto', mr: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={preferences[category.key]}
                          onChange={handlePreferenceChange(category.key)}
                          disabled={category.required}
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': {
                              color: category.color,
                            },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                              backgroundColor: `${category.color}80`,
                            },
                          }}
                        />
                      }
                      label=""
                      onClick={(e) => e.stopPropagation()}
                    />
                  </Box>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                <Typography variant="body2" paragraph>
                  {category.description}
                </Typography>
                <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', color: category.color }}>
                  Examples of use:
                </Typography>
                <Box component="ul" sx={{ pl: 2, m: 0 }}>
                  {category.examples.map((example, index) => (
                    <li key={index}>
                      <Typography variant="caption" color="text.secondary">
                        {example}
                      </Typography>
                    </li>
                  ))}
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}

          <Box sx={{ mt: 3, p: 2, backgroundColor: '#f5f7fa', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              <strong>Note:</strong> Your preferences will be stored for one year. You can change them at any time 
              by accessing the cookie settings from our footer or privacy policy page.
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          sx={{
            backgroundColor: '#1e3c72',
            '&:hover': { backgroundColor: '#2a5298' }
          }}
        >
          Save Preferences
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CookieSettingsModal;