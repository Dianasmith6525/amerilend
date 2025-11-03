import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Alert,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalanceWallet,
  Security,
  Warning,
  Refresh,
  Launch
} from '@mui/icons-material';
import axios from 'axios';

const Web3LoanDashboard = () => {
  const [cryptoPrices, setCryptoPrices] = useState<Record<string, { 
    usd: number; 
    usd_24h_change?: number;
    usd_market_cap?: number;
    usd_24h_vol?: number;
  }>>({});
  const [web3Loans, setWeb3Loans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [priceLoading, setPriceLoading] = useState(false);

  useEffect(() => {
    fetchWeb3Loans();
    fetchCryptoPrices();
    
    // Set up price refresh interval
    const priceInterval = setInterval(fetchCryptoPrices, 30000); // Every 30 seconds
    return () => clearInterval(priceInterval);
  }, []);

  const fetchWeb3Loans = async () => {
    try {
      const response = await axios.get('/api/loans/applications', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Filter for Web3 loans
      const web3LoanTypes = [
        'crypto_backed', 'bitcoin_loan', 'defi_yield', 
        'nft_collateral', 'stablecoin_loan', 'web3_business'
      ];
      
      const web3LoansData = response.data.filter((loan: any) =>
        web3LoanTypes.includes(loan.loanType)
      );      setWeb3Loans(web3LoansData);
    } catch (error) {
      console.error('Error fetching Web3 loans:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCryptoPrices = async () => {
    setPriceLoading(true);
    try {
      const response = await axios.get('/api/web3/crypto-prices');
      if (response.data.success) {
        setCryptoPrices(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching crypto prices:', error);
    } finally {
      setPriceLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'funded': return 'primary';
      case 'under_review': return 'warning';
      case 'denied': return 'error';
      default: return 'default';
    }
  };

  const getLTVColor = (ltv: number) => {
    if (ltv < 50) return 'success';
    if (ltv < 70) return 'warning';
    return 'error';
  };

  const calculateCurrentLTV = (loan: any) => {
    if (!loan.cryptoCollateralType || !cryptoPrices[loan.cryptoCollateralType]) {
      return loan.loanToValueRatio || 0;
    }
    
    const currentPrice = cryptoPrices[loan.cryptoCollateralType].usd;
    const currentCollateralValue = loan.cryptoCollateralAmount * currentPrice;
    return (loan.requestedAmount / currentCollateralValue) * 100;
  };

  const CryptoPriceCard = ({ cryptoId, data }: { cryptoId: string, data: any }) => {
    const priceChange = data.usd_24h_change || 0;
    const isPositive = priceChange >= 0;
    
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" component="div">
              {cryptoId.charAt(0).toUpperCase() + cryptoId.slice(1)}
            </Typography>
            <IconButton onClick={fetchCryptoPrices} disabled={priceLoading}>
              <Refresh />
            </IconButton>
          </Box>
          <Typography variant="h4" component="div" color="primary">
            ${data.usd?.toLocaleString()}
          </Typography>
          <Box display="flex" alignItems="center" mt={1}>
            {isPositive ? (
              <TrendingUp color="success" fontSize="small" />
            ) : (
              <TrendingDown color="error" fontSize="small" />
            )}
            <Typography
              variant="body2"
              color={isPositive ? 'success.main' : 'error.main'}
              sx={{ ml: 0.5 }}
            >
              {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  };

  const LoanCard = ({ loan }: { loan: any }) => {
    const currentLTV = calculateCurrentLTV(loan);
    const isAtRisk = currentLTV > 80;
    
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">
              {loan.loanType.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} Loan
            </Typography>
            <Chip 
              label={loan.status.replace(/_/g, ' ')} 
              color={getStatusColor(loan.status)}
              size="small"
            />
          </Box>
          
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="body2" color="textSecondary">
                Loan Amount
              </Typography>
              <Typography variant="h6">
                {formatCurrency(loan.requestedAmount)}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="textSecondary">
                Collateral
              </Typography>
              <Typography variant="h6">
                {loan.cryptoCollateralType?.toUpperCase()}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="textSecondary">
                  Current LTV: {currentLTV.toFixed(1)}%
                </Typography>
                {isAtRisk && (
                  <Tooltip title="Collateral at risk - consider adding more">
                    <Warning color="warning" />
                  </Tooltip>
                )}
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(currentLTV, 100)}
                color={getLTVColor(currentLTV)}
                sx={{ mt: 1 }}
              />
              <Box display="flex" justifyContent="space-between" mt={1}>
                <Typography variant="caption">0%</Typography>
                <Typography variant="caption">
                  Max: {loan.liquidationThreshold || 85}%
                </Typography>
              </Box>
            </Grid>
          </Grid>
          
          {isAtRisk && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Your collateral is approaching liquidation threshold. Consider adding more collateral.
            </Alert>
          )}
          
          <Box display="flex" gap={1} mt={2}>
            <Button size="small" variant="outlined">
              Add Collateral
            </Button>
            <Button size="small" variant="outlined">
              Make Payment
            </Button>
            <Button size="small" variant="outlined" startIcon={<Launch />}>
              View Details
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <LinearProgress sx={{ width: '50%' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Web3 & Crypto Loans Dashboard
      </Typography>
      
      {/* Crypto Prices Section */}
      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
        Live Crypto Prices
        {priceLoading && <LinearProgress sx={{ mt: 1 }} />}
      </Typography>
      
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {Object.entries(cryptoPrices).slice(0, 6).map(([cryptoId, data]) => (
          <Grid item xs={6} md={4} lg={2} key={cryptoId}>
            <CryptoPriceCard cryptoId={cryptoId} data={data} />
          </Grid>
        ))}
      </Grid>

      {/* Active Web3 Loans */}
      <Typography variant="h6" gutterBottom>
        Your Web3 Loans ({web3Loans.length})
      </Typography>
      
      {web3Loans.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <AccountBalanceWallet sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No Web3 Loans Yet
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Start by applying for a crypto-backed loan to unlock liquidity from your digital assets.
            </Typography>
            <Button variant="contained" href="/web3-loans/apply">
              Apply for Web3 Loan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {web3Loans.map((loan) => (
            <Grid item xs={12} md={6} key={loan.id}>
              <LoanCard loan={loan} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Quick Actions */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<AccountBalanceWallet />}
              href="/web3-loans/apply"
            >
              New Web3 Loan
            </Button>
          </Grid>
          <Grid item xs={6} md={3}>
            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<Security />}
            >
              Manage Collateral
            </Button>
          </Grid>
          <Grid item xs={6} md={3}>
            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<TrendingUp />}
            >
              DeFi Opportunities
            </Button>
          </Grid>
          <Grid item xs={6} md={3}>
            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<Refresh />}
              onClick={fetchCryptoPrices}
              disabled={priceLoading}
            >
              Refresh Prices
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Market Summary Table */}
      {Object.keys(cryptoPrices).length > 0 && (
        <Paper sx={{ mt: 4 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Asset</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">24h Change</TableCell>
                  <TableCell align="right">Market Cap</TableCell>
                  <TableCell align="right">Volume (24h)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.entries(cryptoPrices).map(([cryptoId, data]) => (
                  <TableRow key={cryptoId}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {cryptoId.charAt(0).toUpperCase() + cryptoId.slice(1)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      ${data.usd?.toLocaleString()}
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        color={(data.usd_24h_change || 0) >= 0 ? 'success.main' : 'error.main'}
                      >
                        {(data.usd_24h_change || 0) >= 0 ? '+' : ''}{data.usd_24h_change?.toFixed(2) || '0.00'}%
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      ${data.usd_market_cap?.toLocaleString()}
                    </TableCell>
                    <TableCell align="right">
                      ${data.usd_24h_vol?.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
};

export default Web3LoanDashboard;