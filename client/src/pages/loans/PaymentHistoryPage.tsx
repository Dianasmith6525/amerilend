import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Divider,
  LinearProgress,
} from '@mui/material';
import {
  Payment,
  CalendarMonth,
  CheckCircle,
  Schedule,
  AccountBalance,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';

interface PaymentRecord {
  id: number;
  date: Date;
  amount: number;
  principal: number;
  interest: number;
  balance: number;
  status: 'paid' | 'pending' | 'overdue';
  method?: string;
}

interface ScheduledPayment {
  id: number;
  dueDate: Date;
  amount: number;
  principal: number;
  interest: number;
  status: 'upcoming' | 'due' | 'overdue';
}

const PaymentHistoryPage: React.FC = () => {
  const { loanId } = useParams<{ loanId: string }>();
  const navigate = useNavigate();
  const [makePaymentOpen, setMakePaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Mock loan data
  const loanData = {
    id: loanId || '1',
    type: 'Personal Loan',
    principal: 25000,
    currentBalance: 18750,
    interestRate: 8.5,
    monthlyPayment: 782.15,
    nextPaymentDue: new Date(2025, 10, 15), // Nov 15, 2025
    totalPaid: 6250,
    remainingPayments: 24,
    startDate: new Date(2024, 0, 1),
  };

  // Mock payment history
  const paymentHistory: PaymentRecord[] = [
    {
      id: 1,
      date: new Date(2025, 9, 15),
      amount: 782.15,
      principal: 625.12,
      interest: 157.03,
      balance: 18750,
      status: 'paid',
      method: 'Auto Pay',
    },
    {
      id: 2,
      date: new Date(2025, 8, 15),
      amount: 782.15,
      principal: 620.87,
      interest: 161.28,
      balance: 19375.12,
      status: 'paid',
      method: 'Credit Card',
    },
    {
      id: 3,
      date: new Date(2025, 7, 15),
      amount: 782.15,
      principal: 616.54,
      interest: 165.61,
      balance: 19996,
      status: 'paid',
      method: 'Bank Transfer',
    },
  ];

  // Mock upcoming payments
  const upcomingPayments: ScheduledPayment[] = [
    {
      id: 1,
      dueDate: new Date(2025, 10, 15),
      amount: 782.15,
      principal: 629.45,
      interest: 152.70,
      status: 'upcoming',
    },
    {
      id: 2,
      dueDate: new Date(2025, 11, 15),
      amount: 782.15,
      principal: 633.86,
      interest: 148.29,
      status: 'upcoming',
    },
    {
      id: 3,
      dueDate: new Date(2026, 0, 15),
      amount: 782.15,
      principal: 638.35,
      interest: 143.80,
      status: 'upcoming',
    },
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleMakePayment = () => {
    // Mock payment processing
    setTimeout(() => {
      setPaymentSuccess(true);
      setTimeout(() => {
        setMakePaymentOpen(false);
        setPaymentSuccess(false);
        setPaymentAmount('');
      }, 2000);
    }, 1000);
  };

  const progressPercentage = ((loanData.totalPaid / loanData.principal) * 100).toFixed(1);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button onClick={() => navigate('/loans')} sx={{ mb: 2 }}>
          ← Back to Loans
        </Button>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Payment History
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {loanData.type} - Account #{loanData.id}
        </Typography>
      </Box>

      {/* Loan Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AccountBalance sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="body2" color="text.secondary">
                  Current Balance
                </Typography>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {formatCurrency(loanData.currentBalance)}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={Number(progressPercentage)}
                sx={{ mt: 2 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {progressPercentage}% paid off
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CalendarMonth sx={{ mr: 1, color: 'warning.main' }} />
                <Typography variant="body2" color="text.secondary">
                  Next Payment Due
                </Typography>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {formatCurrency(loanData.monthlyPayment)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Due {formatDate(loanData.nextPaymentDue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CheckCircle sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="body2" color="text.secondary">
                  Total Paid
                </Typography>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {formatCurrency(loanData.totalPaid)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {paymentHistory.length} payments made
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Schedule sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="body2" color="text.secondary">
                  Remaining Payments
                </Typography>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {loanData.remainingPayments}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Monthly: {formatCurrency(loanData.monthlyPayment)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Make Payment Button */}
      <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<Payment />}
          onClick={() => setMakePaymentOpen(true)}
        >
          Make a Payment
        </Button>
        <Button 
          variant="outlined" 
          size="large"
          onClick={() => navigate(`/loans/${loanId}/auto-pay`)}
        >
          Set Up Auto Pay
        </Button>
      </Box>

      {/* Upcoming Payments */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Upcoming Payments
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Due Date</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Payment Amount
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Principal
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Interest
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {upcomingPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{formatDate(payment.dueDate)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.amount)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.principal)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.interest)}</TableCell>
                  <TableCell>
                    <Chip
                      label={payment.status.toUpperCase()}
                      size="small"
                      color="info"
                      variant="outlined"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Payment History */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Payment History
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Amount
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Principal
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Interest
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Remaining Balance
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Method</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paymentHistory.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{formatDate(payment.date)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.amount)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.principal)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.interest)}</TableCell>
                  <TableCell align="right">{formatCurrency(payment.balance)}</TableCell>
                  <TableCell>{payment.method}</TableCell>
                  <TableCell>
                    <Chip
                      icon={<CheckCircle />}
                      label="Paid"
                      size="small"
                      color="success"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Make Payment Dialog */}
      <Dialog open={makePaymentOpen} onClose={() => setMakePaymentOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Make a Payment</DialogTitle>
        <DialogContent>
          {paymentSuccess ? (
            <Alert severity="success" sx={{ mt: 2 }}>
              Payment processed successfully!
            </Alert>
          ) : (
            <>
              <Alert severity="info" sx={{ mt: 2, mb: 3 }}>
                Minimum payment due: {formatCurrency(loanData.monthlyPayment)}
              </Alert>
              <TextField
                fullWidth
                label="Payment Amount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                }}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                select
                label="Payment Method"
                defaultValue="bank"
                sx={{ mb: 2 }}
                SelectProps={{
                  native: true,
                }}
              >
                <option value="bank">Bank Account (****1234)</option>
                <option value="card">Credit Card (****5678)</option>
                <option value="debit">Debit Card (****9012)</option>
              </TextField>
              <TextField
                fullWidth
                label="Payment Date"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMakePaymentOpen(false)}>Cancel</Button>
          {!paymentSuccess && (
            <Button
              variant="contained"
              onClick={handleMakePayment}
              disabled={!paymentAmount || Number(paymentAmount) <= 0}
            >
              Submit Payment
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PaymentHistoryPage;
