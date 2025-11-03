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
} from '@mui/material';

const TermsOfServicePage: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
          Terms and Conditions of Service
        </Typography>
        
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
          Last Updated: October 30, 2025
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            1. ACCEPTANCE OF TERMS
          </Typography>
          <Typography variant="body1" paragraph>
            By accessing and using AmeriLend's website and services, you ("Borrower," "Customer," or "you") 
            agree to be bound by these Terms and Conditions of Service ("Terms"). These Terms constitute a 
            legally binding agreement between you and AmeriLend Financial Services LLC ("AmeriLend," "we," 
            "us," or "our"). If you do not agree to these Terms, please do not use our services.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            2. ELIGIBILITY REQUIREMENTS
          </Typography>
          <Typography variant="body1" paragraph>
            To be eligible for our loan services, you must:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Be at least 18 years of age" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Be a legal resident or citizen of the United States" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Have a valid Social Security Number" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Have a verifiable source of income" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Maintain an active checking account" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Provide accurate and complete information" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            3. LOAN APPLICATION PROCESS
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>3.1 Application Submission:</strong> By submitting a loan application, you authorize 
            AmeriLend to obtain credit reports, verify employment and income, and conduct any necessary 
            background checks.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>3.2 Credit Authorization:</strong> You hereby authorize AmeriLend and its agents to 
            investigate your credit and employment history and to verify your income, assets, and other 
            information.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>3.3 Accuracy of Information:</strong> You warrant that all information provided is 
            true, accurate, and complete. Providing false information may result in loan denial or 
            immediate acceleration of any outstanding loan balance.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            4. LOAN TERMS AND CONDITIONS
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>4.1 Interest Rates:</strong> Interest rates are determined based on creditworthiness, 
            loan amount, term, and current market conditions. Rates may be fixed or variable as specified 
            in your loan agreement.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>4.2 Fees:</strong> Applicable fees include but are not limited to origination fees, 
            late payment fees, returned payment fees, and prepayment penalties (if applicable). All fees 
            are disclosed in your loan agreement.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>4.3 Payment Terms:</strong> Monthly payments are due on the same day each month as 
            specified in your loan agreement. Payments may be made online, by phone, or by mail.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            5. BORROWER RESPONSIBILITIES
          </Typography>
          <Typography variant="body1" paragraph>
            As a borrower, you agree to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Make timely payments according to your loan agreement" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Notify us immediately of any changes to your contact information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Maintain adequate insurance on any collateral" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Use loan proceeds only for lawful purposes" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Comply with all applicable laws and regulations" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            6. DEFAULT AND REMEDIES
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>6.1 Events of Default:</strong> Default occurs if you fail to make payments when due, 
            provide false information, file for bankruptcy, or violate any term of your loan agreement.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>6.2 Remedies:</strong> Upon default, we may declare the entire loan balance immediately 
            due and payable, pursue collection activities, report to credit bureaus, and exercise all 
            rights available at law or equity.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            7. PRIVACY AND DATA PROTECTION
          </Typography>
          <Typography variant="body1" paragraph>
            Your privacy is important to us. Our collection, use, and disclosure of personal information 
            is governed by our Privacy Policy, which is incorporated into these Terms by reference. We 
            implement industry-standard security measures to protect your personal and financial information.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            8. ELECTRONIC COMMUNICATIONS
          </Typography>
          <Typography variant="body1" paragraph>
            By using our services, you consent to receive communications from us electronically, including 
            emails, text messages, and notifications through our website. You agree that electronic 
            communications satisfy any legal requirement for written communication.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            9. LIMITATION OF LIABILITY
          </Typography>
          <Typography variant="body1" paragraph>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, AMERILEND SHALL NOT BE LIABLE FOR ANY INDIRECT, 
            INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF OR RELATING TO YOUR 
            USE OF OUR SERVICES, EVEN IF WE HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            10. GOVERNING LAW AND JURISDICTION
          </Typography>
          <Typography variant="body1" paragraph>
            These Terms are governed by the laws of the United States and the state in which you reside. 
            Any disputes shall be resolved through binding arbitration in accordance with the rules of the 
            American Arbitration Association, unless prohibited by applicable law.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            11. MODIFICATIONS TO TERMS
          </Typography>
          <Typography variant="body1" paragraph>
            We reserve the right to modify these Terms at any time. Material changes will be communicated 
            to you via email or prominent notice on our website. Continued use of our services after such 
            modifications constitutes acceptance of the updated Terms.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            12. CONTACT INFORMATION
          </Typography>
          <Typography variant="body1" paragraph>
            For questions about these Terms or our services, please contact us at:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>AmeriLend Financial Services LLC</strong><br />
            Email: legal@amerilend.net<br />
            Phone: 1-800-AMERILEND<br />
            Address: [Company Address]
          </Typography>
        </Box>

        <Divider sx={{ my: 4 }} />
        
        <Typography variant="body2" color="text.secondary" align="center">
          © 2025 AmeriLend Financial Services LLC. All rights reserved. | NMLS ID: 123456
        </Typography>
      </Paper>
    </Container>
  );
};

export default TermsOfServicePage;