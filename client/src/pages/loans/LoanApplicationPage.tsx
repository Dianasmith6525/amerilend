import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  Box,
  Stepper,
  Step,
  StepLabel,
  Alert,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const steps = ['Loan Details', 'Personal Information', 'Employment & Income', 'Review & Submit'];

const LoanApplicationPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Loan Details (Step 1)
  const [loanType, setLoanType] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanPurpose, setLoanPurpose] = useState('');
  const [loanTerm, setLoanTerm] = useState('');

  // Personal Information (Step 2)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [ssn, setSsn] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');

  // Address Information
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [residencyYears, setResidencyYears] = useState('');
  const [housingStatus, setHousingStatus] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');

  // Employment & Income (Step 3)
  const [employmentStatus, setEmploymentStatus] = useState('');
  const [employerName, setEmployerName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [employmentYears, setEmploymentYears] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [additionalIncome, setAdditionalIncome] = useState('');
  const [incomeSource, setIncomeSource] = useState('');

  // Financial Information
  const [monthlyDebts, setMonthlyDebts] = useState('');
  const [creditScore, setCreditScore] = useState('');
  const [bankruptcyHistory, setBankruptcyHistory] = useState('');
  const [collateral, setCollateral] = useState('');

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
      setError('');
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const applicationData = {
        // Loan Details
        loanType,
        loanAmount: parseFloat(loanAmount),
        loanPurpose,
        loanTerm: parseInt(loanTerm),

        // Personal Information
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        ssn,
        maritalStatus,

        // Address
        address: {
          street: streetAddress,
          city,
          state,
          zipCode,
        },
        residencyYears: parseInt(residencyYears),
        housingStatus,
        monthlyRent: monthlyRent ? parseFloat(monthlyRent) : 0,

        // Employment & Income
        employmentStatus,
        employerName,
        jobTitle,
        employmentYears: parseFloat(employmentYears),
        annualIncome: parseFloat(annualIncome),
        additionalIncome: additionalIncome ? parseFloat(additionalIncome) : 0,
        incomeSource,

        // Financial
        monthlyDebts: parseFloat(monthlyDebts),
        creditScore: creditScore ? parseInt(creditScore) : null,
        bankruptcyHistory,
        collateral,
      };

      await axios.post('/api/loans/applications', applicationData);
      setSuccess('Application submitted successfully! We will review your application and contact you soon.');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit application. Please try again.');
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
                What type of loan are you applying for?
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Loan Type</InputLabel>
                <Select
                  value={loanType}
                  label="Loan Type"
                  onChange={(e: SelectChangeEvent) => setLoanType(e.target.value)}
                >
                  <MenuItem value="personal">Personal Loan</MenuItem>
                  <MenuItem value="auto">Auto Loan</MenuItem>
                  <MenuItem value="home">Home Loan / Mortgage</MenuItem>
                  <MenuItem value="business">Business Loan</MenuItem>
                  <MenuItem value="student">Student Loan</MenuItem>
                  <MenuItem value="debt_consolidation">Debt Consolidation</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Loan Amount"
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                inputProps={{ min: 1000, max: 1000000, step: 1000 }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Purpose of Loan"
                multiline
                rows={3}
                value={loanPurpose}
                onChange={(e) => setLoanPurpose(e.target.value)}
                placeholder="Please describe what you will use this loan for..."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Loan Term</InputLabel>
                <Select
                  value={loanTerm}
                  label="Loan Term"
                  onChange={(e: SelectChangeEvent) => setLoanTerm(e.target.value)}
                >
                  <MenuItem value="12">12 months (1 year)</MenuItem>
                  <MenuItem value="24">24 months (2 years)</MenuItem>
                  <MenuItem value="36">36 months (3 years)</MenuItem>
                  <MenuItem value="48">48 months (4 years)</MenuItem>
                  <MenuItem value="60">60 months (5 years)</MenuItem>
                  <MenuItem value="120">120 months (10 years)</MenuItem>
                  <MenuItem value="180">180 months (15 years)</MenuItem>
                  <MenuItem value="240">240 months (20 years)</MenuItem>
                  <MenuItem value="360">360 months (30 years)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Collateral (if any)"
                value={collateral}
                onChange={(e) => setCollateral(e.target.value)}
                placeholder="e.g., Vehicle, Property, etc."
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="email"
                label="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Date of Birth"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Social Security Number"
                value={ssn}
                onChange={(e) => setSsn(e.target.value)}
                placeholder="XXX-XX-XXXX"
                inputProps={{ maxLength: 11 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Marital Status</InputLabel>
                <Select
                  value={maritalStatus}
                  label="Marital Status"
                  onChange={(e: SelectChangeEvent) => setMaritalStatus(e.target.value)}
                >
                  <MenuItem value="single">Single</MenuItem>
                  <MenuItem value="married">Married</MenuItem>
                  <MenuItem value="divorced">Divorced</MenuItem>
                  <MenuItem value="widowed">Widowed</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Current Address
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Street Address"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>State</InputLabel>
                <Select
                  value={state}
                  label="State"
                  onChange={(e: SelectChangeEvent) => setState(e.target.value)}
                >
                  <MenuItem value="AL">Alabama</MenuItem>
                  <MenuItem value="AK">Alaska</MenuItem>
                  <MenuItem value="AZ">Arizona</MenuItem>
                  <MenuItem value="AR">Arkansas</MenuItem>
                  <MenuItem value="CA">California</MenuItem>
                  <MenuItem value="CO">Colorado</MenuItem>
                  <MenuItem value="CT">Connecticut</MenuItem>
                  <MenuItem value="DE">Delaware</MenuItem>
                  <MenuItem value="FL">Florida</MenuItem>
                  <MenuItem value="GA">Georgia</MenuItem>
                  <MenuItem value="HI">Hawaii</MenuItem>
                  <MenuItem value="ID">Idaho</MenuItem>
                  <MenuItem value="IL">Illinois</MenuItem>
                  <MenuItem value="IN">Indiana</MenuItem>
                  <MenuItem value="IA">Iowa</MenuItem>
                  <MenuItem value="KS">Kansas</MenuItem>
                  <MenuItem value="KY">Kentucky</MenuItem>
                  <MenuItem value="LA">Louisiana</MenuItem>
                  <MenuItem value="ME">Maine</MenuItem>
                  <MenuItem value="MD">Maryland</MenuItem>
                  <MenuItem value="MA">Massachusetts</MenuItem>
                  <MenuItem value="MI">Michigan</MenuItem>
                  <MenuItem value="MN">Minnesota</MenuItem>
                  <MenuItem value="MS">Mississippi</MenuItem>
                  <MenuItem value="MO">Missouri</MenuItem>
                  <MenuItem value="MT">Montana</MenuItem>
                  <MenuItem value="NE">Nebraska</MenuItem>
                  <MenuItem value="NV">Nevada</MenuItem>
                  <MenuItem value="NH">New Hampshire</MenuItem>
                  <MenuItem value="NJ">New Jersey</MenuItem>
                  <MenuItem value="NM">New Mexico</MenuItem>
                  <MenuItem value="NY">New York</MenuItem>
                  <MenuItem value="NC">North Carolina</MenuItem>
                  <MenuItem value="ND">North Dakota</MenuItem>
                  <MenuItem value="OH">Ohio</MenuItem>
                  <MenuItem value="OK">Oklahoma</MenuItem>
                  <MenuItem value="OR">Oregon</MenuItem>
                  <MenuItem value="PA">Pennsylvania</MenuItem>
                  <MenuItem value="RI">Rhode Island</MenuItem>
                  <MenuItem value="SC">South Carolina</MenuItem>
                  <MenuItem value="SD">South Dakota</MenuItem>
                  <MenuItem value="TN">Tennessee</MenuItem>
                  <MenuItem value="TX">Texas</MenuItem>
                  <MenuItem value="UT">Utah</MenuItem>
                  <MenuItem value="VT">Vermont</MenuItem>
                  <MenuItem value="VA">Virginia</MenuItem>
                  <MenuItem value="WA">Washington</MenuItem>
                  <MenuItem value="WV">West Virginia</MenuItem>
                  <MenuItem value="WI">Wisconsin</MenuItem>
                  <MenuItem value="WY">Wyoming</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="ZIP Code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                inputProps={{ maxLength: 10 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Housing Status</InputLabel>
                <Select
                  value={housingStatus}
                  label="Housing Status"
                  onChange={(e: SelectChangeEvent) => setHousingStatus(e.target.value)}
                >
                  <MenuItem value="own">Own</MenuItem>
                  <MenuItem value="rent">Rent</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Years at Current Address"
                value={residencyYears}
                onChange={(e) => setResidencyYears(e.target.value)}
                inputProps={{ min: 0, max: 100, step: 0.5 }}
              />
            </Grid>
            {housingStatus === 'rent' && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Monthly Rent/Mortgage Payment"
                  type="number"
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(e.target.value)}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                />
              </Grid>
            )}
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Employment & Income Information
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Employment Status</InputLabel>
                <Select
                  value={employmentStatus}
                  label="Employment Status"
                  onChange={(e: SelectChangeEvent) => setEmploymentStatus(e.target.value)}
                >
                  <MenuItem value="employed">Employed</MenuItem>
                  <MenuItem value="self-employed">Self-Employed</MenuItem>
                  <MenuItem value="unemployed">Unemployed</MenuItem>
                  <MenuItem value="retired">Retired</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {(employmentStatus === 'employed' || employmentStatus === 'self-employed') && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="Employer Name"
                    value={employerName}
                    onChange={(e) => setEmployerName(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="Job Title"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    type="number"
                    label="Years of Employment"
                    value={employmentYears}
                    onChange={(e) => setEmploymentYears(e.target.value)}
                    inputProps={{ min: 0, max: 100, step: 0.5 }}
                  />
                </Grid>
              </>
            )}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Annual Income"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                inputProps={{ min: 0, step: 1000 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Additional Income (Optional)"
                value={additionalIncome}
                onChange={(e) => setAdditionalIncome(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                inputProps={{ min: 0, step: 1000 }}
              />
            </Grid>
            {additionalIncome && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Source of Additional Income"
                  value={incomeSource}
                  onChange={(e) => setIncomeSource(e.target.value)}
                  placeholder="e.g., Rental income, investments, etc."
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Financial Information
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Total Monthly Debt Payments"
                value={monthlyDebts}
                onChange={(e) => setMonthlyDebts(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                inputProps={{ min: 0, step: 100 }}
                helperText="Include credit cards, car loans, student loans, etc."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Credit Score (if known)"
                value={creditScore}
                onChange={(e) => setCreditScore(e.target.value)}
                inputProps={{ min: 300, max: 850 }}
                helperText="We'll verify this, but it helps us process faster"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Bankruptcy History</InputLabel>
                <Select
                  value={bankruptcyHistory}
                  label="Bankruptcy History"
                  onChange={(e: SelectChangeEvent) => setBankruptcyHistory(e.target.value)}
                >
                  <MenuItem value="none">No Bankruptcy History</MenuItem>
                  <MenuItem value="discharged_7plus">Discharged 7+ years ago</MenuItem>
                  <MenuItem value="discharged_recent">Discharged within 7 years</MenuItem>
                  <MenuItem value="active">Currently in Bankruptcy</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Review Your Application
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Please review all information carefully before submitting.
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Loan Details
                </Typography>
                <Typography variant="body2">Type: <strong>{loanType}</strong></Typography>
                <Typography variant="body2">Amount: <strong>${parseFloat(loanAmount || '0').toLocaleString()}</strong></Typography>
                <Typography variant="body2">Term: <strong>{loanTerm} months</strong></Typography>
                <Typography variant="body2">Purpose: <strong>{loanPurpose}</strong></Typography>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Personal Information
                </Typography>
                <Typography variant="body2">Name: <strong>{firstName} {lastName}</strong></Typography>
                <Typography variant="body2">Email: <strong>{email}</strong></Typography>
                <Typography variant="body2">Phone: <strong>{phone}</strong></Typography>
                <Typography variant="body2">Date of Birth: <strong>{dateOfBirth}</strong></Typography>
                <Typography variant="body2">Address: <strong>{streetAddress}, {city}, {state} {zipCode}</strong></Typography>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Employment & Financial
                </Typography>
                <Typography variant="body2">Employment: <strong>{employmentStatus}</strong></Typography>
                {employerName && <Typography variant="body2">Employer: <strong>{employerName}</strong></Typography>}
                <Typography variant="body2">Annual Income: <strong>${parseFloat(annualIncome || '0').toLocaleString()}</strong></Typography>
                <Typography variant="body2">Monthly Debts: <strong>${parseFloat(monthlyDebts || '0').toLocaleString()}</strong></Typography>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Alert severity="info">
                By submitting this application, you authorize AmeriLend to verify your credit, employment, and income information. 
                You also agree to our Terms of Service and Privacy Policy.
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return 'Unknown step';
    }
  };

  const isStepValid = () => {
    switch (activeStep) {
      case 0:
        return loanType && loanAmount && loanPurpose && loanTerm;
      case 1:
        return firstName && lastName && email && phone && dateOfBirth && ssn && 
               maritalStatus && streetAddress && city && state && zipCode && 
               housingStatus && residencyYears;
      case 2:
        return employmentStatus && annualIncome && monthlyDebts && bankruptcyHistory;
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
          Loan Application
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Complete all steps to apply for your loan
        </Typography>

        <Stepper activeStep={activeStep} sx={{ pt: 3, pb: 5 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          {renderStepContent(activeStep)}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              sx={{ color: '#1a365d' }}
            >
              Back
            </Button>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading || !isStepValid()}
                  sx={{
                    bgcolor: '#1a365d',
                    '&:hover': { bgcolor: '#2d4a7c' },
                  }}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  sx={{
                    bgcolor: '#1a365d',
                    '&:hover': { bgcolor: '#2d4a7c' },
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default LoanApplicationPage;