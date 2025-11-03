import React, { useEffect, useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  CheckCircle,
  Pending,
  Cancel,
  Visibility,
  Add,
} from '@mui/icons-material';

interface LoanApplication {
  id: string;
  loanType: string;
  requestedAmount: number;
  loanPurpose: string;
  termMonths: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const LoanListPage: React.FC = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/loans/applications');
      setApplications(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load loan applications');
    } finally {
      setLoading(false);
    }
  };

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

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircle />;
      case 'pending':
        return <Pending />;
      case 'rejected':
        return <Cancel />;
      default:
        return <Pending />;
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

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your loan applications...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
            My Loan Applications
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View and track all your loan applications
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/loans/apply')}
          sx={{
            bgcolor: '#1a365d',
            '&:hover': { bgcolor: '#2d4a7c' },
          }}
        >
          New Application
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {applications.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No loan applications yet
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            You haven't submitted any loan applications. Ready to get started?
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/loans/apply')}
            sx={{
              mt: 2,
              bgcolor: '#1a365d',
              '&:hover': { bgcolor: '#2d4a7c' },
            }}
          >
            Apply for a Loan
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {applications.map((application) => (
            <Grid item xs={12} key={application.id}>
              <Card sx={{ '&:hover': { boxShadow: 6 }, transition: 'box-shadow 0.3s' }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={3}>
                      <Typography variant="h6" sx={{ color: '#1a365d', fontWeight: 'bold' }}>
                        {getLoanTypeLabel(application.loanType)}
                      </Typography>
                      <Typography variant="h5" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                        {formatCurrency(application.requestedAmount)}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Application ID
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        #{application.id.substring(0, 8)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        Submitted
                      </Typography>
                      <Typography variant="body2">
                        {formatDate(application.createdAt)}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Term
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {application.termMonths} months
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Chip
                        icon={getStatusIcon(application.status)}
                        label={application.status.toUpperCase()}
                        color={getStatusColor(application.status) as any}
                        sx={{ fontWeight: 'bold' }}
                      />
                    </Grid>

                    <Grid item xs={12} md={2} sx={{ textAlign: 'right' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Button
                          variant="outlined"
                          startIcon={<Visibility />}
                          onClick={() => navigate(`/loans/${application.id}`)}
                          sx={{
                            color: '#1a365d',
                            borderColor: '#1a365d',
                            '&:hover': {
                              borderColor: '#2d4a7c',
                              bgcolor: 'rgba(26, 54, 93, 0.04)',
                            },
                          }}
                        >
                          View Details
                        </Button>
                        {application.status === 'approved' && (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => navigate(`/loans/${application.id}/payments`)}
                            sx={{
                              bgcolor: '#d4af37',
                              '&:hover': { bgcolor: '#c49d2f' },
                            }}
                          >
                            View Payments
                          </Button>
                        )}
                      </Box>
                    </Grid>
                  </Grid>

                  {application.loanPurpose && (
                    <>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="caption" color="text.secondary" display="block">
                        Purpose
                      </Typography>
                      <Typography variant="body2">
                        {application.loanPurpose}
                      </Typography>
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {applications.length > 0 && (
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Showing {applications.length} application{applications.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default LoanListPage;