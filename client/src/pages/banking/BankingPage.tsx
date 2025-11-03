import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Divider,
  Avatar
} from '@mui/material';
import {
  AccountBalance as BankIcon,
  Add as AddIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  SwapHoriz as TransferIcon,
  Savings as SavingsIcon,
  AccountBalanceWallet as CheckingIcon,
  Star as StarIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

interface BankAccount {
  id: string;
  accountType: 'checking' | 'savings' | 'money_market';
  accountNumber: string;
  routingNumber: string;
  bankName: string;
  accountHolderName: string;
  balance: string;
  isActive: boolean;
  isPrimary: boolean;
  verificationStatus: 'pending' | 'verified' | 'failed';
  interestRate: string;
  minimumBalance: string;
  dailyWithdrawalLimit: string;
  createdAt: string;
  updatedAt: string;
}

interface Transaction {
  id: string;
  type: string;
  amount: string;
  description: string;
  balanceAfter: string;
  processedAt: string;
  status: string;
  relatedAccount?: {
    accountNumber: string;
    bankName: string;
  };
}

const BankingPage: React.FC = () => {
  const { user } = useAuth();

  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Dialog states
  const [addAccountOpen, setAddAccountOpen] = useState(false);
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  
  // Form states
  const [transactionType, setTransactionType] = useState<'deposit' | 'withdraw'>('deposit');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionDescription, setTransactionDescription] = useState('');
  
  // Account form states
  const [newAccount, setNewAccount] = useState({
    accountType: 'savings',
    bankName: 'AmeriLend Bank',
    accountHolderName: user ? `${user.firstName} ${user.lastName}` : '',
    routingNumber: '123456789',
    accountNumber: '',
    interestRate: '0.0250'
  });

  // Transfer form states
  const [transferData, setTransferData] = useState({
    toAccountId: '',
    amount: '',
    description: ''
  });

  // UI states
  const [showBalances, setShowBalances] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [totalBalance, setTotalBalance] = useState('0.00');

  const fetchBankAccounts = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/bank-accounts', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setAccounts(response.data.data.accounts);
        setTotalBalance(response.data.data.totalBalance);
        
        // Set first account as selected if none selected
        if (response.data.data.accounts.length > 0 && !selectedAccount) {
          setSelectedAccount(response.data.data.accounts[0]);
          fetchTransactions(response.data.data.accounts[0].id);
        }
      }
    } catch (error: any) {
      console.error('Error fetching bank accounts:', error);
      setError('Failed to load bank accounts');
    }
  }, [selectedAccount]);

  useEffect(() => {
    fetchBankAccounts();
  }, [fetchBankAccounts]);

  const fetchTransactions = async (accountId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/bank-accounts/${accountId}/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setTransactions(response.data.data.transactions);
      }
    } catch (error: any) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handleCreateAccount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/bank-accounts', newAccount, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess('Bank account created successfully!');
        setAddAccountOpen(false);
        setNewAccount({
          accountType: 'savings',
          bankName: 'AmeriLend Bank',
          accountHolderName: user ? `${user.firstName} ${user.lastName}` : '',
          routingNumber: '123456789',
          accountNumber: '',
          interestRate: '0.0250'
        });
        fetchBankAccounts();
      }
    } catch (error: any) {
      console.error('Error creating account:', error);
      setError(error.response?.data?.error || 'Failed to create account');
    }
  };

  const handleTransaction = async () => {
    if (!selectedAccount) return;

    try {
      const token = localStorage.getItem('token');
      const url = `/api/bank-accounts/${selectedAccount.id}/${transactionType}`;
      const data = {
        amount: parseFloat(transactionAmount),
        description: transactionDescription || `${transactionType.charAt(0).toUpperCase() + transactionType.slice(1)} via AmeriLend Banking`
      };

      const response = await axios.post(url, data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess(`${transactionType.charAt(0).toUpperCase() + transactionType.slice(1)} successful!`);
        setTransactionOpen(false);
        setTransactionAmount('');
        setTransactionDescription('');
        fetchBankAccounts();
        fetchTransactions(selectedAccount.id);
      }
    } catch (error: any) {
      console.error('Error processing transaction:', error);
      setError(error.response?.data?.error || `Failed to process ${transactionType}`);
    }
  };

  const handleTransfer = async () => {
    if (!selectedAccount) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/bank-accounts/${selectedAccount.id}/transfer`, transferData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess('Transfer completed successfully!');
        setTransferOpen(false);
        setTransferData({ toAccountId: '', amount: '', description: '' });
        fetchBankAccounts();
        fetchTransactions(selectedAccount.id);
      }
    } catch (error: any) {
      console.error('Error processing transfer:', error);
      setError(error.response?.data?.error || 'Failed to process transfer');
    }
  };

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(typeof amount === 'string' ? parseFloat(amount) : amount);
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking':
        return <CheckingIcon />;
      case 'savings':
        return <SavingsIcon />;
      case 'money_market':
        return <TrendingUpIcon />;
      default:
        return <BankIcon />;
    }
  };

  const getTransactionIcon = (type: string) => {
    if (['deposit', 'transfer_in', 'interest', 'loan_disbursement'].includes(type)) {
      return <TrendingUpIcon color="success" />;
    } else {
      return <TrendingDownIcon color="error" />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Banking Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Manage your AmeriLend bank accounts and transactions
        </Typography>
      </Box>

      {/* Error/Success Messages */}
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

      {/* Total Balance Card */}
      <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                Total Balance
              </Typography>
              <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                {showBalances ? formatCurrency(totalBalance) : '••••••••'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Across {accounts.length} account{accounts.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <IconButton
                onClick={() => setShowBalances(!showBalances)}
                sx={{ color: 'white', mb: 2 }}
              >
                {showBalances ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
              <Box>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setAddAccountOpen(true)}
                  sx={{ 
                    backgroundColor: 'rgba(255,255,255,0.2)', 
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' } 
                  }}
                >
                  Add Account
                </Button>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Accounts List */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Your Accounts" />
            <CardContent sx={{ pt: 0 }}>
              <List>
                {accounts.map((account) => (
                  <ListItem
                    key={account.id}
                    button
                    selected={selectedAccount?.id === account.id}
                    onClick={() => {
                      setSelectedAccount(account);
                      fetchTransactions(account.id);
                    }}
                    sx={{ borderRadius: 1, mb: 1 }}
                  >
                    <Avatar sx={{ mr: 2, bgcolor: account.isPrimary ? 'primary.main' : 'grey.300' }}>
                      {getAccountIcon(account.accountType)}
                    </Avatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2">
                            {account.bankName}
                          </Typography>
                          {account.isPrimary && (
                            <StarIcon color="primary" fontSize="small" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {account.accountType.replace('_', ' ').toUpperCase()} •••{account.accountNumber.slice(-4)}
                          </Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {showBalances ? formatCurrency(account.balance) : '••••••'}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Chip
                        label={account.verificationStatus}
                        color={account.verificationStatus === 'verified' ? 'success' : 'warning'}
                        size="small"
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Account Details and Transactions */}
        <Grid item xs={12} md={8}>
          {selectedAccount ? (
            <Card>
              <CardHeader
                title={selectedAccount.bankName}
                subheader={`${selectedAccount.accountType.replace('_', ' ').toUpperCase()} Account`}
                action={
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      startIcon={<TrendingUpIcon />}
                      onClick={() => {
                        setTransactionType('deposit');
                        setTransactionOpen(true);
                      }}
                      size="small"
                    >
                      Deposit
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<TrendingDownIcon />}
                      onClick={() => {
                        setTransactionType('withdraw');
                        setTransactionOpen(true);
                      }}
                      size="small"
                    >
                      Withdraw
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<TransferIcon />}
                      onClick={() => setTransferOpen(true)}
                      size="small"
                    >
                      Transfer
                    </Button>
                  </Box>
                }
              />
              <CardContent>
                {/* Account Info */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Account Number</Typography>
                    <Typography variant="body1">•••••••{selectedAccount.accountNumber.slice(-4)}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Routing Number</Typography>
                    <Typography variant="body1">{selectedAccount.routingNumber}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Current Balance</Typography>
                    <Typography variant="h6">
                      {showBalances ? formatCurrency(selectedAccount.balance) : '••••••••'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Interest Rate</Typography>
                    <Typography variant="body1">{(parseFloat(selectedAccount.interestRate) * 100).toFixed(2)}% APY</Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />

                {/* Transactions */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Recent Transactions</Typography>
                  <Button startIcon={<DownloadIcon />} size="small">
                    Statement
                  </Button>
                </Box>

                <List>
                  {transactions.slice(0, 10).map((transaction) => (
                    <ListItem key={transaction.id} sx={{ px: 0 }}>
                      <Avatar sx={{ mr: 2, bgcolor: 'transparent' }}>
                        {getTransactionIcon(transaction.type)}
                      </Avatar>
                      <ListItemText
                        primary={transaction.description}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {new Date(transaction.processedAt).toLocaleDateString()} • {transaction.type.replace('_', ' ')}
                            </Typography>
                            {transaction.relatedAccount && (
                              <Typography variant="body2" color="text.secondary">
                                {transaction.relatedAccount.bankName} •••{transaction.relatedAccount.accountNumber.slice(-4)}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography
                            variant="body1"
                            fontWeight="bold"
                            color={['deposit', 'transfer_in', 'interest'].includes(transaction.type) ? 'success.main' : 'error.main'}
                          >
                            {['deposit', 'transfer_in', 'interest'].includes(transaction.type) ? '+' : '-'}
                            {formatCurrency(transaction.amount)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Balance: {showBalances ? formatCurrency(transaction.balanceAfter) : '••••••'}
                          </Typography>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                  {transactions.length === 0 && (
                    <ListItem>
                      <ListItemText
                        primary="No transactions yet"
                        secondary="Start by making a deposit or transfer"
                      />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 8 }}>
                <BankIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Select an account to view details
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Choose an account from the list to see transactions and manage funds
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setAddAccountOpen(true)}
                >
                  Create Your First Account
                </Button>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Add Account Dialog */}
      <Dialog open={addAccountOpen} onClose={() => setAddAccountOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Bank Account</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Account Type</InputLabel>
                <Select
                  value={newAccount.accountType}
                  label="Account Type"
                  onChange={(e) => setNewAccount({ ...newAccount, accountType: e.target.value as any })}
                >
                  <MenuItem value="savings">Savings Account</MenuItem>
                  <MenuItem value="checking">Checking Account</MenuItem>
                  <MenuItem value="money_market">Money Market Account</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Bank Name"
                value={newAccount.bankName}
                onChange={(e) => setNewAccount({ ...newAccount, bankName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Account Holder Name"
                value={newAccount.accountHolderName}
                onChange={(e) => setNewAccount({ ...newAccount, accountHolderName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Routing Number"
                value={newAccount.routingNumber}
                onChange={(e) => setNewAccount({ ...newAccount, routingNumber: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Account Number"
                value={newAccount.accountNumber}
                onChange={(e) => setNewAccount({ ...newAccount, accountNumber: e.target.value })}
                placeholder="Leave blank to auto-generate"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddAccountOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateAccount} variant="contained">
            Create Account
          </Button>
        </DialogActions>
      </Dialog>

      {/* Transaction Dialog */}
      <Dialog open={transactionOpen} onClose={() => setTransactionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {transactionType === 'deposit' ? 'Make Deposit' : 'Make Withdrawal'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={transactionAmount}
                onChange={(e) => setTransactionAmount(e.target.value)}
                InputProps={{ startAdornment: '$' }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description (optional)"
                value={transactionDescription}
                onChange={(e) => setTransactionDescription(e.target.value)}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTransactionOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleTransaction} 
            variant="contained"
            disabled={!transactionAmount || parseFloat(transactionAmount) <= 0}
          >
            {transactionType === 'deposit' ? 'Deposit' : 'Withdraw'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Transfer Dialog */}
      <Dialog open={transferOpen} onClose={() => setTransferOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Transfer Funds</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>To Account</InputLabel>
                <Select
                  value={transferData.toAccountId}
                  label="To Account"
                  onChange={(e) => setTransferData({ ...transferData, toAccountId: e.target.value })}
                >
                  {accounts
                    .filter(acc => acc.id !== selectedAccount?.id)
                    .map(account => (
                      <MenuItem key={account.id} value={account.id}>
                        {account.bankName} - {account.accountType} •••{account.accountNumber.slice(-4)}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={transferData.amount}
                onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                InputProps={{ startAdornment: '$' }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description (optional)"
                value={transferData.description}
                onChange={(e) => setTransferData({ ...transferData, description: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTransferOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleTransfer} 
            variant="contained"
            disabled={!transferData.toAccountId || !transferData.amount || parseFloat(transferData.amount) <= 0}
          >
            Transfer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BankingPage;