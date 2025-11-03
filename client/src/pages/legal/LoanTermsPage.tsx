import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
} from '@mui/material';

const LoanAgreementPage: React.FC = () => {
  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="md">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
            Loan Agreement Terms
          </Typography>
          
          <Typography variant="body2" color="text.secondary" align="center" gutterBottom sx={{ mb: 4 }}>
            Last Updated: October 31, 2025
          </Typography>

          <Alert severity="info" sx={{ mb: 3 }}>
            This document outlines the standard terms for AmeriLend loan agreements. 
            Specific terms may vary based on your creditworthiness and loan product.
          </Alert>

          <Divider sx={{ mb: 3 }} />

          {/* Loan Products */}
          <Typography variant="h5" component="h2" gutterBottom color="primary">
            1. Available Loan Products
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend offers the following loan products to qualified borrowers:
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2, mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Loan Type</strong></TableCell>
                  <TableCell><strong>Amount Range</strong></TableCell>
                  <TableCell><strong>Term Range</strong></TableCell>
                  <TableCell><strong>APR Range</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>Personal Loan</TableCell>
                  <TableCell>$1,000 - $50,000</TableCell>
                  <TableCell>12 - 84 months</TableCell>
                  <TableCell>5.99% - 35.99%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Auto Loan</TableCell>
                  <TableCell>$5,000 - $100,000</TableCell>
                  <TableCell>24 - 84 months</TableCell>
                  <TableCell>3.49% - 18.99%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Home Loan</TableCell>
                  <TableCell>$50,000 - $1,000,000</TableCell>
                  <TableCell>15 - 30 years</TableCell>
                  <TableCell>3.25% - 8.50%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Home Equity Loan</TableCell>
                  <TableCell>$10,000 - $500,000</TableCell>
                  <TableCell>5 - 30 years</TableCell>
                  <TableCell>4.25% - 12.99%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          {/* Contact Information */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            8. Customer Service
          </Typography>
          <Typography variant="body1" paragraph>
            For questions about your loan or to discuss payment options:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>AmeriLend Customer Service</strong><br />
            Phone: 1-800-AMERILEND<br />
            Email: customerservice@amerilend.net<br />
            Hours: Monday-Friday 8 AM - 8 PM ET, Saturday 9 AM - 5 PM ET<br />
            Online: Available 24/7 through your account portal
          </Typography>

          <Divider sx={{ my: 3 }} />
          
          <Alert severity="warning">
            <Typography variant="body2">
              <strong>Important:</strong> This document provides general information about AmeriLend loan terms. 
              Your specific loan agreement will contain the exact terms, rates, and conditions that apply to your loan. 
              Please read your loan documents carefully before signing.
            </Typography>
          </Alert>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoanAgreementPage;