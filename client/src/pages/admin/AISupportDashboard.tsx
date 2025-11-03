import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  SmartToy,
  TrendingUp,
  QuestionAnswer,
  ThumbUp,
  ThumbDown,
  Visibility,
  Search,
  Refresh,
} from '@mui/icons-material';

interface AIInteraction {
  id: string;
  sessionId: string;
  userId?: string;
  userMessage: string;
  botResponse: string;
  intent: string;
  confidence: number;
  timestamp: Date;
  feedback?: 'positive' | 'negative';
  escalated: boolean;
  resolved: boolean;
}

interface AIMetrics {
  totalInteractions: number;
  averageConfidence: number;
  escalationRate: number;
  satisfactionRate: number;
  topIntents: { intent: string; count: number }[];
  responseTime: number;
}

const AISupportDashboard: React.FC = () => {
  const [interactions, setInteractions] = useState<AIInteraction[]>([]);
  const [metrics, setMetrics] = useState<AIMetrics | null>(null);
  const [selectedInteraction, setSelectedInteraction] = useState<AIInteraction | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [filterIntent, setFilterIntent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('today');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [filterIntent, dateRange]);

  const loadDashboardData = async () => {
    setLoading(true);
    
    // Simulate API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock data
    const mockInteractions: AIInteraction[] = [
      {
        id: '1',
        sessionId: 'sess_001',
        userId: 'user_123',
        userMessage: 'What are your current interest rates?',
        botResponse: 'Our current interest rates range from 5.99% to 24.99% APR...',
        intent: 'rates',
        confidence: 0.95,
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        feedback: 'positive',
        escalated: false,
        resolved: true
      },
      {
        id: '2',
        sessionId: 'sess_002',
        userMessage: 'I want to apply for a business loan',
        botResponse: 'I\'d be happy to help you with a business loan application...',
        intent: 'business-loans',
        confidence: 0.92,
        timestamp: new Date(Date.now() - 1000 * 60 * 45),
        escalated: false,
        resolved: true
      },
      {
        id: '3',
        sessionId: 'sess_003',
        userMessage: 'My payment was rejected, what should I do?',
        botResponse: 'I understand your payment was rejected. Let me help you...',
        intent: 'payment-issues',
        confidence: 0.78,
        timestamp: new Date(Date.now() - 1000 * 60 * 60),
        feedback: 'negative',
        escalated: true,
        resolved: false
      },
      {
        id: '4',
        sessionId: 'sess_004',
        userMessage: 'Can I get a crypto-collateralized loan?',
        botResponse: 'Yes! AmeriLend offers crypto-collateralized loans...',
        intent: 'web3',
        confidence: 0.88,
        timestamp: new Date(Date.now() - 1000 * 60 * 75),
        feedback: 'positive',
        escalated: false,
        resolved: true
      },
      {
        id: '5',
        sessionId: 'sess_005',
        userMessage: 'I forgot my password and can\'t login',
        botResponse: 'I can help you reset your password...',
        intent: 'security',
        confidence: 0.91,
        timestamp: new Date(Date.now() - 1000 * 60 * 90),
        escalated: false,
        resolved: true
      }
    ];

    const mockMetrics: AIMetrics = {
      totalInteractions: 1547,
      averageConfidence: 0.87,
      escalationRate: 0.12,
      satisfactionRate: 0.84,
      topIntents: [
        { intent: 'rates', count: 423 },
        { intent: 'application', count: 312 },
        { intent: 'payments', count: 287 },
        { intent: 'documents', count: 198 },
        { intent: 'security', count: 156 }
      ],
      responseTime: 1.2
    };

    setInteractions(mockInteractions);
    setMetrics(mockMetrics);
    setLoading(false);
  };

  const handleViewDetails = (interaction: AIInteraction) => {
    setSelectedInteraction(interaction);
    setDetailsOpen(true);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'success';
    if (confidence >= 0.7) return 'warning';
    return 'error';
  };

  const getIntentColor = (intent: string) => {
    const colors: { [key: string]: any } = {
      'rates': 'primary',
      'application': 'secondary',
      'payments': 'info',
      'documents': 'warning',
      'security': 'error',
      'web3': 'success'
    };
    return colors[intent] || 'default';
  };

  const filteredInteractions = interactions.filter(interaction => {
    const matchesIntent = !filterIntent || interaction.intent === filterIntent;
    const matchesSearch = !searchQuery || 
      interaction.userMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interaction.botResponse.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIntent && matchesSearch;
  });

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Loading AI Support Dashboard...</Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SmartToy color="primary" />
          AI Support Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Monitor and analyze AI customer support interactions
        </Typography>
      </Box>

      {/* Metrics Cards */}
      {metrics && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Total Interactions
                    </Typography>
                    <Typography variant="h4">
                      {metrics.totalInteractions.toLocaleString()}
                    </Typography>
                  </Box>
                  <QuestionAnswer color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Avg Confidence
                    </Typography>
                    <Typography variant="h4">
                      {(metrics.averageConfidence * 100).toFixed(1)}%
                    </Typography>
                  </Box>
                  <TrendingUp color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Escalation Rate
                    </Typography>
                    <Typography variant="h4">
                      {(metrics.escalationRate * 100).toFixed(1)}%
                    </Typography>
                  </Box>
                  <TrendingUp color="warning" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Satisfaction Rate
                    </Typography>
                    <Typography variant="h4">
                      {(metrics.satisfactionRate * 100).toFixed(1)}%
                    </Typography>
                  </Box>
                  <ThumbUp color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Top Intents */}
      {metrics && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Recent Interactions
              </Typography>
              
              {/* Filters */}
              <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <TextField
                  size="small"
                  placeholder="Search interactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Intent</InputLabel>
                  <Select
                    value={filterIntent}
                    onChange={(e) => setFilterIntent(e.target.value)}
                    label="Intent"
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="rates">Rates</MenuItem>
                    <MenuItem value="application">Application</MenuItem>
                    <MenuItem value="payments">Payments</MenuItem>
                    <MenuItem value="documents">Documents</MenuItem>
                    <MenuItem value="security">Security</MenuItem>
                    <MenuItem value="web3">Web3</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Date Range</InputLabel>
                  <Select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    label="Date Range"
                  >
                    <MenuItem value="today">Today</MenuItem>
                    <MenuItem value="week">This Week</MenuItem>
                    <MenuItem value="month">This Month</MenuItem>
                  </Select>
                </FormControl>
                
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={loadDashboardData}
                >
                  Refresh
                </Button>
              </Box>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Time</TableCell>
                      <TableCell>User Message</TableCell>
                      <TableCell>Intent</TableCell>
                      <TableCell>Confidence</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredInteractions.map((interaction) => (
                      <TableRow key={interaction.id}>
                        <TableCell>
                          {interaction.timestamp.toLocaleTimeString()}
                        </TableCell>
                        <TableCell sx={{ maxWidth: 200 }}>
                          {interaction.userMessage.substring(0, 50)}...
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={interaction.intent}
                            color={getIntentColor(interaction.intent)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`${(interaction.confidence * 100).toFixed(0)}%`}
                            color={getConfidenceColor(interaction.confidence)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            {interaction.escalated && (
                              <Chip label="Escalated" color="warning" size="small" />
                            )}
                            {interaction.feedback === 'positive' && (
                              <ThumbUp color="success" fontSize="small" />
                            )}
                            {interaction.feedback === 'negative' && (
                              <ThumbDown color="error" fontSize="small" />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleViewDetails(interaction)}
                          >
                            <Visibility />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Top Intents
              </Typography>
              <List>
                {metrics.topIntents.map((item, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                            {item.intent}
                          </Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {item.count}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <LinearProgress
                          variant="determinate"
                          value={(item.count / metrics.totalInteractions) * 100}
                          sx={{ mt: 1 }}
                        />
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Interaction Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Interaction Details
        </DialogTitle>
        <DialogContent>
          {selectedInteraction && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Session ID
                  </Typography>
                  <Typography variant="body2">
                    {selectedInteraction.sessionId}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Timestamp
                  </Typography>
                  <Typography variant="body2">
                    {selectedInteraction.timestamp.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Intent
                  </Typography>
                  <Chip
                    label={selectedInteraction.intent}
                    color={getIntentColor(selectedInteraction.intent)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Confidence
                  </Typography>
                  <Chip
                    label={`${(selectedInteraction.confidence * 100).toFixed(1)}%`}
                    color={getConfidenceColor(selectedInteraction.confidence)}
                    size="small"
                  />
                </Grid>
              </Grid>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                User Message
              </Typography>
              <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
                <Typography variant="body2">
                  {selectedInteraction.userMessage}
                </Typography>
              </Paper>
              
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Bot Response
              </Typography>
              <Paper sx={{ p: 2, bgcolor: '#e3f2fd' }}>
                <Typography variant="body2">
                  {selectedInteraction.botResponse}
                </Typography>
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>
            Close
          </Button>
          <Button variant="contained">
            Improve Response
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AISupportDashboard;