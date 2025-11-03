import React, { useEffect, useState, useCallback } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Divider,
  Card,
  CardContent,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowBack,
  CheckCircle,
  Pending,
  Description,
  AccountBalance,
  Person,
  Work,
  Home,
} from '@mui/icons-material';

interface LoanApplication {
  id: string;
  loanType: string;
  requestedAmount: number;
  loanPurpose: string;
  termMonths: number;
  status: string;
  collateralDescription?: string;
  applicationData?: string;
  createdAt: string;
  updatedAt: string;
}

const LoanDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<LoanApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplication = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/loans/applications/${id}`);
      setApplication(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load loan application');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      case 'under_review':
        return 'info';
      default:
        return 'default';
    }
  };

  const getLoanTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      personal: 'Personal Loan',
      auto: 'Auto Loan',
      home: 'Home Loan',
      business: 'Business Loan',
      student: 'Student Loan',
      debt_consolidation: 'Debt Consolidation',
    };
    return labels[type] || type;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const parseApplicationData = () => {
    if (!application?.applicationData) return null;
    try {
      return JSON.parse(application.applicationData);
    } catch {
      return null;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading application details...
        </Typography>
      </Container>
    );
  }

  if (error || !application) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">
          {error || 'Application not found'}
        </Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/loans')}
          sx={{ mt: 2 }}
        >
          Back to Applications
        </Button>
      </Container>
    );
  }

  const appData = parseApplicationData();

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/loans')}
        sx={{ mb: 3, color: '#1a365d' }}
      >
        Back to All Applications
      </Button>

      {/* Header */}
      <Paper sx={{ p: 4, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
              {getLoanTypeLabel(application.loanType)}
            </Typography>
            <Typography variant="h5" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
              {formatCurrency(application.requestedAmount)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Application #{application.id.substring(0, 8)}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6} sx={{ textAlign: { md: 'right' } }}>
            <Chip
              label={application.status.toUpperCase()}
              color={getStatusColor(application.status) as any}
              sx={{ fontWeight: 'bold', fontSize: '1rem', py: 2 }}
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Submitted: {formatDate(application.createdAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last Updated: {formatDate(application.updatedAt)}
            </Typography>
            {application.status === 'approved' && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: { md: 'flex-end' } }}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => navigate(`/payment/${application.id}`)}
                  sx={{ bgcolor: '#d4af37', '&:hover': { bgcolor: '#c49d2f' } }}
                >
                  Pay Processing Fee
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate(`/loans/${application.id}/payments`)}
                >
                  View Payments
                </Button>
                <Button
                  variant="outlined"
                  color="success"
                  onClick={() => navigate(`/loans/${application.id}/auto-pay`)}
                >
                  Enable Auto-Pay
                </Button>
              </Box>
            )}
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {/* Loan Details */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AccountBalance sx={{ mr: 1, color: '#1a365d' }} />
              <Typography variant="h6" sx={{ color: '#1a365d', fontWeight: 'bold' }}>
                Loan Details
              </Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Loan Type
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {getLoanTypeLabel(application.loanType)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Requested Amount
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {formatCurrency(application.requestedAmount)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Loan Term
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {application.termMonths} months
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {application.status}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Purpose
                </Typography>
                <Typography variant="body1">
                  {application.loanPurpose}
                </Typography>
              </Grid>
              {application.collateralDescription && (
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    Collateral
                  </Typography>
                  <Typography variant="body1">
                    {application.collateralDescription}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>

          {/* Personal Information */}
          {appData?.personalInfo && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Person sx={{ mr: 1, color: '#1a365d' }} />
                <Typography variant="h6" sx={{ color: '#1a365d', fontWeight: 'bold' }}>
                  Personal Information
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Name
                  </Typography>
                  <Typography variant="body1">
                    {appData.personalInfo.firstName} {appData.personalInfo.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {appData.personalInfo.email}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Phone
                  </Typography>
                  <Typography variant="body1">
                    {appData.personalInfo.phone}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Date of Birth
                  </Typography>
                  <Typography variant="body1">
                    {appData.personalInfo.dateOfBirth}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Marital Status
                  </Typography>
                  <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                    {appData.personalInfo.maritalStatus}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Address */}
          {appData?.address && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Home sx={{ mr: 1, color: '#1a365d' }} />
                <Typography variant="h6" sx={{ color: '#1a365d', fontWeight: 'bold' }}>
                  Address Information
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    Address
                  </Typography>
                  <Typography variant="body1">
                    {appData.address.street}
                  </Typography>
                  <Typography variant="body1">
                    {appData.address.city}, {appData.address.state} {appData.address.zipCode}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Housing Status
                  </Typography>
                  <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                    {appData.address.housingStatus}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Years at Address
                  </Typography>
                  <Typography variant="body1">
                    {appData.address.residencyYears} years
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Employment & Financial */}
          {appData?.employment && appData?.financial && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Work sx={{ mr: 1, color: '#1a365d' }} />
                <Typography variant="h6" sx={{ color: '#1a365d', fontWeight: 'bold' }}>
                  Employment & Financial
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Employment Status
                  </Typography>
                  <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                    {appData.employment.status}
                  </Typography>
                </Grid>
                {appData.employment.employerName && (
                  <>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Employer
                      </Typography>
                      <Typography variant="body1">
                        {appData.employment.employerName}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Job Title
                      </Typography>
                      <Typography variant="body1">
                        {appData.employment.jobTitle}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Years of Employment
                      </Typography>
                      <Typography variant="body1">
                        {appData.employment.employmentYears} years
                      </Typography>
                    </Grid>
                  </>
                )}
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Annual Income
                  </Typography>
                  <Typography variant="body1">
                    {formatCurrency(appData.financial.annualIncome)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Monthly Debts
                  </Typography>
                  <Typography variant="body1">
                    {formatCurrency(appData.financial.monthlyDebts)}
                  </Typography>
                </Grid>
                {appData.financial.creditScore && (
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Credit Score
                    </Typography>
                    <Typography variant="body1">
                      {appData.financial.creditScore}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Paper>
          )}
        </Grid>

        {/* Timeline & Actions */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
              Application Timeline
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Description color="primary" />
                <Box>
                  <Typography variant="body2" fontWeight="medium">
                    Application Submitted
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(application.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>

              {application.status !== 'pending' && (
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  {application.status === 'approved' ? <CheckCircle color="success" /> : <Pending color="warning" />}
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      Application {application.status}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(application.updatedAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>
          </Paper>

          <Card sx={{ bgcolor: '#f5f5f5' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: '#1a365d' }}>
                Need Help?
              </Typography>
              <Typography variant="body2" paragraph>
                If you have questions about your application, please contact our support team.
              </Typography>
              <Button
                variant="outlined"
                fullWidth
                sx={{
                  color: '#1a365d',
                  borderColor: '#1a365d',
                  '&:hover': { borderColor: '#2d4a7c', bgcolor: 'rgba(26, 54, 93, 0.04)' },
                }}
              >
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default LoanDetailsPage;