import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  TrendingUp,
  Security,
  Calculate,
  Home,
  Business,
  AccountBalance,
  CheckCircle,
} from '@mui/icons-material';

interface EducationTopic {
  title: string;
  description: string;
  icon: React.ReactElement;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  articles: string[];
  estimatedTime: string;
  color: 'primary' | 'secondary' | 'success' | 'warning';
}

const FinancialEducationHub: React.FC = () => {
  const topics: EducationTopic[] = [
    {
      title: "Building Credit from Scratch",
      description: "Learn how to establish and improve your credit score, even with no credit history",
      icon: <TrendingUp />,
      level: 'Beginner',
      estimatedTime: '15 min read',
      color: 'primary',
      articles: [
        "Understanding Credit Scores",
        "First Credit Card Tips",
        "Building Credit Without Debt",
        "How to Monitor Your Credit",
        "Common Credit Mistakes to Avoid"
      ]
    },
    {
      title: "Personal Loan Basics",
      description: "Everything you need to know about personal loans, rates, and terms",
      icon: <AccountBalance />,
      level: 'Beginner',
      estimatedTime: '12 min read',
      color: 'secondary',
      articles: [
        "Personal Loan vs Credit Card",
        "Understanding APR and Fees",
        "How to Compare Loan Offers",
        "Secured vs Unsecured Loans",
        "When to Consider a Personal Loan"
      ]
    },
    {
      title: "Smart Financial Planning",
      description: "Tools and strategies for managing your money and achieving financial goals",
      icon: <Calculate />,
      level: 'Intermediate',
      estimatedTime: '20 min read',
      color: 'success',
      articles: [
        "Creating a Monthly Budget",
        "Emergency Fund Planning",
        "Debt Consolidation Strategies",
        "Setting Financial Goals",
        "Investment Basics for Beginners"
      ]
    },
    {
      title: "Home Ownership Journey",
      description: "Navigate the path to homeownership with confidence and knowledge",
      icon: <Home />,
      level: 'Intermediate',
      estimatedTime: '25 min read',
      color: 'warning',
      articles: [
        "Preparing for a Mortgage",
        "Down Payment Strategies",
        "Understanding Home Loans",
        "First-Time Buyer Programs",
        "Home Buying Process Timeline"
      ]
    },
    {
      title: "Business Financing",
      description: "Learn about funding options for starting or growing your business",
      icon: <Business />,
      level: 'Advanced',
      estimatedTime: '30 min read',
      color: 'primary',
      articles: [
        "Business Loan Types",
        "Preparing Financial Statements",
        "SBA Loan Programs",
        "Alternative Business Funding",
        "Building Business Credit"
      ]
    },
    {
      title: "Financial Security",
      description: "Protect yourself and your family from financial fraud and scams",
      icon: <Security />,
      level: 'Beginner',
      estimatedTime: '10 min read',
      color: 'secondary',
      articles: [
        "Identity Theft Protection",
        "Recognizing Financial Scams",
        "Safe Online Banking",
        "Insurance Basics",
        "Estate Planning 101"
      ]
    }
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'success';
      case 'Intermediate': return 'warning';
      case 'Advanced': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.default', py: 8 }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h2" component="h2" gutterBottom>
            Financial Education Center
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Build your financial knowledge with our comprehensive guides and resources
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Knowledge is power when it comes to making smart financial decisions. 
            Our education center is designed to help you succeed on your financial journey.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {topics.map((topic, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        color: `${topic.color}.main`, 
                        mr: 2,
                        bgcolor: `${topic.color}.light`,
                        borderRadius: '50%',
                        p: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {React.cloneElement(topic.icon, { sx: { fontSize: 32 } })}
                    </Box>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        {topic.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip
                          label={topic.level}
                          size="small"
                          color={getLevelColor(topic.level) as any}
                        />
                        <Chip
                          label={topic.estimatedTime}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </Box>

                  <Typography variant="body2" color="text.secondary" paragraph>
                    {topic.description}
                  </Typography>

                  <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                    What You'll Learn:
                  </Typography>
                  <List dense>
                    {topic.articles.slice(0, 3).map((article, articleIndex) => (
                      <ListItem key={articleIndex} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckCircle color="success" sx={{ fontSize: 16 }} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={article} 
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                    {topic.articles.length > 3 && (
                      <ListItem sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckCircle color="success" sx={{ fontSize: 16 }} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={`+${topic.articles.length - 3} more topics`}
                          primaryTypographyProps={{ 
                            variant: 'body2',
                            fontStyle: 'italic',
                            color: 'text.secondary'
                          }}
                        />
                      </ListItem>
                    )}
                  </List>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button 
                    variant="contained" 
                    color={topic.color}
                    fullWidth
                    size="large"
                    onClick={() => {
                      // Navigate to education section or modal
                      window.alert(`Coming Soon: ${topic.title} education module!`);
                    }}
                  >
                    Start Learning
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Typography variant="h5" gutterBottom>
            Ready to Apply Your Knowledge?
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Use what you've learned to make informed decisions about your loan application
          </Typography>
          <Button 
            variant="contained" 
            size="large"
            sx={{ px: 4, py: 1.5 }}
            onClick={() => window.location.href = '/loans/apply'}
          >
            Apply for a Loan
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default FinancialEducationHub;