import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  alpha,
  styled,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  TrendingUp,
  ArrowForward,
} from '@mui/icons-material';

const GradientButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
  borderRadius: 16,
  padding: '16px 32px',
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

const GlassCard = styled(Paper)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.98)',
  backdropFilter: 'blur(30px)',
  WebkitBackdropFilter: 'blur(30px)',
  borderRadius: 24,
  padding: theme.spacing(4),
  boxShadow: '0 16px 48px rgba(0, 0, 0, 0.12)',
  border: '1px solid rgba(255, 255, 255, 0.5)',
}));

interface PreQualificationCheckerProps {
  onComplete?: (result: any) => void;
}

const PreQualificationChecker: React.FC<PreQualificationCheckerProps> = ({ onComplete }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    annualIncome: '',
    monthlyDebts: '',
    employmentStatus: 'salaried',
    employmentLengthMonths: '',
    loanAmount: '',
    loanPurpose: 'personal',
  });

  const steps = ['Loan Details', 'Income & Employment', 'Results'];

  const employmentOptions = [
    { value: 'salaried', label: 'Salaried Employee' },
    { value: 'selfEmployed', label: 'Self-Employed' },
    { value: 'contractor', label: 'Contractor/Freelancer' },
    { value: 'unemployed', label: 'Unemployed' },
  ];

  const loanPurposes = [
    { value: 'personal', label: 'Personal Loan' },
    { value: 'auto', label: 'Auto Loan' },
    { value: 'home', label: 'Home Loan' },
    { value: 'business', label: 'Business Loan' },
    { value: 'debt_consolidation', label: 'Debt Consolidation' },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (activeStep === 1) {
      handleSubmit();
    } else {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/ai/pre-qualify-public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          annualIncome: parseFloat(formData.annualIncome),
          monthlyDebts: parseFloat(formData.monthlyDebts) || 0,
          employmentStatus: formData.employmentStatus,
          employmentLengthMonths: parseInt(formData.employmentLengthMonths) || 0,
          loanAmount: parseFloat(formData.loanAmount),
          loanPurpose: formData.loanPurpose,
        }),
      });

      const data = await response.json();
      setResult(data);
      setActiveStep(2);
      if (onComplete) onComplete(data);
    } catch (error) {
      console.error('Pre-qualification error:', error);
      setResult({
        success: false,
        message: 'Unable to process request. Please try again.',
      });
      setActiveStep(2);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                How much would you like to borrow?
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Loan Amount"
                name="loanAmount"
                value={formData.loanAmount}
                onChange={handleChange}
                type="number"
                placeholder="10000"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Loan Purpose"
                name="loanPurpose"
                value={formData.loanPurpose}
                onChange={handleChange}
              >
                {loanPurposes.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Tell us about your finances
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Annual Income"
                name="annualIncome"
                value={formData.annualIncome}
                onChange={handleChange}
                type="number"
                placeholder="50000"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Monthly Debts (Optional)"
                name="monthlyDebts"
                value={formData.monthlyDebts}
                onChange={handleChange}
                type="number"
                placeholder="1000"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Employment Status"
                name="employmentStatus"
                value={formData.employmentStatus}
                onChange={handleChange}
              >
                {employmentOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Employment Length (Months)"
                name="employmentLengthMonths"
                value={formData.employmentLengthMonths}
                onChange={handleChange}
                type="number"
                placeholder="24"
              />
            </Grid>
          </Grid>
        );

      case 2:
        if (!result) return null;

        const qualified = result.preQualification?.qualified;
        
        return (
          <Box sx={{ textAlign: 'center' }}>
            {qualified ? (
              <CheckCircle sx={{ fontSize: 80, color: '#00B88F', mb: 2 }} />
            ) : (
              <Error sx={{ fontSize: 80, color: '#FFA500', mb: 2 }} />
            )}
            
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
              {qualified ? '🎉 Great News!' : '💡 Not Quite Yet'}
            </Typography>
            
            <Typography variant="body1" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
              {result.message}
            </Typography>

            {result.preQualification && (
              <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={6} md={3}>
                  <Paper sx={{ p: 2, background: alpha('#00B88F', 0.1) }}>
                    <Typography variant="caption" color="text.secondary">
                      Overall Score
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#00B88F' }}>
                      {result.preQualification.scores?.overall}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Paper sx={{ p: 2, background: alpha('#6B4DE7', 0.1) }}>
                    <Typography variant="caption" color="text.secondary">
                      Risk Level
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#6B4DE7' }}>
                      {result.preQualification.riskLevel}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Paper sx={{ p: 2, background: alpha('#FF9500', 0.1) }}>
                    <Typography variant="caption" color="text.secondary">
                      Confidence
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#FF9500' }}>
                      {result.preQualification.confidence}%
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Paper sx={{ p: 2, background: alpha('#1B1F3A', 0.1) }}>
                    <Typography variant="caption" color="text.secondary">
                      Estimated APR
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#1B1F3A' }}>
                      {result.preQualification.estimatedTerms?.interestRate}%
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            )}

            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Next Steps:
              </Typography>
              {result.nextSteps?.map((step: string, index: number) => (
                <Alert 
                  key={index} 
                  severity={qualified ? "success" : "info"}
                  sx={{ mb: 1, textAlign: 'left' }}
                >
                  {step}
                </Alert>
              ))}
            </Box>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 4 }}>
              {qualified ? (
                <>
                  <GradientButton
                    endIcon={<ArrowForward />}
                    onClick={() => window.location.href = '/register'}
                  >
                    Sign Up Now
                  </GradientButton>
                  <Button
                    variant="outlined"
                    onClick={() => window.location.href = '/chatbot'}
                  >
                    Talk to AI Assistant
                  </Button>
                </>
              ) : (
                <>
                  <GradientButton
                    onClick={() => window.location.href = '/chatbot'}
                  >
                    Get Personalized Advice
                  </GradientButton>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setActiveStep(0);
                      setResult(null);
                    }}
                  >
                    Try Again
                  </Button>
                </>
              )}
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <GlassCard>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <TrendingUp sx={{ fontSize: 60, color: '#00B88F', mb: 2 }} />
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>
            Check Your Eligibility
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Get instant AI-powered pre-qualification in 60 seconds
          </Typography>
        </Box>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {loading ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <CircularProgress size={60} />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Analyzing your information...
            </Typography>
          </Box>
        ) : (
          <>
            {renderStepContent(activeStep)}

            {activeStep < 2 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  variant="outlined"
                >
                  Back
                </Button>
                <GradientButton
                  onClick={handleNext}
                  disabled={
                    (activeStep === 0 && (!formData.loanAmount)) ||
                    (activeStep === 1 && (!formData.annualIncome))
                  }
                >
                  {activeStep === 1 ? 'Check Eligibility' : 'Next'}
                </GradientButton>
              </Box>
            )}
          </>
        )}
      </GlassCard>
    </Container>
  );
};

export default PreQualificationChecker;
