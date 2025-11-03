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
  Chip,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { 
  Security, 
  Gavel, 
  VerifiedUser, 
  AccountBalance,
  Shield,
  Assignment
} from '@mui/icons-material';

const CompliancePage: React.FC = () => {
  const complianceFeatures = [
    {
      icon: <Security />,
      title: "Data Security",
      description: "Bank-level encryption and security protocols to protect your personal information."
    },
    {
      icon: <Gavel />,
      title: "Legal Compliance",
      description: "Full compliance with federal and state lending regulations and consumer protection laws."
    },
    {
      icon: <VerifiedUser />,
      title: "Identity Verification",
      description: "Robust identity verification processes to prevent fraud and ensure security."
    },
    {
      icon: <AccountBalance />,
      title: "Fair Lending",
      description: "Equal opportunity lending practices that comply with anti-discrimination laws."
    },
    {
      icon: <Shield />,
      title: "Privacy Protection",
      description: "Strict privacy controls and opt-out options for marketing communications."
    },
    {
      icon: <Assignment />,
      title: "Transparent Terms",
      description: "Clear, honest disclosure of all loan terms, fees, and conditions."
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
          Regulatory Compliance & Consumer Protection
        </Typography>
        
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
          AmeriLend is committed to the highest standards of regulatory compliance and consumer protection
        </Typography>

        <Divider sx={{ mb: 4 }} />

        {/* Compliance Features Grid */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom align="center" color="primary">
            Our Commitment to Compliance
          </Typography>
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {complianceFeatures.map((feature, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card sx={{ height: '100%', display: 'flex', alignItems: 'center' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ color: 'primary.main', fontSize: 40 }}>
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            1. LICENSING AND REGISTRATION
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend Financial Services LLC is a licensed lender operating under the following authorizations:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Nationwide Multistate Licensing System (NMLS) ID: 123456" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Licensed in all 50 states and the District of Columbia" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Member of the Online Lenders Alliance (OLA)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Registered with the Consumer Financial Protection Bureau (CFPB)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Compliant with state-specific lending regulations" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            2. FEDERAL COMPLIANCE
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.1 Truth in Lending Act (TILA)
          </Typography>
          <Typography variant="body1" paragraph>
            We provide clear and conspicuous disclosure of:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Annual Percentage Rate (APR)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Finance charges and total cost of credit" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Payment schedule and total of payments" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Right of rescission (when applicable)" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.2 Fair Credit Reporting Act (FCRA)
          </Typography>
          <Typography variant="body1" paragraph>
            Our credit reporting practices include:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Obtaining proper authorization before accessing credit reports" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Providing adverse action notices when required" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Accurate reporting to credit bureaus" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Timely investigation of credit report disputes" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            2.3 Equal Credit Opportunity Act (ECOA)
          </Typography>
          <Typography variant="body1" paragraph>
            We ensure fair lending by:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Not discriminating based on protected characteristics" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Providing adverse action notices with specific reasons" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Maintaining records as required by regulation" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Training staff on fair lending practices" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            3. CONSUMER PROTECTION MEASURES
          </Typography>
          
          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            3.1 Responsible Lending Practices
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Comprehensive ability-to-repay assessment" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Income and employment verification" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Debt-to-income ratio analysis" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Clear explanation of loan terms and obligations" />
            </ListItem>
          </List>

          <Typography variant="h5" component="h3" gutterBottom sx={{ mt: 3 }}>
            3.2 Data Security and Privacy
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="256-bit SSL encryption for all data transmission" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Advanced encryption for stored customer data" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Multi-factor authentication for account access" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Regular security audits and penetration testing" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Compliance with state data breach notification laws" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            4. ANTI-MONEY LAUNDERING (AML) COMPLIANCE
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend maintains a comprehensive AML program that includes:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Customer Identification Program (CIP)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Beneficial ownership identification" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Suspicious Activity Reporting (SAR)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Office of Foreign Assets Control (OFAC) screening" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Currency Transaction Reporting (CTR)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Ongoing monitoring and risk assessment" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            5. STATE-SPECIFIC COMPLIANCE
          </Typography>
          <Typography variant="body1" paragraph>
            We comply with all applicable state laws and regulations, including:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="State usury laws and interest rate caps" />
            </ListItem>
            <ListItem>
              <ListItemText primary="State licensing and registration requirements" />
            </ListItem>
            <ListItem>
              <ListItemText primary="State-specific disclosure requirements" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Collection practice limitations" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Data privacy laws (including CCPA, CDPA, etc.)" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            6. COMPLAINT RESOLUTION PROCESS
          </Typography>
          <Typography variant="body1" paragraph>
            If you have a complaint or concern, please contact us using any of the following methods:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Customer Service: 1-800-AMERILEND" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Email: complaints@amerilend.net" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Online complaint form on our website" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Written correspondence to our corporate address" />
            </ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            We will acknowledge your complaint within 24 hours and provide a response within 15 business days. 
            If you are not satisfied with our response, you may file a complaint with:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Consumer Financial Protection Bureau (CFPB): consumerfinance.gov" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Your state's banking or financial services regulator" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Better Business Bureau (BBB)" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            7. REGULATORY EXAMINATION AND OVERSIGHT
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend is subject to regular examination and oversight by:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="State banking regulators in licensed jurisdictions" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Consumer Financial Protection Bureau (CFPB)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Federal Trade Commission (FTC)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Internal audit and compliance monitoring" />
            </ListItem>
          </List>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            8. INDUSTRY MEMBERSHIPS AND CERTIFICATIONS
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            <Chip label="Online Lenders Alliance (OLA)" color="primary" variant="outlined" />
            <Chip label="American Financial Services Association (AFSA)" color="primary" variant="outlined" />
            <Chip label="Conference of State Bank Supervisors (CSBS)" color="primary" variant="outlined" />
            <Chip label="SOC 2 Type II Certified" color="secondary" variant="outlined" />
            <Chip label="ISO 27001 Certified" color="secondary" variant="outlined" />
          </Box>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            9. CONTINUOUS IMPROVEMENT
          </Typography>
          <Typography variant="body1" paragraph>
            We are committed to continuous improvement in our compliance program through:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Regular training for all employees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Annual third-party compliance audits" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Ongoing monitoring of regulatory changes" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Customer feedback integration" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Technology updates and security enhancements" />
            </ListItem>
          </List>
        </Box>

        <Divider sx={{ my: 4 }} />
        
        <Typography variant="body2" color="text.secondary" align="center">
          © 2025 AmeriLend Financial Services LLC. All rights reserved. | NMLS ID: 123456<br />
          Licensed Lender | Equal Housing Opportunity | Member FDIC
        </Typography>
      </Paper>
    </Container>
  );
};

export default CompliancePage;