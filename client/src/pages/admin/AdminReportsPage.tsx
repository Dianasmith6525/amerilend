import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Divider,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import {
  TrendingUp,
  AssessmentOutlined,
  Download,
  DateRange,
} from '@mui/icons-material';

const AdminReportsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<string>('30');
  const [reportType, setReportType] = useState<string>('overview');

  // Mock data for charts
  const applicationTrendData = [
    { month: 'Jan', applications: 45, approved: 32, rejected: 13 },
    { month: 'Feb', applications: 52, approved: 38, rejected: 14 },
    { month: 'Mar', applications: 61, approved: 45, rejected: 16 },
    { month: 'Apr', applications: 58, approved: 41, rejected: 17 },
    { month: 'May', applications: 70, approved: 52, rejected: 18 },
    { month: 'Jun', applications: 68, approved: 50, rejected: 18 },
    { month: 'Jul', applications: 75, approved: 58, rejected: 17 },
    { month: 'Aug', applications: 82, approved: 64, rejected: 18 },
  ];

  const loanTypeDistribution = [
    { name: 'Personal Loans', value: 45, color: '#1a365d' },
    { name: 'Auto Loans', value: 25, color: '#2c5f8a' },
    { name: 'Home Loans', value: 20, color: '#d4af37' },
    { name: 'Business Loans', value: 10, color: '#e6c54a' },
  ];

  const revenueData = [
    { month: 'Jan', revenue: 125000, interest: 35000, fees: 12000 },
    { month: 'Feb', revenue: 142000, interest: 38000, fees: 14000 },
    { month: 'Mar', revenue: 168000, interest: 45000, fees: 16000 },
    { month: 'Apr', revenue: 155000, interest: 42000, fees: 15000 },
    { month: 'May', revenue: 185000, interest: 52000, fees: 18000 },
    { month: 'Jun', revenue: 178000, interest: 48000, fees: 17000 },
    { month: 'Jul', revenue: 195000, interest: 55000, fees: 19000 },
    { month: 'Aug', revenue: 210000, interest: 60000, fees: 21000 },
  ];

  const approvalRatesData = [
    { category: 'Credit Score 750+', rate: 92 },
    { category: 'Credit Score 700-749', rate: 78 },
    { category: 'Credit Score 650-699', rate: 58 },
    { category: 'Credit Score 600-649', rate: 35 },
    { category: 'Credit Score < 600', rate: 15 },
  ];

  const userGrowthData = [
    { month: 'Jan', total: 1250, active: 980, inactive: 270 },
    { month: 'Feb', total: 1420, active: 1150, inactive: 270 },
    { month: 'Mar', total: 1680, active: 1380, inactive: 300 },
    { month: 'Apr', total: 1850, active: 1520, inactive: 330 },
    { month: 'May', total: 2100, active: 1750, inactive: 350 },
    { month: 'Jun', total: 2280, active: 1900, inactive: 380 },
    { month: 'Jul', total: 2520, active: 2120, inactive: 400 },
    { month: 'Aug', total: 2750, active: 2320, inactive: 430 },
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const handleExportReport = () => {
    // Mock export functionality
    console.log('Exporting report...');
    alert('Report export functionality will be implemented with backend integration');
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Reports & Analytics
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <MenuItem value="7">Last 7 Days</MenuItem>
                <MenuItem value="30">Last 30 Days</MenuItem>
                <MenuItem value="90">Last 90 Days</MenuItem>
                <MenuItem value="365">Last Year</MenuItem>
                <MenuItem value="all">All Time</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExportReport}
            >
              Export Report
            </Button>
          </Box>
        </Box>

        <ToggleButtonGroup
          value={reportType}
          exclusive
          onChange={(_, value) => value && setReportType(value)}
          aria-label="report type"
        >
          <ToggleButton value="overview" aria-label="overview">
            <AssessmentOutlined sx={{ mr: 1 }} />
            Overview
          </ToggleButton>
          <ToggleButton value="applications" aria-label="applications">
            <DateRange sx={{ mr: 1 }} />
            Applications
          </ToggleButton>
          <ToggleButton value="revenue" aria-label="revenue">
            <TrendingUp sx={{ mr: 1 }} />
            Revenue
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Total Applications
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                561
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                ↑ 12.5% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Approval Rate
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'success.main' }}>
                76.8%
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                ↑ 3.2% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Total Revenue
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                $1.36M
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                ↑ 18.7% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Active Users
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                2,320
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                ↑ 9.4% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Application Trends */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Application Trends
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={applicationTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="applications"
                  stroke="#1a365d"
                  strokeWidth={2}
                  name="Total Applications"
                />
                <Line
                  type="monotone"
                  dataKey="approved"
                  stroke="#2e7d32"
                  strokeWidth={2}
                  name="Approved"
                />
                <Line
                  type="monotone"
                  dataKey="rejected"
                  stroke="#d32f2f"
                  strokeWidth={2}
                  name="Rejected"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Loan Type Distribution */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Loan Type Distribution
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={loanTypeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {loanTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Revenue Breakdown */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Revenue Breakdown
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stackId="1"
                  stroke="#1a365d"
                  fill="#1a365d"
                  name="Total Revenue"
                />
                <Area
                  type="monotone"
                  dataKey="interest"
                  stackId="2"
                  stroke="#d4af37"
                  fill="#d4af37"
                  name="Interest Income"
                />
                <Area
                  type="monotone"
                  dataKey="fees"
                  stackId="3"
                  stroke="#e6c54a"
                  fill="#e6c54a"
                  name="Fees"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Approval Rates by Credit Score */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Approval Rates by Credit Score
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={approvalRatesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" unit="%" />
                <YAxis dataKey="category" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="rate" fill="#1a365d" name="Approval Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* User Growth */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              User Growth & Activity
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#1a365d" name="Total Users" />
                <Bar dataKey="active" fill="#2e7d32" name="Active Users" />
                <Bar dataKey="inactive" fill="#9e9e9e" name="Inactive Users" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AdminReportsPage;
