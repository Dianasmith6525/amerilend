import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  CircularProgress
} from '@mui/material';
import {
  CreditCard,
  CurrencyBitcoin,
  CheckCircle,
  Warning,
  Schedule
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import CryptoPaymentComponent from '../../components/payments/CryptoPaymentComponent';
import CryptoPaymentService from '../../services/CryptoPaymentService';

interface ProcessingFee {
  id: string;
  amount: number;
  status: string;
  dueDate: string;
  paymentMethod?: string;
  paidAt?: string;
  application: {
    id: string;
    loanAmount: number;
    status: string;
  };
}

const ProcessingFeePage: React.FC = () => {
  const { feeId } = useParams<{ feeId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [processingFee, setProcessingFee] = useState<ProcessingFee | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [error, setError] = useState<string>('');

  const paymentMethods = [
    {
      id: 'crypto',
      name: 'Cryptocurrency',
      icon: <CurrencyBitcoin />,
      description: 'Pay with Bitcoin, Ethereum, USDT, or Solana',
      benefits: ['Lower fees', 'Fast processing', 'Private', 'Global'],
      recommended: true
    },
    {
      id: 'credit_card',
      name: 'Credit/Debit Card',
      icon: <CreditCard />,
      description: 'Pay with Visa, Mastercard, or American Express',
      benefits: ['Instant processing', 'Familiar', 'Secure', 'Refundable'],
      recommended: false
    }
  ];

  const loadProcessingFee = React.useCallback(async () => {
    try {
      setLoading(true);
      // Get user's processing fees and find the specific one
      const fees = await CryptoPaymentService.getUserProcessingFees();
      const fee = fees.find(f => f.id === feeId);
      
      if (!fee) {
        setError('Processing fee not found');
        return;
      }
      
      setProcessingFee(fee);
    } catch (error) {
      setError('Failed to load processing fee details');
    } finally {
      setLoading(false);
    }
  }, [feeId]);

  useEffect(() => {
    if (feeId) {
      loadProcessingFee();
    }
  }, [feeId, loadProcessingFee]);

  const handlePaymentMethodSelect = (methodId: string) => {
    setSelectedPaymentMethod(methodId);
    setShowPaymentDialog(true);
  };

  const handlePaymentComplete = () => {
    setShowPaymentDialog(false);
    loadProcessingFee(); // Refresh the fee status
    // Show success message or redirect
    navigate('/dashboard?payment=success');
  };

  const handlePaymentCancel = () => {
    setShowPaymentDialog(false);
    setSelectedPaymentMethod('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'expired': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle />;
      case 'pending': return <Schedule />;
      case 'expired': return <Warning />;
      default: return null;
    }
  };

  const isExpired = processingFee?.dueDate && new Date() > new Date(processingFee.dueDate);
  const canPay = processingFee?.status === 'pending' && !isExpired;

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error || !processingFee) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 3 }}>
          {error || 'Processing fee not found'}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Processing Fee Payment
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Complete your processing fee payment to proceed with loan funding
          </Typography>
        </Box>

        {/* Processing Fee Details */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Fee Details
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Processing Fee Amount
                  </Typography>
                  <Typography variant="h4" color="primary">
                    ${processingFee.amount.toLocaleString()}
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Loan Amount
                  </Typography>
                  <Typography variant="h6">
                    ${processingFee.application.loanAmount.toLocaleString()}
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Due Date
                  </Typography>
                  <Typography variant="body1">
                    {new Date(processingFee.dueDate).toLocaleDateString()}
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Payment Status
                </Typography>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 2 }}>
                  {getStatusIcon(processingFee.status)}
                  <Chip 
                    label={processingFee.status.toUpperCase()} 
                    color={getStatusColor(processingFee.status)}
                    variant="filled"
                  />
                </Box>
                
                {processingFee.status === 'paid' && (
                  <Alert severity="success">
                    <Typography variant="body2">
                      Payment completed on {new Date(processingFee.paidAt!).toLocaleDateString()}
                      <br />
                      Method: {processingFee.paymentMethod?.toUpperCase()}
                    </Typography>
                  </Alert>
                )}
                
                {processingFee.status === 'pending' && isExpired && (
                  <Alert severity="error">
                    <Typography variant="body2">
                      This processing fee has expired. Please contact support for assistance.
                    </Typography>
                  </Alert>
                )}
                
                {processingFee.status === 'pending' && !isExpired && (
                  <Alert severity="info">
                    <Typography variant="body2">
                      Your loan funding is on hold until this processing fee is paid.
                      Payment must be completed by {new Date(processingFee.dueDate).toLocaleDateString()}.
                    </Typography>
                  </Alert>
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        {canPay && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Choose Payment Method
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Select your preferred payment method to complete the processing fee
              </Typography>
              
              <Grid container spacing={3}>
                {paymentMethods.map((method) => (
                  <Grid item xs={12} md={6} key={method.id}>
                    <Card 
                      sx={{ 
                        cursor: 'pointer',
                        border: '2px solid transparent',
                        position: 'relative',
                        '&:hover': {
                          border: '2px solid primary.main',
                          transform: 'translateY(-2px)'
                        },
                        transition: 'all 0.2s'
                      }}
                      onClick={() => handlePaymentMethodSelect(method.id)}
                    >
                      {method.recommended && (
                        <Chip 
                          label="Recommended" 
                          color="primary" 
                          size="small"
                          sx={{ 
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            zIndex: 1
                          }}
                        />
                      )}
                      <CardContent>
                        <Box display="flex" alignItems="center" gap={2} sx={{ mb: 2 }}>
                          {method.icon}
                          <Typography variant="h6">
                            {method.name}
                          </Typography>
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {method.description}
                        </Typography>
                        
                        <Box>
                          <Typography variant="subtitle2" sx={{ mb: 1 }}>
                            Benefits:
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={0.5}>
                            {method.benefits.map((benefit) => (
                              <Chip 
                                key={benefit}
                                label={benefit} 
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Important Notes */}
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Important Information
            </Typography>
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Mandatory Processing Fee:</strong> This 20% processing fee is required before your loan can be funded. 
                No funds will be disbursed until this payment is completed.
              </Typography>
            </Alert>
            <Box component="ul" sx={{ mt: 2, pl: 2 }}>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Processing fees are non-refundable once paid
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Payment must be completed within 7 days of loan approval
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Cryptocurrency payments are monitored automatically for confirmation
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                You will receive SMS confirmation once payment is verified
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Payment Dialog */}
        <Dialog 
          open={showPaymentDialog} 
          onClose={handlePaymentCancel}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            Complete Payment - ${processingFee.amount.toLocaleString()}
          </DialogTitle>
          <DialogContent>
            {selectedPaymentMethod === 'crypto' && feeId && (
              <CryptoPaymentComponent 
                feeId={feeId}
                onPaymentComplete={handlePaymentComplete}
                onPaymentCancel={handlePaymentCancel}
              />
            )}
            {selectedPaymentMethod === 'credit_card' && (
              <Alert severity="info">
                <Typography>
                  Credit card payment integration coming soon. Please use cryptocurrency payment for now.
                </Typography>
              </Alert>
            )}
          </DialogContent>
        </Dialog>
      </Box>
    </Container>
  );
};

export default ProcessingFeePage;