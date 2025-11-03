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

const PrivacyPolicyPage: React.FC = () => {
  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="md">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
            Privacy Policy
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
            At AmeriLend, we are committed to protecting your privacy and personal information. This Privacy Policy 
            explains how we collect, use, disclose, and safeguard your information when you use our website and services. 
            We comply with all applicable privacy laws, including the Gramm-Leach-Bliley Act (GLBA) and the Fair Credit 
            Reporting Act (FCRA).
          </Typography>

          {/* Information We Collect */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            2. Information We Collect
          </Typography>
          
          <Typography variant="h6" component="h3" gutterBottom>
            2.1 Personal Information
          </Typography>
          <Typography variant="body1" paragraph>
            We collect personal information that you voluntarily provide to us, including:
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
              <ListItemText primary="Government-issued identification" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Credit and financial history" />
            </ListItem>
          </List>

          <Typography variant="h6" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.2 Automatically Collected Information
          </Typography>
          <Typography variant="body1" paragraph>
            We automatically collect certain information when you visit our website:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="IP address and device information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Browser type and version" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Pages visited and time spent on our site" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Referring website and exit pages" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Cookies and similar tracking technologies" />
            </ListItem>
          </List>

          {/* How We Use Information */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            3. How We Use Your Information
          </Typography>
          <Typography variant="body1" paragraph>
            We use your information for the following purposes:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Processing loan applications and servicing loans" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Verifying identity and creditworthiness" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Communicating with you about your account and services" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Complying with legal and regulatory requirements" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Preventing fraud and ensuring security" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Improving our services and customer experience" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Marketing our products and services (with your consent)" />
            </ListItem>
          </List>

          {/* Information Sharing */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            4. How We Share Your Information
          </Typography>
          <Typography variant="body1" paragraph>
            We may share your information in the following circumstances:
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2, mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Recipient</strong></TableCell>
                  <TableCell><strong>Purpose</strong></TableCell>
                  <TableCell><strong>Information Shared</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>Credit Reporting Agencies</TableCell>
                  <TableCell>Credit verification and reporting</TableCell>
                  <TableCell>Credit history, payment information</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Service Providers</TableCell>
                  <TableCell>Processing payments, verification services</TableCell>
                  <TableCell>Necessary information for services</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Government Agencies</TableCell>
                  <TableCell>Legal compliance and investigations</TableCell>
                  <TableCell>Information required by law</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Affiliated Companies</TableCell>
                  <TableCell>Providing related financial services</TableCell>
                  <TableCell>Account and financial information</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          {/* Contact Information */}
          <Typography variant="h5" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            13. Contact Us
          </Typography>
          <Typography variant="body1" paragraph>
            If you have questions about this Privacy Policy or wish to exercise your privacy rights, 
            please contact us:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>AmeriLend Privacy Office</strong><br />
            Email: privacy@amerilend.net<br />
            Phone: 1-800-AMERILEND<br />
            Mail: Privacy Office, 123 Financial Plaza, New York, NY 10001
          </Typography>

          <Divider sx={{ my: 3 }} />
          
          <Typography variant="body2" color="text.secondary" align="center">
            This Privacy Policy is effective as of the date last updated above and applies to all 
            information collected by AmeriLend.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default PrivacyPolicyPage;