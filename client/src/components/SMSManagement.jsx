// AmeriLend Platform - SMS Management React Component
import React, { useState, useEffect } from 'react';
import { 
    Card, 
    CardHeader, 
    CardContent,
    Button,
    TextField,
    Typography,
    Box,
    Alert,
    CircularProgress,
    Switch,
    FormControlLabel,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction
} from '@mui/material';
import {
    Phone,
    Send,
    History,
    Settings,
    Verified,
    Error as ErrorIcon,
    Info,
    CheckCircle
} from '@mui/icons-material';

const SMSManagement = ({ user, onUpdateUser }) => {
    const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
    const [isVerified, setIsVerified] = useState(user?.phoneVerified || false);
    const [verificationCode, setVerificationCode] = useState('');
    const [smsPreferences, setSmsPreferences] = useState({
        loanUpdates: true,
        paymentReminders: true,
        documentRequests: true,
        securityAlerts: true,
        promotionalOffers: false,
        ...user?.smsPreferences
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [verificationStep, setVerificationStep] = useState('phone'); // 'phone', 'code', 'verified'
    const [messageHistory, setMessageHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [rateLimitStatus, setRateLimitStatus] = useState(null);
    const [testMessage, setTestMessage] = useState({
        template: 'welcome',
        customMessage: ''
    });
    const [showTestDialog, setShowTestDialog] = useState(false);

    // SMS notification templates
    const notificationTypes = {
        loanUpdates: {
            label: 'Loan Status Updates',
            description: 'Notifications about loan application status changes',
            examples: ['Application submitted', 'Loan approved', 'Loan rejected']
        },
        paymentReminders: {
            label: 'Payment Reminders',
            description: 'Reminders for upcoming and overdue payments',
            examples: ['Payment due in 3 days', 'Payment overdue', 'Payment received']
        },
        documentRequests: {
            label: 'Document Requests',
            description: 'Notifications when additional documents are needed',
            examples: ['ID verification required', 'Income documents needed']
        },
        securityAlerts: {
            label: 'Security Alerts',
            description: 'Important security notifications',
            examples: ['Account locked', 'Password reset', 'Login from new device']
        },
        promotionalOffers: {
            label: 'Promotional Offers',
            description: 'Marketing messages about loan products and offers',
            examples: ['New loan products', 'Rate reductions', 'Special offers']
        }
    };

    // Message templates for testing
    const messageTemplates = {
        welcome: 'Welcome message',
        loanSubmitted: 'Loan submitted confirmation',
        paymentDue: 'Payment due reminder',
        documentRequired: 'Document required notification',
        mfaCode: 'MFA verification code'
    };

    useEffect(() => {
        loadRateLimitStatus();
    }, []);

    const loadRateLimitStatus = async () => {
        try {
            const response = await fetch('/api/sms/rate-limit-status', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setRateLimitStatus(data);
            }
        } catch (error) {
            console.error('Failed to load rate limit status:', error);
        }
    };

    const formatPhoneNumber = (value) => {
        // Remove all non-digits
        const digits = value.replace(/\D/g, '');
        
        // Format as (XXX) XXX-XXXX
        if (digits.length >= 10) {
            return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
        } else if (digits.length >= 6) {
            return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
        } else if (digits.length >= 3) {
            return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
        }
        return digits;
    };

    const handlePhoneNumberChange = (e) => {
        const formatted = formatPhoneNumber(e.target.value);
        setPhoneNumber(formatted);
    };

    const convertToE164 = (phoneNumber) => {
        const digits = phoneNumber.replace(/\D/g, '');
        return digits.length === 10 ? `+1${digits}` : `+${digits}`;
    };

    const handleStartVerification = async () => {
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const e164Number = convertToE164(phoneNumber);
            const response = await fetch('/api/sms/verify-phone', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ phoneNumber: e164Number })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Verification code sent! Check your phone.' });
                setVerificationStep('code');
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to send verification code' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmVerification = async () => {
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await fetch('/api/sms/confirm-phone', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ code: verificationCode })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Phone number verified successfully!' });
                setIsVerified(true);
                setVerificationStep('verified');
                
                // Update user data
                if (onUpdateUser) {
                    onUpdateUser({
                        phoneNumber: convertToE164(phoneNumber),
                        phoneVerified: true
                    });
                }
            } else {
                setMessage({ type: 'error', text: data.message || 'Invalid verification code' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleSavePreferences = async () => {
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await fetch('/api/user/sms-preferences', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ smsPreferences })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'SMS preferences saved successfully!' });
                
                if (onUpdateUser) {
                    onUpdateUser({ smsPreferences });
                }
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to save preferences' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleLoadHistory = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/sms/history', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setMessageHistory(data.messages || []);
                setShowHistory(true);
            } else {
                setMessage({ type: 'error', text: 'Failed to load message history' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleSendTestMessage = async () => {
        setLoading(true);
        
        try {
            const response = await fetch('/api/sms/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    phoneNumber: convertToE164(phoneNumber),
                    template: testMessage.template,
                    templateData: {
                        firstName: user?.firstName || 'User',
                        loanId: 'TEST123',
                        amount: '$5,000',
                        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                        loginUrl: `${window.location.origin}/login`,
                        paymentUrl: `${window.location.origin}/payment`
                    }
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Test message sent successfully!' });
                setShowTestDialog(false);
                loadRateLimitStatus(); // Refresh rate limit status
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to send test message' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const getVerificationIcon = () => {
        if (isVerified) {
            return <CheckCircle color="success" />;
        } else if (verificationStep === 'code') {
            return <Phone color="warning" />;
        } else {
            return <ErrorIcon color="error" />;
        }
    };

    const getRateLimitColor = (usage, limit) => {
        const percentage = usage / limit;
        if (percentage >= 0.8) return 'error';
        if (percentage >= 0.6) return 'warning';
        return 'success';
    };

    return (
        <Box sx={{ maxWidth: 800, margin: '0 auto', padding: 2 }}>
            <Typography variant="h4" gutterBottom sx={{ color: '#1565C0', fontWeight: 'bold' }}>
                SMS Notifications
            </Typography>

            {message.text && (
                <Alert 
                    severity={message.type} 
                    sx={{ mb: 2 }}
                    onClose={() => setMessage({ type: '', text: '' })}
                >
                    {message.text}
                </Alert>
            )}

            <Grid container spacing={3}>
                {/* Phone Verification Section */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%' }}>
                        <CardHeader
                            title="Phone Verification"
                            avatar={getVerificationIcon()}
                            sx={{ 
                                backgroundColor: isVerified ? '#E8F5E8' : '#FFF3E0',
                                '& .MuiCardHeader-title': { fontWeight: 'bold' }
                            }}
                        />
                        <CardContent>
                            {!isVerified ? (
                                <>
                                    {verificationStep === 'phone' && (
                                        <>
                                            <TextField
                                                fullWidth
                                                label="Phone Number"
                                                value={phoneNumber}
                                                onChange={handlePhoneNumberChange}
                                                placeholder="(555) 123-4567"
                                                variant="outlined"
                                                sx={{ mb: 2 }}
                                                InputProps={{
                                                    startAdornment: <Phone sx={{ mr: 1, color: '#666' }} />
                                                }}
                                            />
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                onClick={handleStartVerification}
                                                disabled={loading || phoneNumber.replace(/\D/g, '').length !== 10}
                                                sx={{ 
                                                    backgroundColor: '#1565C0',
                                                    '&:hover': { backgroundColor: '#0D47A1' }
                                                }}
                                            >
                                                {loading ? <CircularProgress size={24} /> : 'Send Verification Code'}
                                            </Button>
                                        </>
                                    )}

                                    {verificationStep === 'code' && (
                                        <>
                                            <Typography variant="body2" sx={{ mb: 2 }}>
                                                Enter the 6-digit code sent to {phoneNumber}
                                            </Typography>
                                            <TextField
                                                fullWidth
                                                label="Verification Code"
                                                value={verificationCode}
                                                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                                placeholder="123456"
                                                variant="outlined"
                                                sx={{ mb: 2 }}
                                            />
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => setVerificationStep('phone')}
                                                    disabled={loading}
                                                >
                                                    Back
                                                </Button>
                                                <Button
                                                    flex={1}
                                                    variant="contained"
                                                    onClick={handleConfirmVerification}
                                                    disabled={loading || verificationCode.length !== 6}
                                                    sx={{ 
                                                        backgroundColor: '#1565C0',
                                                        '&:hover': { backgroundColor: '#0D47A1' }
                                                    }}
                                                >
                                                    {loading ? <CircularProgress size={24} /> : 'Verify Code'}
                                                </Button>
                                            </Box>
                                        </>
                                    )}
                                </>
                            ) : (
                                <Box sx={{ textAlign: 'center' }}>
                                    <Verified sx={{ fontSize: 48, color: '#4CAF50', mb: 1 }} />
                                    <Typography variant="h6" color="success.main">
                                        Phone Verified
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {phoneNumber}
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => {
                                            setIsVerified(false);
                                            setVerificationStep('phone');
                                        }}
                                        sx={{ mt: 2 }}
                                    >
                                        Change Number
                                    </Button>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Rate Limit Status */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%' }}>
                        <CardHeader
                            title="Usage Status"
                            avatar={<Info />}
                            sx={{ 
                                '& .MuiCardHeader-title': { fontWeight: 'bold' }
                            }}
                        />
                        <CardContent>
                            {rateLimitStatus ? (
                                <>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Messages Sent Today
                                        </Typography>
                                        <Typography variant="h6" color={getRateLimitColor(rateLimitStatus.used, rateLimitStatus.limit)}>
                                            {rateLimitStatus.used} / {rateLimitStatus.limit}
                                        </Typography>
                                    </Box>
                                    
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Reset Time
                                        </Typography>
                                        <Typography variant="body1">
                                            {new Date(rateLimitStatus.resetTime).toLocaleTimeString()}
                                        </Typography>
                                    </Box>

                                    {isVerified && (
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            startIcon={<Send />}
                                            onClick={() => setShowTestDialog(true)}
                                            disabled={rateLimitStatus.used >= rateLimitStatus.limit}
                                        >
                                            Send Test Message
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    Loading usage status...
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* SMS Preferences */}
                <Grid item xs={12}>
                    <Card>
                        <CardHeader
                            title="Notification Preferences"
                            avatar={<Settings />}
                            sx={{ 
                                '& .MuiCardHeader-title': { fontWeight: 'bold' }
                            }}
                        />
                        <CardContent>
                            <Grid container spacing={2}>
                                {Object.entries(notificationTypes).map(([key, config]) => (
                                    <Grid item xs={12} key={key}>
                                        <Box sx={{ 
                                            border: '1px solid #E0E0E0', 
                                            borderRadius: 1, 
                                            p: 2,
                                            backgroundColor: smsPreferences[key] ? '#F3F8FF' : '#FAFAFA'
                                        }}>
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        checked={smsPreferences[key]}
                                                        onChange={(e) => setSmsPreferences({
                                                            ...smsPreferences,
                                                            [key]: e.target.checked
                                                        })}
                                                        disabled={!isVerified}
                                                    />
                                                }
                                                label={
                                                    <Box>
                                                        <Typography variant="subtitle1" fontWeight="bold">
                                                            {config.label}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            {config.description}
                                                        </Typography>
                                                        <Box sx={{ mt: 1 }}>
                                                            {config.examples.map((example, index) => (
                                                                <Chip
                                                                    key={index}
                                                                    label={example}
                                                                    size="small"
                                                                    variant="outlined"
                                                                    sx={{ mr: 0.5, mb: 0.5 }}
                                                                />
                                                            ))}
                                                        </Box>
                                                    </Box>
                                                }
                                            />
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>

                            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                <Button
                                    variant="contained"
                                    onClick={handleSavePreferences}
                                    disabled={loading || !isVerified}
                                    sx={{ 
                                        backgroundColor: '#1565C0',
                                        '&:hover': { backgroundColor: '#0D47A1' }
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} /> : 'Save Preferences'}
                                </Button>

                                <Button
                                    variant="outlined"
                                    startIcon={<History />}
                                    onClick={handleLoadHistory}
                                    disabled={loading || !isVerified}
                                >
                                    View History
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Test Message Dialog */}
            <Dialog open={showTestDialog} onClose={() => setShowTestDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Send Test Message</DialogTitle>
                <DialogContent>
                    <FormControl fullWidth sx={{ mt: 1, mb: 2 }}>
                        <InputLabel>Message Template</InputLabel>
                        <Select
                            value={testMessage.template}
                            onChange={(e) => setTestMessage({ ...testMessage, template: e.target.value })}
                            label="Message Template"
                        >
                            {Object.entries(messageTemplates).map(([key, label]) => (
                                <MenuItem key={key} value={key}>{label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <Typography variant="body2" color="text.secondary">
                        This will send a test message to your verified phone number: {phoneNumber}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowTestDialog(false)}>Cancel</Button>
                    <Button 
                        onClick={handleSendTestMessage} 
                        variant="contained"
                        disabled={loading}
                        sx={{ 
                            backgroundColor: '#1565C0',
                            '&:hover': { backgroundColor: '#0D47A1' }
                        }}
                    >
                        {loading ? <CircularProgress size={24} /> : 'Send Test'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Message History Dialog */}
            <Dialog open={showHistory} onClose={() => setShowHistory(false)} maxWidth="md" fullWidth>
                <DialogTitle>Message History</DialogTitle>
                <DialogContent>
                    {messageHistory.length > 0 ? (
                        <List>
                            {messageHistory.map((msg, index) => (
                                <ListItem key={index} divider>
                                    <ListItemText
                                        primary={msg.message}
                                        secondary={`${new Date(msg.sentAt).toLocaleString()} - Status: ${msg.status}`}
                                    />
                                    <ListItemSecondaryAction>
                                        <Chip 
                                            label={msg.status} 
                                            size="small"
                                            color={msg.status === 'delivered' ? 'success' : 
                                                   msg.status === 'failed' ? 'error' : 'default'}
                                        />
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    ) : (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                            No message history available.
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowHistory(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SMSManagement;