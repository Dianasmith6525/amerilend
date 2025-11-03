import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Alert,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  CheckCircle,
  CreditCard,
  Warning,
  Info,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AutoPayPage: React.FC = () => {
  const { loanId } = useParams<{ loanId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'bitcoin'>('credit_card');
  const [frequency, setFrequency] = useState('monthly');
  const [paymentAmount, setPaymentAmount] = useState('782.15');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  
  // Credit card details
  const [cardNumber, setCardNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  const fetchAutoPayStatus = useCallback(async () => {
    try {
      const response = await axios.get(`/api/payments/auto-pay/status/${loanId}`);
      setEnrollmentStatus(response.data);
      
      if (response.data.enrolled) {
        setFrequency(response.data.frequency);
        setPaymentAmount(response.data.paymentAmount.toString());
      }
    } catch (err) {
      console.error('Error fetching auto-pay status:', err);
    }
  }, [loanId]);

  useEffect(() => {
    fetchAutoPayStatus();
  }, [fetchAutoPayStatus]);

  const handleEnroll = async () => {
    try {
      setLoading(true);
      setError('');

      const [firstName, ...lastNameParts] = cardholderName.split(' ');
      const lastName = lastNameParts.join(' ') || firstName;

      const enrollmentData = {
        loanId: loanId || '1',
        paymentAmount: parseFloat(paymentAmount),
        frequency,
        startDate,
        paymentMethod: {
          type: paymentMethod,
          cardNumber: cardNumber.replace(/\s/g, ''),
          expirationDate: expirationDate.replace('/', ''),
          cardCode: cvv,
          firstName,
          lastName,
          email: 'user@example.com', // Should come from auth context
        },
      };

      const response = await axios.post('/api/payments/auto-pay/enroll', enrollmentData);
      
      if (response.data.success) {
        setSuccess(true);
        setConfirmDialogOpen(false);
        await fetchAutoPayStatus();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to enroll in auto-pay');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`/api/payments/auto-pay/cancel/${loanId}`);
      
      if (response.data.success) {
        setSuccess(true);
        await fetchAutoPayStatus();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel auto-pay');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16));
    setCardNumber(formatted);
  };

  const handleExpirationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    setExpirationDate(value.slice(0, 5));
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button onClick={() => navigate(`/loans/${loanId}/payments`)} sx={{ mb: 3 }}>
        ← Back to Payments
      </Button>

      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        Auto-Pay Setup
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" icon={<CheckCircle />} sx={{ mb: 3 }}>
          {enrollmentStatus?.enrolled ? 'Auto-pay updated successfully!' : 'Auto-pay enrolled successfully!'}
        </Alert>
      )}

      {/* Current Status */}
      {enrollmentStatus?.enrolled && (
        <Card sx={{ mb: 4, bgcolor: enrollmentStatus.active ? 'success.light' : 'grey.200' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Auto-Pay {enrollmentStatus.active ? 'Active' : 'Inactive'}
                </Typography>
                <Typography variant="body2">
                  Next Payment: ${enrollmentStatus.paymentAmount.toFixed(2)} on{' '}
                  {new Date(enrollmentStatus.nextPaymentDate).toLocaleDateString()}
                </Typography>
                <Typography variant="body2">
                  Frequency: {enrollmentStatus.frequency}
                </Typography>
              </Box>
              <Chip
                label={enrollmentStatus.active ? 'ENROLLED' : 'CANCELLED'}
                color={enrollmentStatus.active ? 'success' : 'default'}
                icon={enrollmentStatus.active ? <CheckCircle /> : undefined}
              />
            </Box>
            {enrollmentStatus.active && (
              <Button
                variant="outlined"
                color="error"
                onClick={handleCancel}
                disabled={loading}
                sx={{ mt: 2 }}
              >
                Cancel Auto-Pay
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Enrollment Form */}
      {(!enrollmentStatus?.enrolled || !enrollmentStatus?.active) && (
        <Paper sx={{ p: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Set Up Automatic Payments
          </Typography>

          {/* Benefits */}
          <Card sx={{ mb: 3, bgcolor: 'info.lighter' }}>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                <Info sx={{ verticalAlign: 'middle', mr: 1 }} />
                Benefits of Auto-Pay
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <CheckCircle color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Never miss a payment" />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <CheckCircle color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Protect your credit score" />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <CheckCircle color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Save time every month" />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <CheckCircle color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Cancel anytime with no fees" />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          <Grid container spacing={3}>
            {/* Payment Details */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Payment Details
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Payment Amount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Payment Frequency</InputLabel>
                <Select
                  value={frequency}
                  label="Payment Frequency"
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="biweekly">Bi-Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="quarterly">Quarterly</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Payment Method
              </Typography>
            </Grid>

            {/* Payment Method Selection */}
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Paper
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      border: 2,
                      borderColor: paymentMethod === 'credit_card' ? 'primary.main' : 'grey.300',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                    onClick={() => setPaymentMethod('credit_card')}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CreditCard />
                      <Typography>Credit/Debit Card</Typography>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </Grid>

            {/* Credit Card Form */}
            {paymentMethod === 'credit_card' && (
              <>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Cardholder Name"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Card Number"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    required
                    inputProps={{ maxLength: 19 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Expiration Date"
                    value={expirationDate}
                    onChange={handleExpirationChange}
                    placeholder="MM/YY"
                    required
                    inputProps={{ maxLength: 5 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="CVV"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    required
                    inputProps={{ maxLength: 4 }}
                  />
                </Grid>
              </>
            )}

            {/* Terms */}
            <Grid item xs={12}>
              <Alert severity="warning" icon={<Warning />}>
                By enrolling in auto-pay, you authorize AmeriLend to automatically charge your payment method on the scheduled date each period.
              </Alert>
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={() => setConfirmDialogOpen(true)}
                disabled={loading || !cardNumber || !expirationDate || !cvv || !cardholderName}
                sx={{ py: 1.5 }}
              >
                Enroll in Auto-Pay
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirm Auto-Pay Enrollment</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Please review your auto-pay details:
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="body2">
              <strong>Payment Amount:</strong> ${parseFloat(paymentAmount).toFixed(2)}
            </Typography>
            <Typography variant="body2">
              <strong>Frequency:</strong> {frequency}
            </Typography>
            <Typography variant="body2">
              <strong>First Payment:</strong> {new Date(startDate).toLocaleDateString()}
            </Typography>
            <Typography variant="body2">
              <strong>Payment Method:</strong> {paymentMethod === 'credit_card' ? `Card ending in ${cardNumber.slice(-4)}` : 'Bitcoin'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleEnroll} disabled={loading}>
            Confirm Enrollment
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AutoPayPage;
