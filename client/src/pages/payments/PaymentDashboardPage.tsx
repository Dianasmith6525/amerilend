import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  LinearProgress
} from '@mui/material';
import {
  Payment,
  Visibility,
  CheckCircle,
  Schedule,
  Warning,
  Error as ErrorIcon,
  CurrencyBitcoin,
  CreditCard,
  Refresh
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import CryptoPaymentService from '../../services/CryptoPaymentService';

interface ProcessingFee {
  id: string;
  amount: number;
  status: string;
  dueDate: string;
  paymentMethod?: string;
  paidAt?: string;
  transactionHash?: string;
  application: {
    id: string;
    loanAmount: number;
    status: string;
  };
}

const PaymentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingFees, setProcessingFees] = useState<ProcessingFee[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadProcessingFees();
  }, []);

  const loadProcessingFees = async () => {
    try {
      setLoading(true);
      setError('');
      const fees = await CryptoPaymentService.getUserProcessingFees();
      setProcessingFees(fees);
    } catch (error) {
      setError('Failed to load processing fees');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProcessingFees();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'expired': return 'error';
      case 'processing': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle />;
      case 'pending': return <Schedule />;
      case 'expired': return <Warning />;
      case 'processing': return <CurrencyBitcoin />;
      default: return <ErrorIcon />;
    }
  };

  const getPaymentMethodIcon = (method?: string) => {
    if (!method) return null;
    
    if (['bitcoin', 'ethereum', 'usdt', 'solana'].includes(method.toLowerCase())) {
      return <CurrencyBitcoin fontSize="small" />;
    }
    
    if (['credit_card', 'authorize_net'].includes(method.toLowerCase())) {
      return <CreditCard fontSize="small" />;
    }
    
    return <Payment fontSize="small" />;
  };

  const isExpired = (dueDate: string) => new Date() > new Date(dueDate);
  const canPay = (fee: ProcessingFee) => fee.status === 'pending' && !isExpired(fee.dueDate);

  const pendingFees = processingFees.filter(fee => canPay(fee));
  const paidFees = processingFees.filter(fee => fee.status === 'paid');
  const expiredFees = processingFees.filter(fee => isExpired(fee.dueDate) && fee.status !== 'paid');
  const processingPayments = processingFees.filter(fee => fee.status === 'processing');

  const totalPending = pendingFees.reduce((sum, fee) => sum + fee.amount, 0);
  const totalPaid = paidFees.reduce((sum, fee) => sum + fee.amount, 0);

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Box textAlign="center">
            <LinearProgress sx={{ mb: 2, width: 200 }} />
            <Typography variant="body2" color="text.secondary">
              Loading payment information...
            </Typography>
          </Box>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Payment Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your processing fees and loan payments
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
                  <Schedule color="warning" />
                  <Typography variant="h6" color="warning.main">
                    Pending
                  </Typography>
                </Box>
                <Typography variant="h4">
                  ${totalPending.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {pendingFees.length} fee{pendingFees.length !== 1 ? 's' : ''}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
                  <CheckCircle color="success" />
                  <Typography variant="h6" color="success.main">
                    Paid
                  </Typography>
                </Box>
                <Typography variant="h4">
                  ${totalPaid.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {paidFees.length} fee{paidFees.length !== 1 ? 's' : ''}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
                  <CurrencyBitcoin color="info" />
                  <Typography variant="h6" color="info.main">
                    Processing
                  </Typography>
                </Box>
                <Typography variant="h4">
                  {processingPayments.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Crypto payment{processingPayments.length !== 1 ? 's' : ''}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
                  <Warning color="error" />
                  <Typography variant="h6" color="error.main">
                    Expired
                  </Typography>
                </Box>
                <Typography variant="h4">
                  {expiredFees.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Need attention
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Urgent Actions */}
        {pendingFees.length > 0 && (
          <Alert severity="warning" sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Action Required
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              You have {pendingFees.length} pending processing fee{pendingFees.length !== 1 ? 's' : ''} 
              totaling ${totalPending.toLocaleString()}. Your loan funding is on hold until these are paid.
            </Typography>
            {pendingFees.slice(0, 3).map((fee) => (
              <Box key={fee.id} sx={{ mb: 1 }}>
                <Button
                  variant="contained"
                  color="warning"
                  size="small"
                  onClick={() => navigate(`/payments/fee/${fee.id}`)}
                  sx={{ mr: 1 }}
                >
                  Pay ${fee.amount.toLocaleString()} Now
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Due: {new Date(fee.dueDate).toLocaleDateString()}
                </Typography>
              </Box>
            ))}
          </Alert>
        )}

        {/* Processing Fees Table */}
        {processingFees.length > 0 ? (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                All Processing Fees
              </Typography>
              <TableContainer component={Paper} elevation={0}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Loan Application</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Payment Method</TableCell>
                      <TableCell>Paid Date</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {processingFees.map((fee) => (
                      <TableRow key={fee.id}>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              ${fee.application.loanAmount.toLocaleString()} Loan
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              App #{fee.application.id.slice(-8)}
                            </Typography>
                          </Box>
                        </TableCell>
                        
                        <TableCell>
                          <Typography variant="body1" fontWeight="medium">
                            ${fee.amount.toLocaleString()}
                          </Typography>
                        </TableCell>
                        
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getStatusIcon(fee.status)}
                            <Chip 
                              label={fee.status.toUpperCase()} 
                              color={getStatusColor(fee.status)}
                              size="small"
                            />
                          </Box>
                        </TableCell>
                        
                        <TableCell>
                          <Typography 
                            variant="body2"
                            color={isExpired(fee.dueDate) && fee.status !== 'paid' ? 'error' : 'text.primary'}
                          >
                            {new Date(fee.dueDate).toLocaleDateString()}
                          </Typography>
                          {isExpired(fee.dueDate) && fee.status !== 'paid' && (
                            <Typography variant="caption" color="error">
                              EXPIRED
                            </Typography>
                          )}
                        </TableCell>
                        
                        <TableCell>
                          {fee.paymentMethod ? (
                            <Box display="flex" alignItems="center" gap={1}>
                              {getPaymentMethodIcon(fee.paymentMethod)}
                              <Typography variant="body2" textTransform="capitalize">
                                {fee.paymentMethod.replace('_', ' ')}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              -
                            </Typography>
                          )}
                        </TableCell>
                        
                        <TableCell>
                          {fee.paidAt ? (
                            <Typography variant="body2">
                              {new Date(fee.paidAt).toLocaleDateString()}
                            </Typography>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              -
                            </Typography>
                          )}
                        </TableCell>
                        
                        <TableCell>
                          <Box display="flex" gap={1}>
                            <Tooltip title="View Details">
                              <IconButton 
                                size="small"
                                onClick={() => navigate(`/payments/fee/${fee.id}`)}
                              >
                                <Visibility />
                              </IconButton>
                            </Tooltip>
                            
                            {canPay(fee) && (
                              <Button
                                variant="contained"
                                size="small"
                                onClick={() => navigate(`/payments/fee/${fee.id}`)}
                              >
                                Pay Now
                              </Button>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <Payment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No Processing Fees
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  You don't have any processing fees at this time.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Need Help?
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Alert severity="info">
                  <Typography variant="body2">
                    <strong>Processing Fee Information:</strong><br />
                    • All loans require a 20% processing fee before funding<br />
                    • Fees must be paid within 7 days of loan approval<br />
                    • Cryptocurrency payments are processed automatically<br />
                    • You'll receive SMS confirmation when payment is verified
                  </Typography>
                </Alert>
              </Grid>
              <Grid item xs={12} md={6}>
                <Alert severity="warning">
                  <Typography variant="body2">
                    <strong>Payment Methods:</strong><br />
                    • Cryptocurrency (Bitcoin, Ethereum, USDT, Solana)<br />
                    • Credit/Debit Cards (coming soon)<br />
                    • All payments are secure and encrypted<br />
                    • Processing fees are non-refundable
                  </Typography>
                </Alert>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default PaymentDashboardPage;