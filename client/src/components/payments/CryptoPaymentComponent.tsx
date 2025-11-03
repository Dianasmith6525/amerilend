import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Divider,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  Link,
  TextField
} from '@mui/material';
import {
  ContentCopy,
  CheckCircle,
  Schedule,
  Launch,
  Refresh
} from '@mui/icons-material';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import CryptoPaymentService, { 
  PaymentMethodsResponse, 
  CryptoPaymentDetails,
  CryptoPaymentVerification 
} from '../../services/CryptoPaymentService';

interface CryptoPaymentComponentProps {
  feeId: string;
  onPaymentComplete?: () => void;
  onPaymentCancel?: () => void;
}

const CryptoPaymentComponent: React.FC<CryptoPaymentComponentProps> = ({
  feeId,
  onPaymentComplete,
  onPaymentCancel
}) => {
  const [loading, setLoading] = useState(true);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodsResponse | null>(null);
  const [selectedCrypto, setSelectedCrypto] = useState<string>('');
  const [paymentDetails, setPaymentDetails] = useState<CryptoPaymentDetails | null>(null);
  const [transactionHash, setTransactionHash] = useState('');
  const [verification, setVerification] = useState<CryptoPaymentVerification | null>(null);
  const [monitoring, setMonitoring] = useState(false);
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState<string>('');
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    'Choose Cryptocurrency',
    'Send Payment',
    'Wait for Confirmation',
    'Payment Complete'
  ];

  const loadPaymentMethods = useCallback(async () => {
    try {
      setLoading(true);
      const methods = await CryptoPaymentService.getPaymentMethods(feeId);
      setPaymentMethods(methods);
    } catch (error) {
      setError('Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  }, [feeId]);

  useEffect(() => {
    loadPaymentMethods();
  }, [loadPaymentMethods]);

  const selectCryptocurrency = async (crypto: string) => {
    try {
      setLoading(true);
      setSelectedCrypto(crypto);
      const details = await CryptoPaymentService.createCryptoPayment(feeId, crypto);
      setPaymentDetails(details);
      setCurrentStep(1);
    } catch (error) {
      setError('Failed to create cryptocurrency payment');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    const success = await CryptoPaymentService.copyToClipboard(text);
    if (success) {
      setCopied(type);
      setTimeout(() => setCopied(''), 2000);
    }
  };

  const submitTransaction = async () => {
    if (!transactionHash.trim()) {
      setError('Please enter a transaction hash');
      return;
    }

    try {
      setLoading(true);
      setMonitoring(true);
      setCurrentStep(2);
      
      // Start monitoring the payment
      await CryptoPaymentService.monitorPayment(
        feeId,
        transactionHash,
        (update) => {
          setVerification(update);
          if (update.verified) {
            setCurrentStep(3);
            setMonitoring(false);
            if (onPaymentComplete) {
              onPaymentComplete();
            }
          }
        }
      );
    } catch (error) {
      setError('Payment verification failed');
      setMonitoring(false);
    } finally {
      setLoading(false);
    }
  };

  const refreshStatus = async () => {
    if (!transactionHash) return;
    
    try {
      const update = await CryptoPaymentService.verifyCryptoPayment(feeId, transactionHash);
      setVerification(update);
    } catch (error) {
      setError('Failed to refresh payment status');
    }
  };

  const getCryptoIcon = (crypto: string) => {
    const icons = {
      bitcoin: '₿',
      ethereum: 'Ξ',
      usdt: '₮',
      solana: '◎'
    };
    return icons[crypto as keyof typeof icons] || '🪙';
  };

  const getCryptoColor = (crypto: string) => {
    const colors = {
      bitcoin: '#f7931a',
      ethereum: '#627eea',
      usdt: '#26a17b',
      solana: '#9945ff'
    };
    return colors[crypto as keyof typeof colors] || '#666';
  };

  if (loading && !paymentMethods) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" action={
        <Button color="inherit" size="small" onClick={loadPaymentMethods}>
          Retry
        </Button>
      }>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Stepper */}
      <Stepper activeStep={currentStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Step 0: Choose Cryptocurrency */}
      {currentStep === 0 && paymentMethods && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Choose Your Cryptocurrency
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Processing Fee: ${paymentMethods.processingFee.amount} USD
          </Typography>

          <Grid container spacing={2}>
            {Object.entries(paymentMethods.paymentMethods.cryptocurrency).map(([crypto, details]) => (
              details.available && (
                <Grid item xs={12} sm={6} md={3} key={crypto}>
                  <Card 
                    sx={{ 
                      cursor: 'pointer',
                      border: '2px solid transparent',
                      '&:hover': {
                        border: `2px solid ${getCryptoColor(crypto)}`,
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.2s'
                    }}
                    onClick={() => selectCryptocurrency(crypto)}
                  >
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography 
                        variant="h3" 
                        sx={{ color: getCryptoColor(crypto), mb: 1 }}
                      >
                        {getCryptoIcon(crypto)}
                      </Typography>
                      <Typography variant="h6" gutterBottom>
                        {details.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {CryptoPaymentService.formatCryptoAmount(details.amount, crypto)} {details.symbol}
                      </Typography>
                      <Typography variant="caption" display="block">
                        ≈ ${details.price.toLocaleString()} per {details.symbol}
                      </Typography>
                      <Chip 
                        label={details.network} 
                        size="small" 
                        sx={{ mt: 1 }}
                        color="primary"
                        variant="outlined"
                      />
                    </CardContent>
                  </Card>
                </Grid>
              )
            ))}
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              💡 <strong>Recommendations:</strong> Bitcoin for privacy, USDT for stable value, Solana for low fees
            </Typography>
          </Box>
        </Box>
      )}

      {/* Step 1: Send Payment */}
      {currentStep === 1 && paymentDetails && (
        <Box>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="subtitle2">
              Send exactly {CryptoPaymentService.formatCryptoAmount(paymentDetails.cryptoAmount, selectedCrypto)} {selectedCrypto.toUpperCase()} to complete your payment
            </Typography>
          </Alert>

          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Payment Details
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Amount
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="h5">
                        {CryptoPaymentService.formatCryptoAmount(paymentDetails.cryptoAmount, selectedCrypto)} {selectedCrypto.toUpperCase()}
                      </Typography>
                      <IconButton 
                        size="small" 
                        onClick={() => copyToClipboard(paymentDetails.cryptoAmount.toString(), 'amount')}
                      >
                        <ContentCopy fontSize="small" />
                      </IconButton>
                      {copied === 'amount' && <Chip label="Copied!" size="small" color="success" />}
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Payment Address
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          wordBreak: 'break-all',
                          fontFamily: 'monospace',
                          backgroundColor: '#f5f5f5',
                          padding: 1,
                          borderRadius: 1
                        }}
                      >
                        {paymentDetails.paymentAddress}
                      </Typography>
                      <IconButton 
                        onClick={() => copyToClipboard(paymentDetails.paymentAddress, 'address')}
                      >
                        <ContentCopy />
                      </IconButton>
                      {copied === 'address' && <Chip label="Copied!" size="small" color="success" />}
                    </Box>
                  </Box>

                  {paymentDetails.memo && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Memo/Tag (Optional but Recommended)
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontFamily: 'monospace',
                            backgroundColor: '#f5f5f5',
                            padding: 1,
                            borderRadius: 1
                          }}
                        >
                          {paymentDetails.memo}
                        </Typography>
                        <IconButton 
                          onClick={() => copyToClipboard(paymentDetails.memo!, 'memo')}
                        >
                          <ContentCopy />
                        </IconButton>
                        {copied === 'memo' && <Chip label="Copied!" size="small" color="success" />}
                      </Box>
                    </Box>
                  )}

                  <Alert severity="warning" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      ⚠️ Send the exact amount. Any difference may delay processing or require manual review.
                    </Typography>
                  </Alert>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom>
                    QR Code
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <QRCode 
                      value={paymentDetails.qrCode} 
                      size={200}
                      style={{ maxWidth: '100%', height: 'auto' }}
                    />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Scan with your wallet app
                  </Typography>
                </CardContent>
              </Card>

              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Submit Transaction
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    After sending the payment, paste your transaction hash here:
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="Transaction Hash / TXID"
                    value={transactionHash}
                    onChange={(e) => setTransactionHash(e.target.value)}
                    variant="outlined"
                    sx={{ 
                      mb: 2,
                      '& input': { fontFamily: 'monospace' }
                    }}
                  />
                  <Button 
                    fullWidth 
                    variant="contained" 
                    onClick={submitTransaction}
                    disabled={!transactionHash.trim() || loading}
                  >
                    {loading ? <CircularProgress size={20} /> : 'Verify Payment'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Step 2: Wait for Confirmation */}
      {currentStep === 2 && verification && (
        <Box>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Waiting for Blockchain Confirmation
              </Typography>
              
              {monitoring ? (
                <Box sx={{ mb: 3 }}>
                  <CircularProgress size={60} />
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Monitoring blockchain for your transaction...
                  </Typography>
                </Box>
              ) : (
                <Schedule sx={{ fontSize: 60, color: 'warning.main', mb: 2 }} />
              )}

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1">
                  Confirmations: {verification.confirmations} / 3
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(verification.confirmations / 3) * 100} 
                  sx={{ mt: 1, height: 8, borderRadius: 4 }}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Transaction Hash:
                </Typography>
                <Link 
                  href={CryptoPaymentService.getBlockchainExplorerUrl(selectedCrypto, transactionHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
                >
                  {transactionHash.substring(0, 20)}...{transactionHash.substring(transactionHash.length - 20)}
                  <Launch fontSize="small" sx={{ ml: 0.5 }} />
                </Link>
              </Box>

              <Button 
                variant="outlined" 
                onClick={refreshStatus}
                startIcon={<Refresh />}
                sx={{ mt: 2 }}
              >
                Refresh Status
              </Button>

              {verification.error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {verification.error}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Step 3: Payment Complete */}
      {currentStep === 3 && verification?.verified && (
        <Box>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom color="success.main">
                Payment Confirmed!
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Your processing fee has been paid successfully. Your loan application will now proceed to funding.
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  Final Confirmations: {verification.confirmations}
                </Typography>
                <Link 
                  href={CryptoPaymentService.getBlockchainExplorerUrl(selectedCrypto, transactionHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ fontFamily: 'monospace' }}
                >
                  View on Blockchain Explorer
                  <Launch fontSize="small" sx={{ ml: 0.5 }} />
                </Link>
              </Box>

              <Button 
                variant="contained" 
                size="large"
                onClick={onPaymentComplete}
              >
                Continue to Dashboard
              </Button>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Cancel Button */}
      {currentStep < 3 && (
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Button 
            variant="outlined" 
            onClick={onPaymentCancel}
            disabled={monitoring}
          >
            Cancel Payment
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default CryptoPaymentComponent;