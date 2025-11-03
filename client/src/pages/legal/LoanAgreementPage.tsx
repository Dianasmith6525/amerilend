import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

const LoanAgreementPage: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
          Loan Agreement Terms
        </Typography>
        
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
          Standard Loan Agreement Template - Terms Subject to Individual Loan Approval
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            1. LOAN AGREEMENT OVERVIEW
          </Typography>
          <Typography variant="body1" paragraph>
            This Loan Agreement ("Agreement") is entered into between AmeriLend Financial Services LLC 
            ("Lender") and the borrower ("Borrower") for the purpose of extending credit under the terms 
            and conditions set forth herein. This agreement is governed by federal and state lending laws.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            2. LOAN TYPES AND TERMS
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.1 Personal Loans
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Loan Amount</strong></TableCell>
                  <TableCell><strong>Term</strong></TableCell>
                  <TableCell><strong>APR Range</strong></TableCell>
                  <TableCell><strong>Origination Fee</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>$2,500 - $40,000</TableCell>
                  <TableCell>24 - 84 months</TableCell>
                  <TableCell>5.99% - 35.99%</TableCell>
                  <TableCell>1% - 8%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.2 Business Loans
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Loan Amount</strong></TableCell>
                  <TableCell><strong>Term</strong></TableCell>
                  <TableCell><strong>APR Range</strong></TableCell>
                  <TableCell><strong>Origination Fee</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>$5,000 - $500,000</TableCell>
                  <TableCell>12 - 120 months</TableCell>
                  <TableCell>6.99% - 29.99%</TableCell>
                  <TableCell>1% - 5%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.3 Auto Loans
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Loan Amount</strong></TableCell>
                  <TableCell><strong>Term</strong></TableCell>
                  <TableCell><strong>APR Range</strong></TableCell>
                  <TableCell><strong>Down Payment</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>$5,000 - $100,000</TableCell>
                  <TableCell>24 - 84 months</TableCell>
                  <TableCell>3.99% - 18.99%</TableCell>
                  <TableCell>0% - 20%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            3. INTEREST RATES AND FEES
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            3.1 Interest Rate Determination
          </Typography>
          <Typography variant="body1" paragraph>
            Your interest rate is determined based on several factors:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Credit score and credit history" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Debt-to-income ratio" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Employment history and income stability" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Loan amount and term" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Collateral (if applicable)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Current market conditions" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            3.2 Fee Structure
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Fee Type</strong></TableCell>
                  <TableCell><strong>Amount</strong></TableCell>
                  <TableCell><strong>When Applied</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>Origination Fee</TableCell>
                  <TableCell>1% - 8% of loan amount</TableCell>
                  <TableCell>At loan origination</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Late Payment Fee</TableCell>
                  <TableCell>$25 or 5% of payment</TableCell>
                  <TableCell>After 15-day grace period</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Returned Payment Fee</TableCell>
                  <TableCell>$35</TableCell>
                  <TableCell>Per returned payment</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Prepayment Penalty</TableCell>
                  <TableCell>Varies by loan type</TableCell>
                  <TableCell>Early payoff (if applicable)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Document Fee</TableCell>
                  <TableCell>$50 - $200</TableCell>
                  <TableCell>Loan processing</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            4. PAYMENT TERMS AND CONDITIONS
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            4.1 Payment Schedule
          </Typography>
          <Typography variant="body1" paragraph>
            Payments are due monthly on the same date each month as specified in your loan documents. 
            Your first payment is typically due 30-45 days after loan funding.
          </Typography>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            4.2 Payment Methods
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Automatic bank draft (ACH) - preferred method" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Online payments through customer portal" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Phone payments (may incur processing fee)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Mail-in payments (check or money order)" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            4.3 Late Payments
          </Typography>
          <Typography variant="body1" paragraph>
            Payments received after the 15-day grace period are subject to late fees. Chronic late payments 
            may result in acceleration of the loan balance and collection activities.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            5. BORROWER OBLIGATIONS
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            5.1 Use of Funds
          </Typography>
          <Typography variant="body1" paragraph>
            Loan proceeds must be used for lawful purposes only. Prohibited uses include:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Illegal activities or gambling" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Investment in securities or speculative ventures" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Post-secondary education expenses (unless specifically approved)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Real estate down payments or purchases" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            5.2 Information Updates
          </Typography>
          <Typography variant="body1" paragraph>
            You must promptly notify AmeriLend of any changes to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Contact information (address, phone, email)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Employment status or income" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Financial hardships or bankruptcy filing" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Banking information for automatic payments" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            6. COLLATERAL AND SECURITY
          </Typography>
          <Typography variant="body1" paragraph>
            Secured loans require collateral as specified in your loan agreement. You agree to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Maintain adequate insurance on collateral" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Keep collateral in good condition" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Not sell or transfer collateral without lender permission" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Allow lender inspection of collateral" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            7. DEFAULT AND REMEDIES
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            7.1 Events of Default
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Failure to make payments when due" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Breach of any loan agreement terms" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Providing false or misleading information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Filing for bankruptcy or insolvency" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Death or legal incapacity of borrower" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            7.2 Lender Remedies
          </Typography>
          <Typography variant="body1" paragraph>
            Upon default, AmeriLend may exercise any or all of the following remedies:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Declare the entire loan balance immediately due and payable" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Report delinquency to credit reporting agencies" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Pursue collection activities and legal action" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Repossess or foreclose on collateral (if applicable)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Offset against other accounts with AmeriLend" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            8. REGULATORY COMPLIANCE
          </Typography>
          <Typography variant="body1" paragraph>
            This loan agreement complies with applicable federal and state laws, including:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Truth in Lending Act (TILA)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Fair Credit Reporting Act (FCRA)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Equal Credit Opportunity Act (ECOA)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Fair Debt Collection Practices Act (FDCPA)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="State usury and licensing laws" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            9. RIGHT OF RESCISSION
          </Typography>
          <Typography variant="body1" paragraph>
            For certain loan types secured by your primary residence, you may have the right to cancel 
            this transaction within three business days of signing, without penalty. You will receive 
            separate notice of this right if applicable.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            10. DISPUTE RESOLUTION
          </Typography>
          <Typography variant="body1" paragraph>
            Any disputes arising from this agreement will be resolved through binding arbitration in 
            accordance with the rules of the American Arbitration Association, unless prohibited by 
            applicable law. The arbitration will be conducted in the state where you reside.
          </Typography>
        </Box>

        <Divider sx={{ my: 4 }} />
        
        <Typography variant="body2" color="text.secondary" align="center">
          © 2025 AmeriLend Financial Services LLC. All rights reserved. | NMLS ID: 123456<br />
          This is a general template. Actual loan terms will be specified in your individual loan agreement.
        </Typography>
      </Paper>
    </Container>
  );
};

export default LoanAgreementPage;