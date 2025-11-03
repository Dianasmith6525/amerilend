import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip
} from '@mui/material';
import {
  AccountBalance,
  Description,
  Assessment,
  Add,
  Person,
  CurrencyBitcoin
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const stats = [
    {
      title: 'Active Loans',
      value: '0',
      icon: <AccountBalance sx={{ fontSize: 40, color: '#1a365d' }} />,
      color: '#1a365d'
    },
    {
      title: 'Pending Applications',
      value: '0',
      icon: <Description sx={{ fontSize: 40, color: '#d4af37' }} />,
      color: '#d4af37'
    },
    {
      title: 'Total Borrowed',
      value: '$0',
      icon: <Assessment sx={{ fontSize: 40, color: '#2e7d32' }} />,
      color: '#2e7d32'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
          Welcome back, {user?.firstName || 'User'}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's an overview of your loan activity
        </Typography>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                borderLeft: `4px solid ${stat.color}`
              }}
            >
              <Box>{stat.icon}</Box>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: stat.color }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Grid container spacing={3}>
        {/* Apply for Loan Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Add sx={{ fontSize: 30, color: '#1a365d', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Apply for a New Loan
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Start a new loan application. We offer personal, auto, home, business, and student loans
                with competitive rates.
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate('/loans/apply')}
                sx={{ bgcolor: '#1a365d', '&:hover': { bgcolor: '#2d4a7c' } }}
              >
                Start Application
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Web3 Loans Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CurrencyBitcoin sx={{ fontSize: 30, color: '#d4af37', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Web3 & Crypto Loans
                </Typography>
                <Chip label="New" size="small" color="secondary" sx={{ ml: 1 }} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Revolutionary cryptocurrency-backed loans and DeFi products. Use your Bitcoin, Ethereum, 
                and other digital assets as collateral.
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate('/loans/web3/apply')}
                sx={{ bgcolor: '#d4af37', '&:hover': { bgcolor: '#b8942e' } }}
              >
                Explore Web3 Loans
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* View Loans Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AccountBalance sx={{ fontSize: 30, color: '#1a365d', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  My Loans
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                View all your active and past loans, make payments, and track your loan history.
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/loans')}
                sx={{ borderColor: '#1a365d', color: '#1a365d' }}
              >
                View All Loans
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Web3 Dashboard Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Assessment sx={{ fontSize: 30, color: '#d4af37', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Web3 Dashboard
                </Typography>
                <Chip label="Live Prices" size="small" color="secondary" sx={{ ml: 1 }} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Monitor your crypto loans, real-time market prices, LTV ratios, and DeFi opportunities.
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/dashboard/web3')}
                sx={{ borderColor: '#d4af37', color: '#d4af37' }}
              >
                Open Web3 Dashboard
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Profile Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Person sx={{ fontSize: 30, color: '#1a365d', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  My Profile
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Update your personal information, contact details, and account settings.
              </Typography>
              <Box>
                <Chip label={`Role: ${user?.role || 'User'}`} size="small" color="primary" />
              </Box>
            </CardContent>
            <CardActions>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/profile')}
                sx={{ borderColor: '#1a365d', color: '#1a365d' }}
              >
                Edit Profile
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Documents Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Description sx={{ fontSize: 30, color: '#1a365d', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Documents
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Upload and manage your documents for loan verification and processing.
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/documents')}
                sx={{ borderColor: '#1a365d', color: '#1a365d' }}
              >
                Manage Documents
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      {/* Admin Section */}
      {user?.role === 'admin' && (
        <Box sx={{ mt: 4 }}>
          <Paper elevation={2} sx={{ p: 3, bgcolor: '#f5f5f5' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#1a365d' }}>
              🔧 Admin Tools
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              You have administrator access to manage applications, users, and system settings.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/admin')}
              sx={{ bgcolor: '#d4af37', '&:hover': { bgcolor: '#b8942e' } }}
            >
              Open Admin Dashboard
            </Button>
          </Paper>
        </Box>
      )}
    </Container>
  );
};

export default DashboardPage;