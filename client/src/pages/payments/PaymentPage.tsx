import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CreditCard,
  CurrencyBitcoin,
  CheckCircle,
  ContentCopy,
  Refresh,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

interface PaymentPageProps {
  loanId?: string;
  amount?: number;
  paymentType?: 'loan_fee' | 'monthly_payment' | 'early_payment';
}

const PaymentPage: React.FC<PaymentPageProps> = () => {
  const { loanId } = useParams<{ loanId: string }>();
  const navigate = useNavigate();
  
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'bitcoin'>('credit_card');
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState('');
  
  // Credit card fields
  const [cardNumber, setCardNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  
  // Bitcoin fields
  const [bitcoinInvoice, setBitcoinInvoice] = useState<any>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Payment details
  const [paymentAmount] = useState(500.00); // Example fee amount
  const [paymentDescription] = useState('Loan Processing Fee');

  const createBitcoinInvoice = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/payments/bitcoin/create-invoice', {
        loanId: loanId || '1',
        amount: paymentAmount,
        paymentType: 'loan_fee',
      });
      
      if (response.data.success) {
        setBitcoinInvoice(response.data.invoice);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create Bitcoin invoice');
    } finally {
      setLoading(false);
    }
  }, [loanId, paymentAmount]);

  useEffect(() => {
    if (paymentMethod === 'bitcoin' && !bitcoinInvoice) {
      createBitcoinInvoice();
    }
  }, [paymentMethod, bitcoinInvoice, createBitcoinInvoice]);

  const handleCreditCardPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      // Basic validation
      if (!cardNumber || !expirationDate || !cvv || !cardholderName) {
        setError('Please fill in all card details');
        return;
      }
      
      const [firstName, ...lastNameParts] = cardholderName.split(' ');
      const lastName = lastNameParts.join(' ') || firstName;
      
      const response = await axios.post('/api/payments/credit-card', {
        amount: paymentAmount,
        cardNumber: cardNumber.replace(/\s/g, ''),
        expirationDate: expirationDate.replace('/', ''),
        cardCode: cvv,
        firstName,
        lastName,
        email: 'user@example.com', // Should come from auth context
        loanId: loanId || '1',
        paymentType: 'loan_fee',
      });
      
      if (response.data.success) {
        setPaymentSuccess(true);
        setTimeout(() => {
          navigate('/loans');
        }, 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkBitcoinPayment = async () => {
    if (!bitcoinInvoice) return;
    
    try {
      setCheckingPayment(true);
      const response = await axios.get(
        `/api/payments/bitcoin/check/${bitcoinInvoice.paymentAddress}`,
        {
          params: { expectedAmount: bitcoinInvoice.btcAmount },
        }
      );
      
      if (response.data.isPaid || response.data.hasUnconfirmedPayment) {
        setPaymentSuccess(true);
        setTimeout(() => {
          navigate('/loans');
        }, 3000);
      } else {
        setError('Payment not yet received. Please check again in a few moments.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to verify payment');
    } finally {
      setCheckingPayment(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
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
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
          Payment
        </Typography>

        {/* Payment Summary */}
        <Card sx={{ mb: 4, bgcolor: 'primary.main', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {paymentDescription}
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              ${paymentAmount.toFixed(2)}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
              Loan ID: #{loanId || '123456'}
            </Typography>
          </CardContent>
        </Card>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {paymentSuccess && (
          <Alert severity="success" icon={<CheckCircle />} sx={{ mb: 3 }}>
            Payment successful! Redirecting...
          </Alert>
        )}

        {/* Payment Method Selection */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Select Payment Method
          </Typography>
          <RadioGroup
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as 'credit_card' | 'bitcoin')}
          >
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
                  <FormControlLabel
                    value="credit_card"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CreditCard />
                        <Typography>Credit/Debit Card</Typography>
                      </Box>
                    }
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 4 }}>
                    Visa, MasterCard, American Express
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper
                  sx={{
                    p: 2,
                    cursor: 'pointer',
                    border: 2,
                    borderColor: paymentMethod === 'bitcoin' ? 'primary.main' : 'grey.300',
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                  onClick={() => setPaymentMethod('bitcoin')}
                >
                  <FormControlLabel
                    value="bitcoin"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CurrencyBitcoin />
                        <Typography>Bitcoin (BTC)</Typography>
                      </Box>
                    }
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 4 }}>
                    Pay with cryptocurrency
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </RadioGroup>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Credit Card Form */}
        {paymentMethod === 'credit_card' && (
          <form onSubmit={handleCreditCardPayment}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Cardholder Name"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                  required
                  placeholder="John Doe"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Card Number"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  required
                  placeholder="1234 5678 9012 3456"
                  inputProps={{ maxLength: 19 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Expiration Date"
                  value={expirationDate}
                  onChange={handleExpirationChange}
                  required
                  placeholder="MM/YY"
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
                  placeholder="123"
                  inputProps={{ maxLength: 4 }}
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading || paymentSuccess}
                  startIcon={loading ? <CircularProgress size={20} /> : <CreditCard />}
                  sx={{ py: 1.5 }}
                >
                  {loading ? 'Processing...' : `Pay $${paymentAmount.toFixed(2)}`}
                </Button>
              </Grid>
            </Grid>
          </form>
        )}

        {/* Bitcoin Payment */}
        {paymentMethod === 'bitcoin' && bitcoinInvoice && (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              Send exactly <strong>{bitcoinInvoice.btcAmount} BTC</strong> to the address below.
              Payment expires in 30 minutes.
            </Alert>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <QRCodeSVG
                    value={bitcoinInvoice.bitcoinUri}
                    size={200}
                    level="H"
                    includeMargin
                  />
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                    Scan with your Bitcoin wallet
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Bitcoin Address
                  </Typography>
                  <Paper sx={{ p: 2, mb: 2, bgcolor: 'grey.100', wordBreak: 'break-all' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', flex: 1 }}>
                        {bitcoinInvoice.paymentAddress}
                      </Typography>
                      <Tooltip title={copySuccess ? 'Copied!' : 'Copy address'}>
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(bitcoinInvoice.paymentAddress)}
                        >
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Paper>

                  <Typography variant="subtitle2" gutterBottom>
                    Amount (BTC)
                  </Typography>
                  <Paper sx={{ p: 2, mb: 2, bgcolor: 'grey.100' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" sx={{ fontFamily: 'monospace' }}>
                        {bitcoinInvoice.btcAmount} BTC
                      </Typography>
                      <Tooltip title={copySuccess ? 'Copied!' : 'Copy amount'}>
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(bitcoinInvoice.btcAmount.toString())}
                        >
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Paper>

                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    Exchange Rate: ${bitcoinInvoice.exchangeRate.toLocaleString()} USD/BTC
                  </Typography>
                  <Chip
                    label={`Network: ${bitcoinInvoice.network.toUpperCase()}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ mt: 1 }}
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={checkBitcoinPayment}
                  disabled={checkingPayment}
                  startIcon={checkingPayment ? <CircularProgress size={20} /> : <Refresh />}
                  sx={{ py: 1.5 }}
                >
                  {checkingPayment ? 'Checking...' : 'I Have Sent the Payment'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        {paymentMethod === 'bitcoin' && loading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Creating Bitcoin invoice...
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Security Notice */}
      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          🔒 Your payment information is encrypted and secure
        </Typography>
      </Box>
    </Container>
  );
};

export default PaymentPage;
