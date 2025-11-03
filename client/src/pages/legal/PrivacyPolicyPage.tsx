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

const PrivacyPolicyPage: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
          Privacy Policy
        </Typography>
        
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
          Last Updated: October 30, 2025
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            1. INTRODUCTION
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend Financial Services LLC ("AmeriLend," "we," "us," or "our") is committed to protecting 
            your privacy and maintaining the confidentiality of your personal information. This Privacy Policy 
            explains how we collect, use, disclose, and safeguard your information when you use our website 
            and services.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            2. INFORMATION WE COLLECT
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.1 Personal Information
          </Typography>
          <Typography variant="body1" paragraph>
            We collect personal information that you provide directly to us, including:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Name, address, phone number, and email address" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Social Security Number and date of birth" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Employment information and income details" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Bank account and financial information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Credit history and credit scores" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Government-issued identification documents" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.2 Technical Information
          </Typography>
          <Typography variant="body1" paragraph>
            We automatically collect certain technical information when you visit our website:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="IP address and device identifiers" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Browser type and version" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Operating system information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Website usage patterns and clickstream data" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Cookies and similar tracking technologies" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            3. HOW WE USE YOUR INFORMATION
          </Typography>
          <Typography variant="body1" paragraph>
            We use your information for the following purposes:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Processing and underwriting loan applications" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Verifying your identity and creditworthiness" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Servicing your loan and processing payments" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Communicating with you about your account" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Complying with legal and regulatory requirements" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Preventing fraud and protecting security" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Improving our services and website functionality" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Marketing our products and services (with your consent)" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            4. INFORMATION SHARING AND DISCLOSURE
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            4.1 Third-Party Service Providers
          </Typography>
          <Typography variant="body1" paragraph>
            We may share your information with trusted third-party service providers who assist us in:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Credit reporting and verification services" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Identity verification and fraud prevention" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Payment processing and banking services" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Document verification and income verification" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Customer service and technical support" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            4.2 Legal Requirements
          </Typography>
          <Typography variant="body1" paragraph>
            We may disclose your information when required by law or in response to:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Subpoenas, court orders, or legal process" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Regulatory examinations and audits" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Investigations of suspected fraud or illegal activity" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Compliance with anti-money laundering laws" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            5. DATA SECURITY
          </Typography>
          <Typography variant="body1" paragraph>
            We implement comprehensive security measures to protect your personal information:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="256-bit SSL encryption for data transmission" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Advanced encryption for data storage" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Multi-factor authentication for account access" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Regular security audits and vulnerability assessments" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Employee training on data protection protocols" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Secure data centers with physical access controls" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            6. YOUR PRIVACY RIGHTS
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            6.1 Access and Correction
          </Typography>
          <Typography variant="body1" paragraph>
            You have the right to access and correct your personal information. You may:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Request a copy of your personal information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Update incorrect or outdated information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Request deletion of certain information (subject to legal requirements)" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            6.2 Marketing Communications
          </Typography>
          <Typography variant="body1" paragraph>
            You may opt out of marketing communications by:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Clicking unsubscribe links in our emails" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Contacting our customer service team" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Updating your preferences in your account settings" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            7. COOKIES AND TRACKING TECHNOLOGIES
          </Typography>
          <Typography variant="body1" paragraph>
            We use cookies and similar technologies to enhance your browsing experience and analyze website 
            usage. You can control cookie settings through your browser preferences, though disabling certain 
            cookies may affect website functionality.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            8. DATA RETENTION
          </Typography>
          <Typography variant="body1" paragraph>
            We retain your personal information for as long as necessary to provide our services and comply 
            with legal requirements. Loan-related information is typically retained for seven years after 
            loan closure, or as required by applicable regulations.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            9. CHILDREN'S PRIVACY
          </Typography>
          <Typography variant="body1" paragraph>
            Our services are not intended for individuals under 18 years of age. We do not knowingly collect 
            personal information from children under 18. If we become aware that we have collected such 
            information, we will take steps to delete it promptly.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            10. CALIFORNIA PRIVACY RIGHTS
          </Typography>
          <Typography variant="body1" paragraph>
            California residents have additional privacy rights under the California Consumer Privacy Act (CCPA), 
            including the right to know what personal information we collect, the right to delete personal 
            information, and the right to opt-out of the sale of personal information. We do not sell personal 
            information.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            11. CHANGES TO THIS PRIVACY POLICY
          </Typography>
          <Typography variant="body1" paragraph>
            We may update this Privacy Policy periodically to reflect changes in our practices or applicable 
            laws. We will notify you of material changes by email or prominent notice on our website.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            12. CONTACT US
          </Typography>
          <Typography variant="body1" paragraph>
            For questions about this Privacy Policy or to exercise your privacy rights, contact us at:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>AmeriLend Financial Services LLC</strong><br />
            Privacy Officer<br />
            Email: privacy@amerilend.net<br />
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

export default PrivacyPolicyPage;