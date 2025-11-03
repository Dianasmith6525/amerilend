import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  MenuItem,
  Card,
  CardContent,
  Box,
  Chip,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import {
  AccountBalanceWallet,
  Security,
  TrendingUp,
  MonetizationOn
} from '@mui/icons-material';
import axios from 'axios';

// Extend Window interface for ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

interface LoanTerms {
  loanAmount: number;
  interestRate: number;
  term: number;
  monthlyPayment: string;
  totalInterest: string;
  collateralRequired: number;
  ltvRatio: string;
  liquidationThreshold: string;
  specialTerms: string[];
}

interface LoanProduct {
  name: string;
  description: string;
  baseRate: number;
  maxLTV: number;
  minAmount: number;
  features: string[];
}

const Web3LoanApplicationPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loanProducts, setLoanProducts] = useState<LoanProduct[]>([]);
  const [walletConnected, setWalletConnected] = useState(false);
  const [formData, setFormData] = useState({
    loanType: '',
    requestedAmount: '',
    loanPurpose: '',
    term: 12,
    cryptoCollateralType: '',
    walletAddress: '',
    cryptoCollateralValue: '',
    cryptoCollateralAmount: '',
    blockchainNetwork: '',
    defiProtocol: '',
    smartContractAddress: ''
  });
  const [loanTerms, setLoanTerms] = useState<LoanTerms | null>(null);
  const [errors, setErrors] = useState<{general?: string}>({});

  const steps = [
    'Choose Loan Product',
    'Connect Wallet & Collateral',
    'Review Terms',
    'Submit Application'
  ];

  const loanTypes = [
    { value: 'crypto_backed', label: 'Crypto-Backed Loan', icon: '₿' },
    { value: 'bitcoin_loan', label: 'Bitcoin Loan', icon: '₿' },
    { value: 'defi_yield', label: 'DeFi Yield Loan', icon: '🌾' },
    { value: 'nft_collateral', label: 'NFT Collateral Loan', icon: '🖼️' },
    { value: 'stablecoin_loan', label: 'Stablecoin Loan', icon: '💵' },
    { value: 'web3_business', label: 'Web3 Business Loan', icon: '🏢' }
  ];

  const blockchainNetworks = [
    { value: 'bitcoin', label: 'Bitcoin' },
    { value: 'ethereum', label: 'Ethereum' },
    { value: 'binance_smart_chain', label: 'Binance Smart Chain' },
    { value: 'polygon', label: 'Polygon' },
    { value: 'solana', label: 'Solana' },
    { value: 'avalanche', label: 'Avalanche' }
  ];

  const collateralTypes = [
    { value: 'bitcoin', label: 'Bitcoin (BTC)' },
    { value: 'ethereum', label: 'Ethereum (ETH)' },
    { value: 'stablecoin', label: 'Stablecoins (USDC/USDT)' },
    { value: 'nft', label: 'NFTs' },
    { value: 'defi_tokens', label: 'DeFi Tokens' },
    { value: 'altcoins', label: 'Altcoins' }
  ];

  useEffect(() => {
    fetchCryptoPrices();
    fetchLoanProducts();
  }, []);

  const fetchCryptoPrices = async () => {
    try {
      const response = await axios.get('/api/web3/crypto-prices');
      if (response.data.success) {
        // TODO: Handle crypto prices when feature is implemented
        console.log('Crypto prices fetched:', response.data.data);
      }
    } catch (error) {
      console.error('Error fetching crypto prices:', error);
    }
  };

  const fetchLoanProducts = async () => {
    try {
      const response = await axios.get('/api/web3/loan-products');
      if (response.data.success) {
        setLoanProducts(response.data.products);
      }
    } catch (error) {
      console.error('Error fetching loan products:', error);
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });
        setFormData(prev => ({
          ...prev,
          walletAddress: accounts[0],
          blockchainNetwork: 'ethereum'
        }));
        setWalletConnected(true);
      } catch (error) {
        console.error('Error connecting wallet:', error);
      }
    } else {
      alert('Please install MetaMask or another Web3 wallet');
    }
  };

  const calculateLoanTerms = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/web3/calculate-terms', {
        loanType: formData.loanType,
        amount: parseFloat(formData.requestedAmount),
        collateralType: formData.cryptoCollateralType,
        collateralValue: parseFloat(formData.cryptoCollateralValue),
        term: formData.term,
        walletAddress: formData.walletAddress,
        network: formData.blockchainNetwork
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.data.success) {
        setLoanTerms(response.data.loanTerms);
        setActiveStep(2);
      }
    } catch (error: any) {
      setErrors({ general: error.response?.data?.message || 'Error calculating loan terms' });
    } finally {
      setLoading(false);
    }
  };

  const submitApplication = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/web3/apply', formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.data.success) {
        setActiveStep(3);
        // Handle successful submission
      }
    } catch (error: any) {
      setErrors({ general: error.response?.data?.message || 'Error submitting application' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h5" gutterBottom>
                Choose Your Web3 Loan Product
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                Select the loan product that best fits your needs
              </Typography>
            </Grid>
            
            {Object.entries(loanProducts).map(([key, product]) => (
              <Grid item xs={12} md={6} key={key}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    border: formData.loanType === key ? 2 : 1,
                    borderColor: formData.loanType === key ? 'primary.main' : 'divider'
                  }}
                  onClick={() => handleInputChange('loanType', key)}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={1}>
                      <Typography variant="h4" sx={{ mr: 1 }}>
                        {loanTypes.find(t => t.value === key)?.icon}
                      </Typography>
                      <Typography variant="h6">
                        {product.name}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary" paragraph>
                      {product.description}
                    </Typography>
                    <Box display="flex" gap={1} mb={2}>
                      <Chip size="small" label={`${product.baseRate}% APR`} color="primary" />
                      <Chip size="small" label={`Up to ${product.maxLTV}% LTV`} />
                      <Chip size="small" label={`$${product.minAmount.toLocaleString()}+`} />
                    </Box>
                    <Typography variant="caption" display="block">
                      Features: {product.features.slice(0, 2).join(', ')}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={() => setActiveStep(1)}
                disabled={!formData.loanType}
                fullWidth
                size="large"
              >
                Continue to Wallet Connection
              </Button>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h5" gutterBottom>
                Connect Wallet & Set Collateral
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <AccountBalanceWallet sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Connect Your Wallet
                </Typography>
                {walletConnected ? (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    Wallet Connected: {formData.walletAddress?.slice(0, 6)}...{formData.walletAddress?.slice(-4)}
                  </Alert>
                ) : (
                  <Button
                    variant="contained"
                    onClick={connectWallet}
                    startIcon={<AccountBalanceWallet />}
                    sx={{ mb: 2 }}
                  >
                    Connect MetaMask
                  </Button>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Loan Amount (USD)"
                type="number"
                value={formData.requestedAmount}
                onChange={(e) => handleInputChange('requestedAmount', e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>
                }}
                margin="normal"
              />

              <FormControl fullWidth margin="normal">
                <InputLabel>Collateral Type</InputLabel>
                <Select
                  value={formData.cryptoCollateralType}
                  onChange={(e) => handleInputChange('cryptoCollateralType', e.target.value)}
                  label="Collateral Type"
                >
                  {collateralTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Collateral Value (USD)"
                type="number"
                value={formData.cryptoCollateralValue}
                onChange={(e) => handleInputChange('cryptoCollateralValue', e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>
                }}
                margin="normal"
              />

              <FormControl fullWidth margin="normal">
                <InputLabel>Blockchain Network</InputLabel>
                <Select
                  value={formData.blockchainNetwork}
                  onChange={(e) => handleInputChange('blockchainNetwork', e.target.value)}
                  label="Blockchain Network"
                >
                  {blockchainNetworks.map(network => (
                    <MenuItem key={network.value} value={network.value}>
                      {network.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Loan Purpose"
                multiline
                rows={3}
                value={formData.loanPurpose}
                onChange={(e) => handleInputChange('loanPurpose', e.target.value)}
                placeholder="Describe how you plan to use this loan..."
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={calculateLoanTerms}
                disabled={!formData.requestedAmount || !formData.cryptoCollateralType || !formData.cryptoCollateralValue || loading}
                fullWidth
                size="large"
                startIcon={loading ? <CircularProgress size={20} /> : <TrendingUp />}
              >
                {loading ? 'Calculating Terms...' : 'Calculate Loan Terms'}
              </Button>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h5" gutterBottom>
                Review Your Loan Terms
              </Typography>
            </Grid>

            {loanTerms && (
              <>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Loan Details
                    </Typography>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Loan Amount:</Typography>
                      <Typography fontWeight="bold">${loanTerms.loanAmount.toLocaleString()}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Interest Rate:</Typography>
                      <Typography fontWeight="bold">{loanTerms.interestRate}% APR</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Term:</Typography>
                      <Typography fontWeight="bold">{loanTerms.term} months</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Monthly Payment:</Typography>
                      <Typography fontWeight="bold">${loanTerms.monthlyPayment}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography>Total Interest:</Typography>
                      <Typography fontWeight="bold">${loanTerms.totalInterest}</Typography>
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Collateral Details
                    </Typography>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Collateral Required:</Typography>
                      <Typography fontWeight="bold">${loanTerms.collateralRequired.toLocaleString()}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Loan-to-Value Ratio:</Typography>
                      <Typography fontWeight="bold">{loanTerms.ltvRatio}%</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography>Liquidation Threshold:</Typography>
                      <Typography fontWeight="bold">{loanTerms.liquidationThreshold}%</Typography>
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Special Terms & Features
                    </Typography>
                    {loanTerms.specialTerms.map((term, index) => (
                      <Typography key={index} variant="body2" sx={{ mb: 1 }}>
                        • {term}
                      </Typography>
                    ))}
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    onClick={submitApplication}
                    disabled={loading}
                    fullWidth
                    size="large"
                    startIcon={loading ? <CircularProgress size={20} /> : <Security />}
                  >
                    {loading ? 'Submitting Application...' : 'Submit Loan Application'}
                  </Button>
                </Grid>
              </>
            )}
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3} textAlign="center">
            <Grid item xs={12}>
              <MonetizationOn sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              <Typography variant="h4" gutterBottom color="success.main">
                Application Submitted Successfully!
              </Typography>
              <Typography variant="h6" color="textSecondary" paragraph>
                Your Web3 loan application has been received and is under review.
              </Typography>
              
              <Alert severity="info" sx={{ mt: 3, textAlign: 'left' }}>
                <Typography variant="h6" gutterBottom>Next Steps:</Typography>
                <Typography variant="body2" component="div">
                  1. We will verify your crypto collateral<br/>
                  2. Smart contract will be deployed upon approval<br/>
                  3. Funds will be released after collateral confirmation<br/>
                  4. You'll receive email updates throughout the process
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom textAlign="center">
        Web3 & Crypto Loans
      </Typography>
      <Typography variant="h6" color="textSecondary" textAlign="center" paragraph>
        Unlock liquidity from your crypto assets with innovative Web3 loan products
      </Typography>

      <Box sx={{ mb: 4 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      {errors.general && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errors.general}
        </Alert>
      )}

      <Paper sx={{ p: 4 }}>
        {renderStepContent()}
      </Paper>
    </Container>
  );
};

export default Web3LoanApplicationPage;