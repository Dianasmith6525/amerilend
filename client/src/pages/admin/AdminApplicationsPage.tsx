import React, { useEffect, useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Visibility,
  CheckCircle,
  Cancel,
  Pending,
} from '@mui/icons-material';

interface LoanApplication {
  id: string;
  userId: string;
  loanType: string;
  requestedAmount: number;
  loanPurpose: string;
  termMonths: number;
  status: string;
  applicationData?: string;
  createdAt: string;
  updatedAt: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`applications-tabpanel-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const AdminApplicationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [notes, setNotes] = useState('');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/applications');
      setApplications(response.data);
    } catch (err: any) {
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedApp) return;

    try {
      await axios.put(`/api/admin/applications/${selectedApp.id}`, {
        status: actionType === 'approve' ? 'approved' : 'rejected',
        notes,
      });

      setSuccess(`Application ${actionType === 'approve' ? 'approved' : 'rejected'} successfully!`);
      setOpenDialog(false);
      setNotes('');
      fetchApplications();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update application');
    }
  };

  const openActionDialog = (app: LoanApplication, type: 'approve' | 'reject') => {
    setSelectedApp(app);
    setActionType(type);
    setOpenDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const getLoanTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      personal: 'Personal',
      auto: 'Auto',
      home: 'Home',
      business: 'Business',
      student: 'Student',
      debt_consolidation: 'Debt Consolidation',
    };
    return labels[type] || type;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filterApplications = (status: string) => {
    if (status === 'all') return applications;
    return applications.filter(app => app.status.toLowerCase() === status);
  };

  const pendingApps = filterApplications('pending');
  const approvedApps = filterApplications('approved');
  const rejectedApps = filterApplications('rejected');

  const renderApplicationsTable = (apps: LoanApplication[]) => {
    if (apps.length === 0) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No applications found
          </Typography>
        </Paper>
      );
    }

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell><strong>Application ID</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Amount</strong></TableCell>
              <TableCell><strong>Term</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Submitted</strong></TableCell>
              <TableCell align="center"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {apps.map((app) => (
              <TableRow key={app.id} hover>
                <TableCell>#{app.id.substring(0, 8)}</TableCell>
                <TableCell>{getLoanTypeLabel(app.loanType)}</TableCell>
                <TableCell>{formatCurrency(app.requestedAmount)}</TableCell>
                <TableCell>{app.termMonths} months</TableCell>
                <TableCell>
                  <Chip
                    label={app.status.toUpperCase()}
                    color={getStatusColor(app.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>{formatDate(app.createdAt)}</TableCell>
                <TableCell align="center">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => navigate(`/loans/${app.id}`)}
                    title="View Details"
                  >
                    <Visibility />
                  </IconButton>
                  {app.status === 'pending' && (
                    <>
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => openActionDialog(app, 'approve')}
                        title="Approve"
                      >
                        <CheckCircle />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => openActionDialog(app, 'reject')}
                        title="Reject"
                      >
                        <Cancel />
                      </IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading applications...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
        Loan Applications Management
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Review and manage all loan applications
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="warning.main">
                    {pendingApps.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Review
                  </Typography>
                </Box>
                <Pending sx={{ fontSize: 48, color: 'warning.main', opacity: 0.5 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {approvedApps.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Approved
                  </Typography>
                </Box>
                <CheckCircle sx={{ fontSize: 48, color: 'success.main', opacity: 0.5 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="error.main">
                    {rejectedApps.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Rejected
                  </Typography>
                </Box>
                <Cancel sx={{ fontSize: 48, color: 'error.main', opacity: 0.5 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Applications Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={`Pending (${pendingApps.length})`} />
          <Tab label={`Approved (${approvedApps.length})`} />
          <Tab label={`Rejected (${rejectedApps.length})`} />
          <Tab label={`All (${applications.length})`} />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {renderApplicationsTable(pendingApps)}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {renderApplicationsTable(approvedApps)}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          {renderApplicationsTable(rejectedApps)}
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          {renderApplicationsTable(applications)}
        </TabPanel>
      </Paper>

      {/* Action Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {actionType === 'approve' ? 'Approve Application' : 'Reject Application'}
        </DialogTitle>
        <DialogContent>
          {selectedApp && (
            <Box sx={{ pt: 2 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                <strong>Application #{selectedApp.id.substring(0, 8)}</strong><br />
                Type: {getLoanTypeLabel(selectedApp.loanType)}<br />
                Amount: {formatCurrency(selectedApp.requestedAmount)}
              </Alert>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about this decision..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleAction}
            variant="contained"
            color={actionType === 'approve' ? 'success' : 'error'}
          >
            {actionType === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminApplicationsPage;