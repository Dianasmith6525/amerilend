import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Grid,
  Alert,
  Chip,
  LinearProgress,
  SelectChangeEvent,
} from '@mui/material';
import {
  CheckCircle,
  TrendingUp,
  Speed,
  Security,
} from '@mui/icons-material';

interface PreQualificationData {
  annualIncome: string;
  creditRange: string;
  employmentLength: string;
  loanPurpose: string;
  requestedAmount: string;
}

interface QualificationResult {
  qualified: boolean;
  estimatedRate: string;
  maxAmount: string;
  monthlyPayment: string;
  likelihood: number;
  nextSteps: string[];
}

const PreQualificationTool: React.FC = () => {
  const [formData, setFormData] = useState<PreQualificationData>({
    annualIncome: '',
    creditRange: '',
    employmentLength: '',
    loanPurpose: '',
    requestedAmount: '',
  });
  const [result, setResult] = useState<QualificationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof PreQualificationData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleSelectChange = (field: keyof PreQualificationData) => (
    event: SelectChangeEvent<string>
  ) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const calculateQualification = (): QualificationResult => {
    const income = parseInt(formData.annualIncome) || 0;
    const requestedAmount = parseInt(formData.requestedAmount) || 0;
    
    // Oportun-style inclusive scoring algorithm
    let baseScore = 500;
    
    // Income scoring (more inclusive than traditional)
    if (income >= 20000) baseScore += 100;
    if (income >= 35000) baseScore += 50;
    if (income >= 50000) baseScore += 50;
    
    // Credit range scoring (alternative approach)
    const creditScores = {
      'no-credit': 0, // Still qualify with other factors
      'poor': 50,
      'fair': 100,
      'good': 150,
      'excellent': 200,
    };
    baseScore += creditScores[formData.creditRange as keyof typeof creditScores] || 0;
    
    // Employment stability
    const employmentScores = {
      'less-than-1': 25,
      '1-2': 50,
      '2-5': 75,
      'more-than-5': 100,
    };
    baseScore += employmentScores[formData.employmentLength as keyof typeof employmentScores] || 0;
    
    // Debt-to-income ratio consideration
    const monthlyIncome = income / 12;
    const estimatedMonthlyPayment = requestedAmount * 0.08; // ~8% of loan amount monthly
    const dtiRatio = estimatedMonthlyPayment / monthlyIncome;
    
    if (dtiRatio < 0.3) baseScore += 50;
    else if (dtiRatio > 0.5) baseScore -= 100;
    
    const qualified = baseScore >= 600 || (baseScore >= 500 && income >= 25000);
    
    // Calculate rates based on score (Oportun-style inclusive rates)
    let rate = '15.99%';
    if (baseScore >= 750) rate = '8.99%';
    else if (baseScore >= 700) rate = '11.99%';
    else if (baseScore >= 650) rate = '13.99%';
    else if (baseScore >= 600) rate = '15.99%';
    else rate = '18.99%';
    
    // Calculate maximum loan amount
    const maxLoanAmount = Math.min(
      Math.floor(income * 0.4), // 40% of annual income
      qualified ? 50000 : 10000
    );
    
    const likelihood = Math.min(Math.floor((baseScore / 800) * 100), 95);
    
    return {
      qualified,
      estimatedRate: rate,
      maxAmount: `$${maxLoanAmount.toLocaleString()}`,
      monthlyPayment: `$${Math.floor(estimatedMonthlyPayment).toLocaleString()}`,
      likelihood,
      nextSteps: qualified
        ? [
            'Complete full application',
            'Upload income verification',
            'Review and sign loan terms',
            'Get funds in 1-2 business days'
          ]
        : [
            'Consider our credit building program',
            'Explore secured loan options',
            'Add a co-signer to improve approval odds',
            'Check back in 3-6 months after building credit'
          ]
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const qualification = calculateQualification();
      setResult(qualification);
      setLoading(false);
    }, 2000);
  };

  const isFormValid = () => {
    return (
      formData.annualIncome &&
      formData.creditRange &&
      formData.employmentLength &&
      formData.loanPurpose &&
      formData.requestedAmount
    );
  };

  if (result) {
    return (
      <Card sx={{ maxWidth: 600, mx: 'auto', my: 4 }}>
        <CardContent>
          <Box textAlign="center" mb={3}>
            <Typography variant="h4" gutterBottom>
              Your Pre-Qualification Results
            </Typography>
            <Chip
              icon={result.qualified ? <CheckCircle /> : undefined}
              label={result.qualified ? 'Pre-Qualified!' : 'Alternative Options Available'}
              color={result.qualified ? 'success' : 'warning'}
              sx={{ fontSize: '1.1rem', py: 3 }}
            />
          </Box>

          {result.qualified && (
            <Alert severity="success" sx={{ mb: 3 }}>
              <Typography variant="h6">
                🎉 Great news! You're pre-qualified for a loan up to {result.maxAmount}
              </Typography>
            </Alert>
          )}

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={6}>
              <Box textAlign="center">
                <Typography variant="h6" color="primary">
                  Estimated Rate
                </Typography>
                <Typography variant="h4">
                  {result.estimatedRate}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Box textAlign="center">
                <Typography variant="h6" color="primary">
                  Max Loan Amount
                </Typography>
                <Typography variant="h4">
                  {result.maxAmount}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" gutterBottom>
              Approval Likelihood: {result.likelihood}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={result.likelihood}
              sx={{ height: 10, borderRadius: 5 }}
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Next Steps:
            </Typography>
            {result.nextSteps.map((step, index) => (
              <Typography key={index} variant="body1" component="li" sx={{ ml: 2 }}>
                {step}
              </Typography>
            ))}
          </Box>

          <Box textAlign="center">
            <Button
              variant="contained"
              size="large"
              onClick={() => window.location.href = '/loans/apply'}
              sx={{ mr: 2 }}
            >
              {result.qualified ? 'Start Full Application' : 'Explore Options'}
            </Button>
            <Button
              variant="outlined"
              onClick={() => setResult(null)}
            >
              Check Another Amount
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', my: 4 }}>
      <CardContent>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            Check Your Rate in 60 Seconds
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            See if you pre-qualify without affecting your credit score
          </Typography>
          
          <Grid container spacing={2} justifyContent="center" sx={{ mt: 2 }}>
            <Grid item>
              <Chip icon={<Speed />} label="Quick Decision" />
            </Grid>
            <Grid item>
              <Chip icon={<Security />} label="No Credit Impact" />
            </Grid>
            <Grid item>
              <Chip icon={<TrendingUp />} label="Competitive Rates" />
            </Grid>
          </Grid>
        </Box>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Annual Income"
                type="number"
                value={formData.annualIncome}
                onChange={handleInputChange('annualIncome')}
                placeholder="e.g. 45000"
                InputProps={{
                  startAdornment: '$',
                }}
                required
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Requested Loan Amount"
                type="number"
                value={formData.requestedAmount}
                onChange={handleInputChange('requestedAmount')}
                placeholder="e.g. 15000"
                InputProps={{
                  startAdornment: '$',
                }}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Credit Score Range</InputLabel>
                <Select
                  value={formData.creditRange}
                  onChange={handleSelectChange('creditRange')}
                  label="Credit Score Range"
                >
                  <MenuItem value="no-credit">No Credit History</MenuItem>
                  <MenuItem value="poor">Poor (300-579)</MenuItem>
                  <MenuItem value="fair">Fair (580-669)</MenuItem>
                  <MenuItem value="good">Good (670-739)</MenuItem>
                  <MenuItem value="excellent">Excellent (740+)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Employment Length</InputLabel>
                <Select
                  value={formData.employmentLength}
                  onChange={handleSelectChange('employmentLength')}
                  label="Employment Length"
                >
                  <MenuItem value="less-than-1">Less than 1 year</MenuItem>
                  <MenuItem value="1-2">1-2 years</MenuItem>
                  <MenuItem value="2-5">2-5 years</MenuItem>
                  <MenuItem value="more-than-5">More than 5 years</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Loan Purpose</InputLabel>
                <Select
                  value={formData.loanPurpose}
                  onChange={handleSelectChange('loanPurpose')}
                  label="Loan Purpose"
                >
                  <MenuItem value="debt-consolidation">Debt Consolidation</MenuItem>
                  <MenuItem value="home-improvement">Home Improvement</MenuItem>
                  <MenuItem value="major-purchase">Major Purchase</MenuItem>
                  <MenuItem value="medical">Medical Expenses</MenuItem>
                  <MenuItem value="business">Business Investment</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={!isFormValid() || loading}
                sx={{ py: 2 }}
              >
                {loading ? 'Checking Your Rate...' : 'Check My Rate'}
              </Button>
              
              {loading && (
                <LinearProgress sx={{ mt: 2 }} />
              )}
            </Grid>
          </Grid>
        </form>

        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 2 }}>
          * This is a pre-qualification estimate. Final rates and terms may vary.
          <br />
          Checking your rate will not affect your credit score.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default PreQualificationTool;