import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Slider,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  Chip,
} from '@mui/material';
import { TrendingUp, CalendarMonth, AttachMoney } from '@mui/icons-material';

interface LoanCalculatorProps {
  defaultAmount?: number;
  defaultTerm?: number;
  defaultRate?: number;
}

const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  defaultAmount = 25000,
  defaultTerm = 36,
  defaultRate = 8.5,
}) => {
  const [loanAmount, setLoanAmount] = useState(defaultAmount);
  const [loanTerm, setLoanTerm] = useState(defaultTerm);
  const [interestRate, setInterestRate] = useState(defaultRate);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  const calculateLoan = useCallback(() => {
    const principal = loanAmount;
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm;

    if (monthlyRate === 0) {
      const payment = principal / numberOfPayments;
      setMonthlyPayment(payment);
      setTotalPayment(principal);
      setTotalInterest(0);
      return;
    }

    const payment =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    const total = payment * numberOfPayments;
    const interest = total - principal;

    setMonthlyPayment(payment);
    setTotalPayment(total);
    setTotalInterest(interest);
  }, [loanAmount, loanTerm, interestRate]);

  useEffect(() => {
    calculateLoan();
  }, [calculateLoan]);

  const generateAmortizationSchedule = () => {
    const schedule = [];
    let balance = loanAmount;
    const monthlyRate = interestRate / 100 / 12;

    for (let month = 1; month <= Math.min(12, loanTerm); month++) {
      const interestPayment = balance * monthlyRate;
      const principalPayment = monthlyPayment - interestPayment;
      balance -= principalPayment;

      schedule.push({
        month,
        payment: monthlyPayment,
        principal: principalPayment,
        interest: interestPayment,
        balance: Math.max(0, balance),
      });
    }

    return schedule;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <Card elevation={3}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
          Loan Calculator
        </Typography>

        <Grid container spacing={4}>
          {/* Inputs */}
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 4 }}>
              <Typography gutterBottom sx={{ fontWeight: 500 }}>
                Loan Amount
              </Typography>
              <TextField
                fullWidth
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                }}
              />
              <Slider
                value={loanAmount}
                onChange={(_, value) => setLoanAmount(value as number)}
                min={1000}
                max={100000}
                step={1000}
                sx={{ mt: 2 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  $1,000
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  $100,000
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography gutterBottom sx={{ fontWeight: 500 }}>
                Loan Term (Months)
              </Typography>
              <TextField
                fullWidth
                type="number"
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                InputProps={{
                  endAdornment: <Typography sx={{ ml: 1 }}>months</Typography>,
                }}
              />
              <Slider
                value={loanTerm}
                onChange={(_, value) => setLoanTerm(value as number)}
                min={6}
                max={120}
                step={6}
                sx={{ mt: 2 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  6 months
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  120 months (10 years)
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography gutterBottom sx={{ fontWeight: 500 }}>
                Interest Rate (% APR)
              </Typography>
              <TextField
                fullWidth
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                InputProps={{
                  endAdornment: <Typography sx={{ ml: 1 }}>%</Typography>,
                }}
                inputProps={{
                  step: 0.1,
                }}
              />
              <Slider
                value={interestRate}
                onChange={(_, value) => setInterestRate(value as number)}
                min={3}
                max={25}
                step={0.1}
                sx={{ mt: 2 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  3%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  25%
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Results */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                p: 3,
                bgcolor: 'primary.main',
                color: 'white',
                borderRadius: 2,
                mb: 3,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AttachMoney sx={{ mr: 1 }} />
                <Typography variant="h6">Monthly Payment</Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {formatCurrency(monthlyPayment)}
              </Typography>
            </Box>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <TrendingUp sx={{ mr: 1, fontSize: 20, color: 'secondary.main' }} />
                    <Typography variant="body2" color="text.secondary">
                      Total Interest
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {formatCurrency(totalInterest)}
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <CalendarMonth sx={{ mr: 1, fontSize: 20, color: 'secondary.main' }} />
                    <Typography variant="body2" color="text.secondary">
                      Total Payment
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {formatCurrency(totalPayment)}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Chip
                label={`Principal: ${formatCurrency(loanAmount)}`}
                size="small"
                color="primary"
                variant="outlined"
              />
              <Chip
                label={`${loanTerm} months`}
                size="small"
                color="secondary"
                variant="outlined"
              />
            </Box>
          </Grid>

          {/* Amortization Schedule */}
          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2, fontWeight: 600 }}>
              First Year Payment Schedule
            </Typography>
            <TableContainer component={Paper} elevation={0} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Month</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Payment
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Principal
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Interest
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Balance
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {generateAmortizationSchedule().map((row) => (
                    <TableRow key={row.month}>
                      <TableCell>{row.month}</TableCell>
                      <TableCell align="right">{formatCurrency(row.payment)}</TableCell>
                      <TableCell align="right">{formatCurrency(row.principal)}</TableCell>
                      <TableCell align="right">{formatCurrency(row.interest)}</TableCell>
                      <TableCell align="right">{formatCurrency(row.balance)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {loanTerm > 12 && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Showing first 12 months of {loanTerm} month loan term
              </Typography>
            )}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default LoanCalculator;
