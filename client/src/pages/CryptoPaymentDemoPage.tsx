import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Divider,
  Chip,
  Tab,
  Tabs,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  CurrencyBitcoin,
  School,
  PlayArrow,
  Code,
  Api,
  Timeline,
  Security,
  Speed,
  Public,
  ContentCopy
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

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
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const CryptoPaymentDemoPage: React.FC = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [demoStep, setDemoStep] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const demoSteps = [
    {
      label: 'Create Processing Fee',
      description: 'When a loan is approved, a processing fee (20% of loan amount) is automatically created',
      code: `// Backend automatically creates processing fee
const processingFee = await ProcessingFee.create({
  applicationId: application.id,
  amount: application.loanAmount * 0.20,
  status: 'pending',
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
});`
    },
    {
      label: 'User Selects Cryptocurrency',
      description: 'User chooses from Bitcoin, Ethereum, USDT, or Solana for payment',
      code: `// Frontend component for crypto selection
<CryptoPaymentComponent 
  feeId={processingFeeId}
  onPaymentComplete={handleSuccess}
  onPaymentCancel={handleCancel}
/>`
    },
    {
      label: 'Generate Payment Address',
      description: 'System generates unique payment address and QR code for the selected cryptocurrency',
      code: `// API call to create crypto payment
const payment = await CryptoPaymentService.createCryptoPayment(
  feeId, 
  'bitcoin'
);
// Returns: { paymentAddress, qrCode, amount, expiresAt }`
    },
    {
      label: 'User Sends Payment',
      description: 'User scans QR code or copies address to send exact amount from their wallet',
      code: `// Display payment details to user
Amount: \${paymentDetails.cryptoAmount} BTC
Address: \${paymentDetails.paymentAddress}
Network: Bitcoin Mainnet
Confirmations Required: 3`
    },
    {
      label: 'Blockchain Verification',
      description: 'System monitors blockchain for payment and verifies transaction automatically',
      code: `// Backend monitors blockchain
await cryptoService.monitorPayment(
  paymentAddress,
  expectedAmount,
  cryptocurrency
);
// Automatically updates payment status when confirmed`
    },
    {
      label: 'Loan Funding',
      description: 'Once payment is verified, loan funding is automatically initiated',
      code: `// Payment verified, update status
await ProcessingFee.update(feeId, {
  status: 'paid',
  paidAt: new Date(),
  paymentMethod: 'bitcoin',
  transactionHash: txHash
});
// Trigger loan funding process`
    }
  ];

  const cryptoFeatures = [
    {
      icon: <Speed />,
      title: 'Fast Processing',
      description: 'Cryptocurrency payments are processed within minutes, not days'
    },
    {
      icon: <Security />,
      title: 'Secure & Transparent',
      description: 'All transactions are recorded on immutable blockchain networks'
    },
    {
      icon: <Public />,
      title: 'Global Access',
      description: 'Accept payments from anywhere in the world, 24/7'
    },
    {
      icon: <Timeline />,
      title: 'Real-time Monitoring',
      description: 'Automatic verification and status updates as payments confirm'
    }
  ];

  const supportedCryptos = [
    {
      name: 'Bitcoin',
      symbol: 'BTC',
      network: 'Bitcoin Mainnet',
      confirmations: 3,
      avgTime: '30-60 minutes',
      fees: 'Low to Medium'
    },
    {
      name: 'Ethereum',
      symbol: 'ETH',
      network: 'Ethereum Mainnet',
      confirmations: 6,
      avgTime: '2-5 minutes',
      fees: 'Medium to High'
    },
    {
      name: 'Tether USD',
      symbol: 'USDT',
      network: 'Ethereum (ERC-20)',
      confirmations: 2,
      avgTime: '2-5 minutes',
      fees: 'Medium'
    },
    {
      name: 'Solana',
      symbol: 'SOL',
      network: 'Solana Mainnet',
      confirmations: 4,
      avgTime: '10-30 seconds',
      fees: 'Very Low'
    }
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        {/* Header */}
        <Box textAlign="center" sx={{ mb: 6 }}>
          <CurrencyBitcoin sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h3" gutterBottom>
            Cryptocurrency Payment System
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            Complete implementation guide for processing fee payments
          </Typography>
          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrow />}
              onClick={() => navigate('/payments')}
            >
              Try Live Demo
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<School />}
            >
              Learn More
            </Button>
          </Box>
        </Box>

        {/* Feature Overview */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {cryptoFeatures.map((feature, index) => (
            <Grid item xs={12} md={3} key={index}>
              <Card sx={{ height: '100%', textAlign: 'center' }}>
                <CardContent>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Main Content Tabs */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange}>
              <Tab icon={<Timeline />} label="Implementation Flow" />
              <Tab icon={<Api />} label="API Documentation" />
              <Tab icon={<Code />} label="Code Examples" />
              <Tab icon={<CurrencyBitcoin />} label="Supported Cryptos" />
            </Tabs>
          </Box>

          {/* Implementation Flow Tab */}
          <TabPanel value={tabValue} index={0}>
            <Typography variant="h5" gutterBottom>
              Step-by-Step Implementation
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Follow this complete workflow to implement cryptocurrency payments for processing fees
            </Typography>

            <Stepper activeStep={demoStep} orientation="vertical">
              {demoSteps.map((step, index) => (
                <Step key={step.label}>
                  <StepLabel
                    onClick={() => setDemoStep(index)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <Typography variant="h6">{step.label}</Typography>
                  </StepLabel>
                  <StepContent>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {step.description}
                    </Typography>
                    <Paper 
                      elevation={0} 
                      sx={{ 
                        p: 2, 
                        bgcolor: 'grey.50', 
                        border: '1px solid',
                        borderColor: 'grey.200',
                        position: 'relative'
                      }}
                    >
                      <Tooltip title="Copy Code">
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(step.code)}
                          sx={{ position: 'absolute', top: 8, right: 8 }}
                        >
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Typography 
                        component="pre" 
                        variant="body2" 
                        sx={{ 
                          fontFamily: 'monospace',
                          whiteSpace: 'pre-wrap',
                          mb: 0
                        }}
                      >
                        {step.code}
                      </Typography>
                    </Paper>
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="contained"
                        onClick={() => setDemoStep(index + 1)}
                        disabled={index === demoSteps.length - 1}
                      >
                        {index === demoSteps.length - 1 ? 'Complete' : 'Next Step'}
                      </Button>
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </TabPanel>

          {/* API Documentation Tab */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h5" gutterBottom>
              API Endpoints
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Complete API reference for cryptocurrency payment integration
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Alert severity="info" sx={{ mb: 3 }}>
                  All API endpoints require authentication via Bearer token in the Authorization header
                </Alert>
              </Grid>
              
              <Grid item xs={12}>
                <Paper sx={{ p: 3, mb: 2 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    GET /api/processing-fees/my-fees
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    Get all processing fees for the authenticated user
                  </Typography>
                  <Typography variant="subtitle2">Response:</Typography>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', mt: 1 }}>
                    <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace' }}>
{`[
  {
    "id": "fee_123",
    "amount": 5000,
    "status": "pending",
    "dueDate": "2024-01-15T00:00:00Z",
    "application": {
      "id": "app_456",
      "loanAmount": 25000
    }
  }
]`}
                    </Typography>
                  </Paper>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Paper sx={{ p: 3, mb: 2 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    POST /api/processing-fees/:feeId/create-crypto-payment
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    Create a new cryptocurrency payment address for a processing fee
                  </Typography>
                  <Typography variant="subtitle2">Request Body:</Typography>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', mt: 1, mb: 2 }}>
                    <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace' }}>
{`{
  "cryptocurrency": "bitcoin"
}`}
                    </Typography>
                  </Paper>
                  <Typography variant="subtitle2">Response:</Typography>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', mt: 1 }}>
                    <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace' }}>
{`{
  "paymentAddress": "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  "qrCode": "data:image/png;base64,iVBOR...",
  "cryptoAmount": "0.15678432",
  "usdAmount": 5000,
  "expiresAt": "2024-01-10T12:00:00Z"
}`}
                    </Typography>
                  </Paper>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    POST /api/processing-fees/:feeId/verify-crypto-payment
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    Verify a cryptocurrency payment using transaction hash
                  </Typography>
                  <Typography variant="subtitle2">Request Body:</Typography>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', mt: 1, mb: 2 }}>
                    <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace' }}>
{`{
  "transactionHash": "a1b2c3d4e5f6..."
}`}
                    </Typography>
                  </Paper>
                  <Typography variant="subtitle2">Response:</Typography>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', mt: 1 }}>
                    <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace' }}>
{`{
  "verified": true,
  "confirmations": 3,
  "transactionHash": "a1b2c3d4e5f6...",
  "blockHeight": 815234
}`}
                    </Typography>
                  </Paper>
                </Paper>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Code Examples Tab */}
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h5" gutterBottom>
              Integration Code Examples
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Ready-to-use code snippets for implementing crypto payments
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6">React Component Integration</Typography>
                <IconButton onClick={() => copyToClipboard(`import CryptoPaymentComponent from './components/payments/CryptoPaymentComponent';

function PaymentPage() {
  const { feeId } = useParams();

  const handlePaymentComplete = () => {
    // Payment successful - redirect to success page
    navigate('/dashboard?payment=success');
  };

  const handlePaymentCancel = () => {
    // Payment cancelled - return to dashboard
    navigate('/dashboard');
  };

  return (
    <CryptoPaymentComponent 
      feeId={feeId}
      onPaymentComplete={handlePaymentComplete}
      onPaymentCancel={handlePaymentCancel}
    />
  );
}`)}>
                  <ContentCopy />
                </IconButton>
              </Box>
              <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
{`import CryptoPaymentComponent from './components/payments/CryptoPaymentComponent';

function PaymentPage() {
  const { feeId } = useParams();

  const handlePaymentComplete = () => {
    // Payment successful - redirect to success page
    navigate('/dashboard?payment=success');
  };

  const handlePaymentCancel = () => {
    // Payment cancelled - return to dashboard
    navigate('/dashboard');
  };

  return (
    <CryptoPaymentComponent 
      feeId={feeId}
      onPaymentComplete={handlePaymentComplete}
      onPaymentCancel={handlePaymentCancel}
    />
  );
}`}
                </Typography>
              </Paper>
            </Paper>

            <Paper sx={{ p: 3, mb: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6">Service Layer Usage</Typography>
                <IconButton onClick={() => copyToClipboard(`import CryptoPaymentService from '../services/CryptoPaymentService';

// Get user's processing fees
const fees = await CryptoPaymentService.getUserProcessingFees();

// Create crypto payment
const payment = await CryptoPaymentService.createCryptoPayment(
  feeId,
  'bitcoin'
);

// Verify payment
const verification = await CryptoPaymentService.verifyCryptoPayment(
  feeId,
  transactionHash
);

// Monitor payment with real-time updates
await CryptoPaymentService.monitorPayment(
  feeId,
  transactionHash,
  (verification) => {
    console.log('Payment update:', verification);
  }
);`)}>
                  <ContentCopy />
                </IconButton>
              </Box>
              <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
{`import CryptoPaymentService from '../services/CryptoPaymentService';

// Get user's processing fees
const fees = await CryptoPaymentService.getUserProcessingFees();

// Create crypto payment
const payment = await CryptoPaymentService.createCryptoPayment(
  feeId,
  'bitcoin'
);

// Verify payment
const verification = await CryptoPaymentService.verifyCryptoPayment(
  feeId,
  transactionHash
);

// Monitor payment with real-time updates
await CryptoPaymentService.monitorPayment(
  feeId,
  transactionHash,
  (verification) => {
    console.log('Payment update:', verification);
  }
);`}
                </Typography>
              </Paper>
            </Paper>
          </TabPanel>

          {/* Supported Cryptos Tab */}
          <TabPanel value={tabValue} index={3}>
            <Typography variant="h5" gutterBottom>
              Supported Cryptocurrencies
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Complete details for all supported cryptocurrency networks
            </Typography>

            <Grid container spacing={3}>
              {supportedCryptos.map((crypto, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" gap={2} sx={{ mb: 2 }}>
                        <Typography variant="h4">
                          {crypto.symbol === 'BTC' && '₿'}
                          {crypto.symbol === 'ETH' && 'Ξ'}
                          {crypto.symbol === 'USDT' && '₮'}
                          {crypto.symbol === 'SOL' && '◎'}
                        </Typography>
                        <Box>
                          <Typography variant="h6">{crypto.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {crypto.symbol}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Network
                          </Typography>
                          <Typography variant="body1">
                            {crypto.network}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Confirmations
                          </Typography>
                          <Typography variant="body1">
                            {crypto.confirmations}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Avg. Time
                          </Typography>
                          <Typography variant="body1">
                            {crypto.avgTime}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Network Fees
                          </Typography>
                          <Chip 
                            label={crypto.fees} 
                            size="small"
                            color={
                              crypto.fees.includes('Low') ? 'success' :
                              crypto.fees.includes('Medium') ? 'warning' : 'error'
                            }
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Note:</strong> All cryptocurrencies are processed on their respective mainnet networks. 
                Testnet transactions are not supported. Real-time price conversion is performed using CoinGecko API.
              </Typography>
            </Alert>
          </TabPanel>
        </Card>

        {/* Quick Actions */}
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid item>
                <Button
                  variant="contained"
                  startIcon={<PlayArrow />}
                  onClick={() => navigate('/payments')}
                >
                  View Payment Dashboard
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant="outlined"
                  startIcon={<Code />}
                  onClick={() => setTabValue(2)}
                >
                  View Code Examples
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant="outlined"
                  startIcon={<Api />}
                  onClick={() => setTabValue(1)}
                >
                  API Documentation
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default CryptoPaymentDemoPage;