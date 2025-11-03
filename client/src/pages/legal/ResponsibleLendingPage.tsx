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
  Alert,
} from '@mui/material';
import {
  School,
  TrendingUp,
  Security,
  Support,
} from '@mui/icons-material';

const ResponsibleLendingPage: React.FC = () => {
  return (
    <Box sx={{ py: 4 }}>
      <Container maxWidth="lg">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
            Responsible Lending Practices
          </Typography>
          
          <Typography variant="body2" color="text.secondary" align="center" gutterBottom sx={{ mb: 4 }}>
            Last Updated: October 31, 2025
          </Typography>

          <Typography variant="h6" align="center" paragraph sx={{ mb: 4 }}>
            At AmeriLend, we are committed to responsible lending practices that protect borrowers 
            and promote financial wellness in our communities.
          </Typography>

          <Alert severity="info" sx={{ mb: 4 }}>
            We believe that responsible lending is not just good business practice—it's the right thing to do. 
            Our goal is to help you achieve your financial objectives while ensuring you can comfortably 
            manage your loan obligations.
          </Alert>

          <Divider sx={{ mb: 4 }} />

          {/* Our Commitment */}
          <Typography variant="h4" component="h2" gutterBottom color="primary">
            Our Commitment to Responsible Lending
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={3}>
              <Card elevation={2} sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <School color="primary" sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" color="primary" gutterBottom>
                    Financial Education
                  </Typography>
                  <Typography variant="body2">
                    We provide resources and guidance to help you make informed financial decisions.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card elevation={2} sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <TrendingUp color="primary" sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" color="primary" gutterBottom>
                    Sustainable Lending
                  </Typography>
                  <Typography variant="body2">
                    We ensure loans are structured for your long-term financial success.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card elevation={2} sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Security color="primary" sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" color="primary" gutterBottom>
                    Transparent Terms
                  </Typography>
                  <Typography variant="body2">
                    Clear, honest communication about all loan terms and conditions.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card elevation={2} sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Support color="primary" sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" color="primary" gutterBottom>
                    Ongoing Support
                  </Typography>
                  <Typography variant="body2">
                    Dedicated customer service to help you throughout your loan journey.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Lending Standards */}
          <Typography variant="h4" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            Our Lending Standards
          </Typography>
          
          <Typography variant="h6" component="h3" gutterBottom>
            Ability to Repay Assessment
          </Typography>
          <Typography variant="body1" paragraph>
            Before approving any loan, we conduct a thorough assessment of your ability to repay, considering:
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Current income and employment stability"
                secondary="We verify your income through multiple sources to ensure accuracy"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Existing debt obligations"
                secondary="We review your current debts to calculate a realistic debt-to-income ratio"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Credit history and score"
                secondary="We consider your credit history while offering opportunities for credit building"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Monthly expenses and living costs"
                secondary="We factor in your essential expenses to ensure loan payments are manageable"
              />
            </ListItem>
          </List>

          <Typography variant="h6" component="h3" gutterBottom sx={{ mt: 3 }}>
            Fair and Consistent Underwriting
          </Typography>
          <Typography variant="body1" paragraph>
            Our underwriting process is designed to be fair, consistent, and free from bias:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="Standardized criteria applied to all applicants" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Regular training for underwriting staff on fair lending practices" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Automated systems to reduce human bias in decision-making" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Regular audits to ensure compliance with fair lending laws" />
            </ListItem>
          </List>

          {/* Financial Education */}
          <Typography variant="h4" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            Financial Education Resources
          </Typography>
          <Typography variant="body1" paragraph>
            We believe informed borrowers make better financial decisions. That's why we provide:
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <Card elevation={1}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    Pre-Application Counseling
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemText primary="Understanding loan terms and conditions" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Calculating total cost of borrowing" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Exploring alternatives to borrowing" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Budget planning and debt management" />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card elevation={1}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    Ongoing Financial Wellness
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemText primary="Monthly financial wellness newsletters" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Free financial planning tools and calculators" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Webinars on money management topics" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Access to certified financial counselors" />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Customer Protection */}
          <Typography variant="h4" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            Customer Protection Measures
          </Typography>
          
          <Typography variant="h6" component="h3" gutterBottom>
            Preventing Over-Indebtedness
          </Typography>
          <Typography variant="body1" paragraph>
            We take active steps to prevent customers from taking on more debt than they can handle:
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Debt-to-income ratio limits"
                secondary="We typically limit total monthly debt payments to 43% of gross monthly income"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Cooling-off periods for additional loans"
                secondary="Waiting periods before customers can apply for additional credit"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Alternative product recommendations"
                secondary="We may suggest different loan products that better fit your financial situation"
              />
            </ListItem>
          </List>

          <Typography variant="h6" component="h3" gutterBottom sx={{ mt: 3 }}>
            Hardship Assistance Programs
          </Typography>
          <Typography variant="body1" paragraph>
            Life happens, and we're here to help when you face financial difficulties:
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Payment deferment options"
                secondary="Temporary payment relief for qualifying hardship situations"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Loan modification programs"
                secondary="Restructuring loans to make payments more manageable"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Financial counseling referrals"
                secondary="Connections to certified credit counseling agencies"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Workout agreements"
                secondary="Customized payment plans to help you get back on track"
              />
            </ListItem>
          </List>

          {/* Community Impact */}
          <Typography variant="h4" component="h2" gutterBottom color="primary" sx={{ mt: 4 }}>
            Community Impact and Social Responsibility
          </Typography>
          <Typography variant="body1" paragraph>
            AmeriLend is committed to making a positive impact in the communities we serve:
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <Card elevation={1}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    Financial Inclusion
                  </Typography>
                  <Typography variant="body2">
                    We strive to provide access to credit for underserved communities while 
                    maintaining responsible lending standards.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card elevation={1}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    Community Partnerships
                  </Typography>
                  <Typography variant="body2">
                    We partner with local organizations to provide financial education 
                    and resources to community members.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card elevation={1}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    Economic Development
                  </Typography>
                  <Typography variant="body2">
                    Our lending supports local economic growth through business loans 
                    and home financing programs.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Contact for Help */}
          <Divider sx={{ my: 4 }} />
          
          <Typography variant="h5" component="h2" gutterBottom color="primary">
            Need Help or Have Concerns?
          </Typography>
          <Typography variant="body1" paragraph>
            If you're experiencing financial difficulties or have concerns about your loan:
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Customer Care Team</strong><br />
            Phone: 1-800-AMERILEND<br />
            Email: customercare@amerilend.net<br />
            <br />
            <strong>Financial Hardship Department</strong><br />
            Phone: 1-800-AMERILEND, ext. 3<br />
            Email: hardship@amerilend.net
          </Typography>

          <Alert severity="success" sx={{ mt: 4 }}>
            <Typography variant="body2">
              <strong>Remember:</strong> We want you to succeed with your loan. Don't hesitate to reach out 
              if you need help or if your financial situation changes. Early communication can often 
              prevent serious problems and help us find solutions that work for you.
            </Typography>
          </Alert>
        </Paper>
      </Container>
    </Box>
  );
};

export default ResponsibleLendingPage;