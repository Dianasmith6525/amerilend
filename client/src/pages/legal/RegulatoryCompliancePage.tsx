import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Card,
  CardContent,
  Grid,
  Chip,
} from '@mui/material';
import {
  Gavel,
  VerifiedUser,
} from '@mui/icons-material';

const CompliancePage: React.FC = () => {
  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="lg">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
            Regulatory Compliance & Consumer Protection
          </Typography>
          
          <Typography variant="body2" color="text.secondary" align="center" gutterBottom sx={{ mb: 4 }}>
            Last Updated: October 31, 2025
          </Typography>

          <Typography variant="h6" align="center" paragraph sx={{ mb: 4 }}>
            AmeriLend is committed to full compliance with all federal and state lending regulations 
            to protect consumers and ensure fair lending practices.
          </Typography>

          <Divider sx={{ mb: 4 }} />

          {/* Federal Compliance */}
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            Federal Regulatory Compliance
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Gavel color="primary" sx={{ mr: 2 }} />
                    <Typography variant="h6" color="primary">
                      Truth in Lending Act (TILA)
                    </Typography>
                  </Box>
                  <Typography variant="body2" paragraph>
                    We provide clear disclosure of loan terms, APR, and total cost of credit 
                    before you sign any loan agreement.
                  </Typography>
                  <Chip label="15 USC §1601" size="small" variant="outlined" />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <VerifiedUser color="primary" sx={{ mr: 2 }} />
                    <Typography variant="h6" color="primary">
                      Fair Credit Reporting Act (FCRA)
                    </Typography>
                  </Box>
                  <Typography variant="body2" paragraph>
                    We ensure fair and accurate credit reporting and protect your right 
                    to dispute inaccurate information.
                  </Typography>
                  <Chip label="15 USC §1681" size="small" variant="outlined" />
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Contact Information */}
          <Divider sx={{ my: 4 }} />
          
          <Typography variant="h5" component="h2" gutterBottom color="primary">
            Compliance Contact Information
          </Typography>
          <Typography variant="body1" paragraph>
            For compliance-related questions or concerns:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>AmeriLend Compliance Department</strong><br />
            Email: compliance@amerilend.net<br />
            Phone: 1-800-AMERILEND, ext. 2<br />
            Mail: Compliance Officer, 123 Financial Plaza, New York, NY 10001
          </Typography>

          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
            AmeriLend is committed to maintaining the highest standards of regulatory compliance 
            and consumer protection. We regularly review and update our policies to ensure 
            continued adherence to all applicable laws and regulations.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default CompliancePage;