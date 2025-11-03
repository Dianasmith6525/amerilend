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

const TermsAndConditionsPage: React.FC = () => {
  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="md">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
            Terms and Conditions
          </Typography>
          
          <Typography variant="body2" color="text.secondary" align="center" gutterBottom sx={{ mb: 4 }}>
            Last Updated: October 31, 2025
          </Typography>

          <Divider sx={{ mb: 3 }} />

          {/* Introduction */}
          <Typography variant="h5" component="h2" gutterBottom color="primary">
            1. Introduction
          </Typography>
          <Typography variant="body1" paragraph>
            Welcome to AmeriLend ("we," "our," or "us"). These Terms and Conditions ("Terms") govern your use 
            of our website and loan services. By accessing or using our services, you agree to be bound by these 
            Terms. If you do not agree to these Terms, please do not use our services.
          </Typography>

          {/* Eligibility */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            2. Eligibility Requirements
          </Typography>
          <Typography variant="body1" paragraph>
            To use our services, you must:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Be at least 18 years of age" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Be a legal resident of the United States" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Have a valid Social Security Number" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Provide accurate and truthful information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Have a verifiable source of income" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Maintain an active U.S. bank account" />
            </ListItem>
          </List>

          {/* Loan Services */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            3. Loan Services
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend provides various loan products including personal loans, auto loans, and home loans. 
            All loans are subject to credit approval and verification of income and employment. Loan terms, 
            interest rates, and fees vary based on creditworthiness and other factors.
          </Typography>

          {/* Application Process */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            4. Application Process
          </Typography>
          <Typography variant="body1" paragraph>
            By submitting a loan application, you:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Authorize us to obtain credit reports and verify information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Consent to electronic communications and document delivery" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Agree that all information provided is accurate and complete" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Understand that false information may result in application denial" />
            </ListItem>
          </List>

          {/* Interest Rates and Fees */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            5. Interest Rates and Fees
          </Typography>
          <Typography variant="body1" paragraph>
            Interest rates and fees are determined based on your creditworthiness, loan amount, and term. 
            All rates and fees will be clearly disclosed before you accept the loan. We comply with all 
            applicable federal and state lending laws, including the Truth in Lending Act (TILA).
          </Typography>

          {/* Repayment Terms */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            6. Repayment Terms
          </Typography>
          <Typography variant="body1" paragraph>
            Loan repayment terms will be specified in your loan agreement. You agree to make payments 
            according to the schedule provided. Late payments may result in fees and negative credit reporting. 
            We offer various payment methods including automatic withdrawals, online payments, and phone payments.
          </Typography>

          {/* Privacy and Data Protection */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            7. Privacy and Data Protection
          </Typography>
          <Typography variant="body1" paragraph>
            We take your privacy seriously and comply with all applicable privacy laws. Please review our 
            Privacy Policy for detailed information about how we collect, use, and protect your personal 
            information. We use industry-standard security measures to protect your data.
          </Typography>

          {/* User Responsibilities */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            8. User Responsibilities
          </Typography>
          <Typography variant="body1" paragraph>
            As a user of our services, you agree to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Provide accurate and current information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Notify us immediately of any changes to your contact information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Keep your login credentials secure and confidential" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Use our services only for lawful purposes" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Comply with all applicable laws and regulations" />
            </ListItem>
          </List>

          {/* Prohibited Activities */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            9. Prohibited Activities
          </Typography>
          <Typography variant="body1" paragraph>
            You may not use our services for any unlawful purpose or engage in any conduct that:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Violates any applicable laws or regulations" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Infringes on the rights of others" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Involves fraud, deception, or misrepresentation" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Attempts to gain unauthorized access to our systems" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Transmits viruses or malicious code" />
            </ListItem>
          </List>

          {/* Limitation of Liability */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            10. Limitation of Liability
          </Typography>
          <Typography variant="body1" paragraph>
            To the maximum extent permitted by law, AmeriLend shall not be liable for any indirect, 
            incidental, special, or consequential damages arising from your use of our services. 
            Our total liability shall not exceed the amount of fees paid by you to us.
          </Typography>

          {/* Governing Law */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            11. Governing Law
          </Typography>
          <Typography variant="body1" paragraph>
            These Terms shall be governed by and construed in accordance with the laws of the United States 
            and the state in which your loan agreement is executed. Any disputes shall be resolved through 
            binding arbitration in accordance with the rules of the American Arbitration Association.
          </Typography>

          {/* Changes to Terms */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            12. Changes to Terms
          </Typography>
          <Typography variant="body1" paragraph>
            We reserve the right to modify these Terms at any time. Changes will be effective immediately 
            upon posting on our website. Your continued use of our services constitutes acceptance of any 
            changes. We will notify you of material changes via email or through our website.
          </Typography>

          {/* Contact Information */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            13. Contact Information
          </Typography>
          <Typography variant="body1" paragraph>
            If you have any questions about these Terms, please contact us at:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>AmeriLend Customer Service</strong><br />
            Email: legal@amerilend.net<br />
            Phone: 1-800-AMERILEND<br />
            Address: 123 Financial Plaza, New York, NY 10001
          </Typography>

          <Divider sx={{ my: 3 }} />
          
          <Typography variant="body2" color="text.secondary" align="center">
            By using AmeriLend services, you acknowledge that you have read, understood, 
            and agree to be bound by these Terms and Conditions.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default TermsAndConditionsPage;