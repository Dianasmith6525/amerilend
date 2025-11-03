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
  Card,
  CardContent,
  Grid,
  Chip,
} from '@mui/material';
import {
  Gavel,
  Security,
  VerifiedUser,
  AccountBalance,
} from '@mui/icons-material';

const TermsConditionsPage: React.FC = () => {
  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Paper elevation={3} sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Gavel sx={{ fontSize: 40, mr: 2 }} />
            <Typography variant="h3" component="h1" fontWeight="bold">
              Terms and Conditions
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Important legal terms governing your use of AmeriLend services
          </Typography>
          <Chip label="Last Updated: October 31, 2025" sx={{ mt: 2, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        </Paper>

        {/* Acceptance of Terms */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            1. Acceptance of Terms
          </Typography>
          <Typography paragraph>
            By accessing and using the AmeriLend website and services ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </Typography>
          <Typography paragraph>
            These Terms and Conditions ("Terms") constitute a legally binding agreement between you ("User," "you," or "your") and AmeriLend Inc. ("AmeriLend," "we," "us," or "our") regarding your use of our lending services, website, and related applications.
          </Typography>
        </Paper>

        {/* Definitions */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            2. Definitions
          </Typography>
          <List>
            <ListItem>
              <ListItemText
                primary="Service"
                secondary="Refers to the AmeriLend website, mobile applications, and all related lending services provided by AmeriLend Inc."
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="User/Borrower"
                secondary="Any individual who accesses or uses our Service to apply for or manage loans."
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Loan Agreement"
                secondary="A separate legal document that governs the specific terms of any loan you receive from AmeriLend."
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Personal Information"
                secondary="Any information that can be used to identify you personally, including but not limited to your name, address, Social Security number, and financial information."
              />
            </ListItem>
          </List>
        </Paper>

        {/* Eligibility */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            3. Eligibility Requirements
          </Typography>
          <Typography paragraph>
            To use our Service and apply for loans, you must:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• Be at least 18 years of age" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Be a legal resident of the United States" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Have a valid Social Security number" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Provide accurate and complete information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Have the legal capacity to enter into binding contracts" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Meet our creditworthiness and income verification requirements" />
            </ListItem>
          </List>
        </Paper>

        {/* Account Registration */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            4. Account Registration and Security
          </Typography>
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298' }}>
            Registration Requirements
          </Typography>
          <Typography paragraph>
            You must create an account to access our lending services. During registration, you agree to provide accurate, current, and complete information about yourself as prompted by our registration form.
          </Typography>
          
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Account Security
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• You are responsible for maintaining the confidentiality of your account credentials" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• You must notify us immediately of any unauthorized use of your account" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• You are responsible for all activities that occur under your account" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• We reserve the right to suspend or terminate accounts that violate these Terms" />
            </ListItem>
          </List>
        </Paper>

        {/* Use of Service */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            5. Use of Service
          </Typography>
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298' }}>
            Permitted Uses
          </Typography>
          <Typography paragraph>
            You may use our Service solely for the purpose of:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• Applying for personal or business loans" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Managing your existing loans with AmeriLend" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Accessing educational resources about lending" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Communicating with our customer service team" />
            </ListItem>
          </List>

          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Prohibited Uses
          </Typography>
          <Typography paragraph>
            You agree NOT to use our Service to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• Submit false, misleading, or fraudulent information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Attempt to circumvent our security measures" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Use automated systems to access our Service" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Violate any applicable laws or regulations" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Interfere with the proper working of our Service" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Access data not intended for you" />
            </ListItem>
          </List>
        </Paper>

        {/* Privacy and Data Protection */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Security sx={{ fontSize: 30, mr: 2, color: '#1e3c72' }} />
            <Typography variant="h4" sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
              6. Privacy and Data Protection
            </Typography>
          </Box>
          <Typography paragraph>
            Your privacy is important to us. Our collection, use, and disclosure of your personal information is governed by our Privacy Policy, which is incorporated by reference into these Terms.
          </Typography>
          <Typography paragraph>
            By using our Service, you consent to the collection and use of your information in accordance with our Privacy Policy and applicable federal and state privacy laws, including the Fair Credit Reporting Act (FCRA) and Gramm-Leach-Bliley Act (GLBA).
          </Typography>
        </Paper>

        {/* Loan Applications */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            7. Loan Applications and Approvals
          </Typography>
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298' }}>
            Application Process
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• All loan applications are subject to credit approval" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• We reserve the right to request additional documentation" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Loan approval is not guaranteed" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• We may offer alternative loan terms at our discretion" />
            </ListItem>
          </List>

          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Credit Authorization
          </Typography>
          <Typography paragraph>
            By submitting a loan application, you authorize us to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• Obtain your credit report from consumer reporting agencies" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Verify your income and employment" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Verify your bank account information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Report your account information to credit bureaus" />
            </ListItem>
          </List>
        </Paper>

        {/* Fees and Charges */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            8. Fees and Charges
          </Typography>
          <Typography paragraph>
            All fees and charges associated with your loan will be clearly disclosed in your Loan Agreement. Common fees may include:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• Origination fees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Late payment fees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Returned payment fees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Prepayment penalties (if applicable)" />
            </ListItem>
          </List>
          <Typography paragraph>
            No fees will be charged to your account without your express consent as outlined in your Loan Agreement.
          </Typography>
        </Paper>

        {/* Intellectual Property */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            9. Intellectual Property Rights
          </Typography>
          <Typography paragraph>
            The Service and its original content, features, and functionality are and will remain the exclusive property of AmeriLend Inc. and its licensors. The Service is protected by copyright, trademark, and other laws.
          </Typography>
          <Typography paragraph>
            Our trademarks and trade dress may not be used in connection with any product or service without our prior written consent.
          </Typography>
        </Paper>

        {/* Disclaimers */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            10. Disclaimers and Limitations of Liability
          </Typography>
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298' }}>
            Service Availability
          </Typography>
          <Typography paragraph>
            Our Service is provided "as is" and "as available" without warranties of any kind. We do not guarantee that our Service will be uninterrupted or error-free.
          </Typography>
          
          <Typography variant="h6" gutterBottom sx={{ color: '#2a5298', mt: 3 }}>
            Limitation of Liability
          </Typography>
          <Typography paragraph>
            To the maximum extent permitted by law, AmeriLend shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of our Service.
          </Typography>
        </Paper>

        {/* Termination */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            11. Termination
          </Typography>
          <Typography paragraph>
            We may terminate or suspend your account and access to our Service immediately, without prior notice, for any reason, including breach of these Terms.
          </Typography>
          <Typography paragraph>
            Upon termination, your right to use the Service will cease immediately. All provisions of these Terms that should survive termination shall survive, including ownership provisions, warranty disclaimers, and limitations of liability.
          </Typography>
        </Paper>

        {/* Governing Law */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <AccountBalance sx={{ fontSize: 30, mr: 2, color: '#1e3c72' }} />
            <Typography variant="h4" sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
              12. Governing Law and Dispute Resolution
            </Typography>
          </Box>
          <Typography paragraph>
            These Terms shall be interpreted and governed by the laws of the United States and the state where AmeriLend is incorporated, without regard to conflict of law provisions.
          </Typography>
          <Typography paragraph>
            Any disputes arising from these Terms or your use of our Service shall be resolved through binding arbitration in accordance with the rules of the American Arbitration Association.
          </Typography>
        </Paper>

        {/* Changes to Terms */}
        <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
            13. Changes to Terms
          </Typography>
          <Typography paragraph>
            We reserve the right to modify these Terms at any time. We will notify you of any changes by posting the new Terms on this page and updating the "Last Updated" date.
          </Typography>
          <Typography paragraph>
            Your continued use of our Service after any modifications constitutes acceptance of the updated Terms.
          </Typography>
        </Paper>

        {/* Contact Information */}
        <Paper elevation={2} sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <VerifiedUser sx={{ fontSize: 30, mr: 2, color: '#1e3c72' }} />
            <Typography variant="h4" sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
              14. Contact Information
            </Typography>
          </Box>
          <Typography paragraph>
            If you have any questions about these Terms and Conditions, please contact us:
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Customer Service
                  </Typography>
                  <Typography>Email: legal@amerilend.net</Typography>
                  <Typography>Phone: 1-800-AMERILEND</Typography>
                  <Typography>Hours: Monday-Friday, 8 AM - 8 PM EST</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Legal Department
                  </Typography>
                  <Typography>AmeriLend Inc.</Typography>
                  <Typography>Legal Department</Typography>
                  <Typography>123 Finance Street</Typography>
                  <Typography>New York, NY 10001</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>

        <Divider sx={{ my: 4 }} />
        
        {/* Footer Notice */}
        <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
          © 2025 AmeriLend Inc. All rights reserved. | Last updated: October 31, 2025
        </Typography>
      </Container>
    </Box>
  );
};

export default TermsConditionsPage;