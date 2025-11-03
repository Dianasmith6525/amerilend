import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  Avatar,
  Fab,
  Collapse,
  Chip,
  Button,
  CircularProgress,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Chat,
  Send,
  Close,
  SmartToy,
  AttachFile,
  Mic,
  MicOff,
  Phone,
  Email,
  Help,
  AccountBalance,
  Payment,
  Security,
  Schedule,
  TrendingUp,
  SupportAgent,
} from '@mui/icons-material';

interface Message {
  id: string;
  type: 'user' | 'bot' | 'system';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  attachments?: File[];
  isTyping?: boolean;
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactElement;
  category: string;
  action: string;
}

const AIChatSupport: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const quickActions: QuickAction[] = [
    { id: '1', label: 'Loan Application Status', icon: <AccountBalance />, category: 'loans', action: 'check_loan_status' },
    { id: '2', label: 'Payment Information', icon: <Payment />, category: 'payments', action: 'payment_info' },
    { id: '3', label: 'Interest Rates', icon: <TrendingUp />, category: 'rates', action: 'current_rates' },
    { id: '4', label: 'Required Documents', icon: <AttachFile />, category: 'documents', action: 'document_list' },
    { id: '5', label: 'Account Security', icon: <Security />, category: 'security', action: 'security_help' },
    { id: '6', label: 'Schedule Appointment', icon: <Schedule />, category: 'support', action: 'schedule_meeting' },
    { id: '7', label: 'Loan Calculator', icon: <Help />, category: 'calculator', action: 'loan_calculator' },
    { id: '8', label: 'Contact Human Agent', icon: <SupportAgent />, category: 'human', action: 'human_agent' },
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      initializeChat();
    }
  }, [isOpen, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeChat = () => {
    const welcomeMessage: Message = {
      id: '1',
      type: 'bot',
      content: 'Hello! I\'m AmeriBot, your AI loan assistant. I\'m here to help you with everything from loan applications to payment questions. How can I assist you today?',
      timestamp: new Date(),
      suggestions: [
        'Apply for a loan',
        'Check loan status',
        'Payment help',
        'Interest rates',
        'Required documents'
      ]
    };
    setMessages([welcomeMessage]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const response = await getAIResponse(inputValue);
    setIsTyping(false);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: response.content,
      timestamp: new Date(),
      suggestions: response.suggestions
    };

    setMessages(prev => [...prev, botMessage]);
  };

  const getAIResponse = async (userInput: string): Promise<{ content: string; suggestions?: string[] }> => {
    const input = userInput.toLowerCase();

    // Loan application inquiries
    if (input.includes('apply') || input.includes('application')) {
      return {
        content: `I'd be happy to help you with a loan application! Here's what you need to know:

**Loan Types Available:**
• Personal Loans ($1,000 - $50,000)
• Business Loans ($5,000 - $500,000)
• Auto Loans (up to $100,000)
• Home Equity Loans
• Web3 Crypto-Collateralized Loans

**Application Process:**
1. Fill out our online application (takes 5-10 minutes)
2. Upload required documents
3. Credit and income verification
4. Loan approval decision (usually within 24 hours)
5. Fund disbursement

**Required Documents:**
• Government-issued ID
• Proof of income (pay stubs, tax returns)
• Bank statements (3 months)
• Employment verification

Would you like me to start an application for you or provide more details about any specific loan type?`,
        suggestions: ['Start application', 'Loan requirements', 'Interest rates', 'Approval timeline']
      };
    }

    // Loan status check
    if (input.includes('status') || input.includes('check')) {
      return {
        content: `I can help you check your loan application status. Here are the possible statuses:

**Application Stages:**
🔄 **Under Review** - We're reviewing your application and documents
📋 **Documentation Required** - Additional documents needed
✅ **Approved** - Congratulations! Your loan has been approved
💰 **Funded** - Funds have been disbursed to your account
❌ **Declined** - Application was not approved (we'll explain why)

To check your specific status, I'll need to verify your identity. Please provide your:
• Application ID, or
• Last 4 digits of SSN and email address

Alternatively, you can log into your account dashboard to view real-time status updates.`,
        suggestions: ['Login to dashboard', 'Provide application ID', 'Why was I declined?', 'Appeal decision']
      };
    }

    // Payment related questions
    if (input.includes('payment') || input.includes('pay')) {
      return {
        content: `I'm here to help with all your payment questions! Here's comprehensive payment information:

**Payment Options:**
💳 **Credit/Debit Cards** - Instant processing, 2.9% fee
🏦 **Bank Transfer (ACH)** - Free, 1-3 business days
₿ **Bitcoin/Crypto** - Low fees, fast settlement
💰 **AutoPay** - Set up automatic payments, get 0.25% rate discount

**Payment Schedule:**
• Monthly payments due on the same date each month
• Grace period: 15 days after due date
• Late fee: $35 or 5% of payment (whichever is lower)

**Making Payments:**
• Online through your dashboard
• Mobile app
• Phone: 1-800-AMERILEND
• Mail: Check payments accepted

**Payment Assistance:**
• Financial hardship programs available
• Payment deferrals in qualifying situations
• Loan modification options

Would you like help with making a payment, setting up AutoPay, or exploring payment assistance options?`,
        suggestions: ['Make payment', 'Set up AutoPay', 'Payment assistance', 'Bitcoin payment help']
      };
    }

    // Interest rates inquiry
    if (input.includes('rate') || input.includes('interest') || input.includes('apr')) {
      return {
        content: `Here are our current competitive interest rates (APR):

**Personal Loans:**
• Excellent Credit (750+): 5.99% - 9.99% APR
• Good Credit (650-749): 9.99% - 15.99% APR
• Fair Credit (600-649): 15.99% - 24.99% APR

**Business Loans:**
• SBA Loans: 6.50% - 11.50% APR
• Equipment Financing: 4.99% - 12.99% APR
• Working Capital: 8.99% - 24.99% APR

**Auto Loans:**
• New Cars: 3.99% - 8.99% APR
• Used Cars: 4.99% - 12.99% APR

**Special Programs:**
• First-time borrower discount: 0.50% off
• AutoPay discount: 0.25% off
• Military/Veterans: Additional 0.50% off

**Rate Factors:**
✓ Credit score and history
✓ Income and debt-to-income ratio
✓ Loan amount and term
✓ Employment history
✓ Relationship with AmeriLend

Would you like a personalized rate quote? I can connect you with our loan calculator or start a pre-qualification process.`,
        suggestions: ['Get rate quote', 'Loan calculator', 'Improve my rate', 'Military discount']
      };
    }

    // Security and account help
    if (input.includes('security') || input.includes('password') || input.includes('account')) {
      return {
        content: `Account security is our top priority! Here's how I can help:

**Account Access Issues:**
🔐 **Forgot Password** - I can send a reset link to your email
📱 **Two-Factor Authentication** - Help set up or troubleshoot 2FA
🔒 **Account Locked** - Verify identity to unlock your account
📧 **Email Changes** - Update your contact information

**Security Features:**
• 256-bit SSL encryption for all data
• Multi-factor authentication available
• Biometric login on mobile app
• Real-time fraud monitoring
• Account activity alerts

**Suspicious Activity:**
• Monitor your account regularly
• Report unauthorized transactions immediately
• We'll investigate and protect your account
• Identity theft protection available

**Best Practices:**
✓ Use strong, unique passwords
✓ Enable two-factor authentication
✓ Never share login credentials
✓ Log out from shared devices
✓ Keep contact info updated

What specific security assistance do you need today?`,
        suggestions: ['Reset password', 'Enable 2FA', 'Report fraud', 'Update email']
      };
    }

    // Document requirements
    if (input.includes('document') || input.includes('paperwork') || input.includes('upload')) {
      return {
        content: `Here's a complete list of documents you may need for your loan application:

**Required for All Loans:**
📋 **Identity Verification:**
• Government-issued photo ID (driver's license, passport)
• Social Security card or W-9 form

💰 **Income Documentation:**
• Pay stubs (last 3 months)
• Tax returns (last 2 years)
• W-2 forms (last 2 years)
• 1099 forms (if self-employed)

🏦 **Financial Information:**
• Bank statements (last 3 months)
• Investment account statements
• Debt statements (credit cards, loans)

**Additional for Business Loans:**
• Business license and registration
• Articles of incorporation
• Business tax returns (2 years)
• Profit & loss statements
• Business bank statements
• Commercial lease agreement

**Additional for Auto Loans:**
• Vehicle information (VIN, make, model, year)
• Purchase agreement or dealer invoice
• Insurance information

**Document Upload Tips:**
✓ Use clear, high-resolution images
✓ Ensure all text is readable
✓ Include all pages of multi-page documents
✓ Accepted formats: PDF, JPG, PNG
✓ Maximum file size: 10MB per document

Need help uploading documents or have questions about specific requirements?`,
        suggestions: ['Upload documents', 'Document checklist', 'Photo tips', 'Missing documents']
      };
    }

    // Loan calculator request
    if (input.includes('calculator') || input.includes('calculate')) {
      return {
        content: `I'd be happy to help you calculate your potential loan! Here's what our loan calculator can help you determine:

**Calculate:**
💰 **Monthly Payment** - Based on loan amount, rate, and term
📊 **Total Interest** - How much you'll pay in interest over the loan term
🎯 **Loan Amount** - How much you can borrow based on desired payment
⏰ **Payoff Time** - How long it will take to pay off your loan

**Quick Estimation:**
For a rough estimate, here's our formula:
• $10,000 loan at 8% APR for 36 months = ~$313/month
• $25,000 loan at 10% APR for 60 months = ~$531/month
• $50,000 loan at 12% APR for 84 months = ~$805/month

**Factors That Affect Your Payment:**
✓ Loan amount (principal)
✓ Interest rate (APR)
✓ Loan term (months)
✓ Fees and insurance (if applicable)

**Calculator Features:**
• Compare different loan scenarios
• See amortization schedule
• Factor in extra payments
• Calculate early payoff savings
• Print or save results

Would you like me to open our interactive loan calculator, or would you prefer I calculate specific scenarios for you right here?`,
        suggestions: ['Open calculator', 'Calculate $20k loan', 'Compare terms', 'Extra payment impact']
      };
    }

    // Human agent request
    if (input.includes('human') || input.includes('agent') || input.includes('representative')) {
      return {
        content: `I'd be happy to connect you with one of our human loan specialists! Here are your options:

**Immediate Assistance:**
📞 **Phone Support**
• Call: 1-800-AMERILEND (1-800-263-7453)
• Available: Monday-Friday 8 AM - 8 PM EST
• Saturday: 9 AM - 5 PM EST
• Emergency line: 24/7 for account security issues

**Schedule a Call:**
📅 **Appointment Booking**
• Choose your preferred time
• 15, 30, or 60-minute sessions available
• Video call or phone call options
• Loan specialists, underwriters, or customer service

**Live Chat Transfer:**
💬 **Escalate to Human Agent**
• Average wait time: 2-5 minutes
• Specialized departments:
  - New loan applications
  - Existing loan servicing
  - Payment assistance
  - Technical support

**In-Person Meetings:**
🏢 **Branch Locations**
• 15 locations across major cities
• By appointment or walk-in
• Bring required documents
• Free consultation services

**Email Support:**
📧 **Written Communication**
• support@amerilend.net
• Response within 24 hours
• Secure document exchange
• Case tracking number provided

Would you like me to schedule a call, transfer you to live chat, or provide specific contact information?`,
        suggestions: ['Schedule call', 'Live chat now', 'Find branch', 'Email support']
      };
    }

    // Web3/Crypto loan questions
    if (input.includes('crypto') || input.includes('bitcoin') || input.includes('web3') || input.includes('defi')) {
      return {
        content: `Great question! AmeriLend offers innovative Web3 and crypto-collateralized loans:

**Crypto-Collateralized Loans:**
₿ **Accepted Collateral:**
• Bitcoin (BTC)
• Ethereum (ETH)
• Litecoin (LTC)
• Other major cryptocurrencies

**Loan Features:**
• Loan-to-Value (LTV): Up to 70%
• Interest rates: 6.99% - 12.99% APR
• Terms: 6 months to 5 years
• No credit check required
• Keep crypto upside potential

**How It Works:**
1. Connect your crypto wallet
2. Lock collateral in smart contract
3. Receive loan in USD or stablecoin
4. Make monthly payments
5. Collateral released upon payoff

**Risk Management:**
• Real-time collateral monitoring
• Margin call notifications
• Liquidation protection options
• Portfolio rebalancing available

**Benefits:**
✓ No need to sell crypto assets
✓ Maintain crypto exposure
✓ Faster approval process
✓ Lower documentation requirements
✓ Competitive rates

**Smart Contract Security:**
• Multi-signature wallets
• Audited smart contracts
• Insurance coverage available
• 24/7 blockchain monitoring

Interested in learning more about our Web3 loan products or starting an application?`,
        suggestions: ['Web3 loan application', 'Collateral calculator', 'Smart contract info', 'Crypto rates']
      };
    }

    // General help or greeting
    if (input.includes('hello') || input.includes('hi') || input.includes('help')) {
      return {
        content: `Hello! I'm here to provide comprehensive support for all your AmeriLend needs. I can help you with:

**🏦 Loan Services:**
• New loan applications (personal, business, auto, home equity)
• Loan status updates and tracking
• Interest rates and terms
• Pre-qualification and approval process

**💳 Account Management:**
• Payment processing and scheduling
• AutoPay setup and management
• Account security and password help
• Statement and document access

**📄 Documentation:**
• Required document lists
• Upload assistance and troubleshooting
• Document verification status
• Missing paperwork identification

**💰 Financial Tools:**
• Loan calculators and payment estimators
• Rate comparison tools
• Refinancing options
• Payment assistance programs

**🚀 Advanced Services:**
• Web3 and crypto-collateralized loans
• Business loan programs
• Investment property financing
• Credit improvement assistance

**👥 Human Support:**
• Schedule appointments with loan specialists
• Transfer to live agents
• Branch location information
• Emergency assistance contact

What would you like assistance with today? I'm here to make your lending experience as smooth as possible!`,
        suggestions: ['Apply for loan', 'Check loan status', 'Make payment', 'Get interest rates', 'Upload documents', 'Contact agent']
      };
    }

    // Default response for unrecognized input
    return {
      content: `I want to make sure I give you the most helpful information. Could you please clarify what you're looking for help with?

I can assist with:
• Loan applications and status
• Payment questions and processing
• Interest rates and calculations
• Document requirements
• Account security and access
• Connecting with human agents

Please let me know which topic interests you, or feel free to ask your question in a different way!`,
      suggestions: ['Loan application', 'Payment help', 'Interest rates', 'Account access', 'Speak to human']
    };
  };

  const handleQuickAction = async (action: QuickAction) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: action.label,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const response = await getAIResponse(action.action);
    setIsTyping(false);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: response.content,
      timestamp: new Date(),
      suggestions: response.suggestions
    };

    setMessages(prev => [...prev, botMessage]);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    setTimeout(handleSendMessage, 100);
  };

  const toggleListening = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      if (!isListening) {
        recognition.start();
        setIsListening(true);
        
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputValue(transcript);
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileMessage: Message = {
        id: Date.now().toString(),
        type: 'user',
        content: `Uploaded ${files.length} file(s): ${Array.from(files).map(f => f.name).join(', ')}`,
        timestamp: new Date(),
        attachments: Array.from(files)
      };
      setMessages(prev => [...prev, fileMessage]);

      // AI response for file upload
      setTimeout(() => {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: `Thank you for uploading your documents! I've received your files and they're being processed. Our team will review them and update your application status within 24 hours. You'll receive an email notification once the review is complete.`,
          timestamp: new Date(),
          suggestions: ['Check status', 'Upload more documents', 'Contact agent']
        };
        setMessages(prev => [...prev, botResponse]);
      }, 1000);
    }
  };

  return (
    <>
      {/* Chat Fab Button */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 1000,
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        }}
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setUnreadCount(0);
        }}
      >
        <Badge badgeContent={unreadCount} color="error">
          {isOpen ? <Close /> : <Chat />}
        </Badge>
      </Fab>

      {/* Chat Window */}
      <Collapse in={isOpen}>
        <Paper
          elevation={8}
          sx={{
            position: 'fixed',
            bottom: 90,
            right: 20,
            width: 400,
            height: 600,
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
              color: 'white',
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                <SmartToy />
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  AmeriBot
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  AI Loan Assistant • Online
                </Typography>
              </Box>
            </Box>
            <IconButton onClick={() => setIsOpen(false)} sx={{ color: 'white' }}>
              <Close />
            </IconButton>
          </Box>

          {/* Quick Actions */}
          <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
            <Typography variant="subtitle2" gutterBottom fontWeight="bold">
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {quickActions.slice(0, 4).map((action) => (
                <Chip
                  key={action.id}
                  icon={action.icon}
                  label={action.label}
                  size="small"
                  onClick={() => handleQuickAction(action)}
                  sx={{ cursor: 'pointer' }}
                />
              ))}
            </Box>
          </Box>

          {/* Messages Area */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
            {messages.map((message) => (
              <Box
                key={message.id}
                sx={{
                  display: 'flex',
                  justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    maxWidth: '80%',
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: message.type === 'user' ? '#1e3c72' : '#f5f5f5',
                    color: message.type === 'user' ? 'white' : 'black',
                  }}
                >
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {message.content}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 0.5 }}>
                    {message.timestamp.toLocaleTimeString()}
                  </Typography>
                  
                  {message.suggestions && (
                    <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {message.suggestions.map((suggestion, index) => (
                        <Chip
                          key={index}
                          label={suggestion}
                          size="small"
                          variant="outlined"
                          onClick={() => handleSuggestionClick(suggestion)}
                          sx={{ cursor: 'pointer', fontSize: '0.75rem' }}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              </Box>
            ))}
            
            {isTyping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1 }}>
                <Avatar sx={{ bgcolor: '#f5f5f5', width: 24, height: 24 }}>
                  <SmartToy sx={{ fontSize: 16 }} />
                </Avatar>
                <CircularProgress size={16} />
                <Typography variant="caption" color="text.secondary">
                  AmeriBot is typing...
                </Typography>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          {/* Input Area */}
          <Box sx={{ p: 2, borderTop: '1px solid #e0e0e0' }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
              <TextField
                fullWidth
                multiline
                maxRows={3}
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                size="small"
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                aria-label="Upload documents"
                title="Upload documents"
                style={{ display: 'none' }}
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <Tooltip title="Attach file">
                <IconButton onClick={() => fileInputRef.current?.click()} size="small">
                  <AttachFile />
                </IconButton>
              </Tooltip>
              <Tooltip title={isListening ? "Stop listening" : "Voice input"}>
                <IconButton onClick={toggleListening} size="small" color={isListening ? "secondary" : "default"}>
                  {isListening ? <MicOff /> : <Mic />}
                </IconButton>
              </Tooltip>
              <Tooltip title="Send message">
                <IconButton 
                  onClick={handleSendMessage} 
                  size="small" 
                  disabled={!inputValue.trim()}
                  sx={{ 
                    bgcolor: '#1e3c72', 
                    color: 'white',
                    '&:hover': { bgcolor: '#2a5298' },
                    '&:disabled': { bgcolor: '#ccc' }
                  }}
                >
                  <Send />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Additional Actions */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Button
                size="small"
                startIcon={<Phone />}
                onClick={() => window.open('tel:+18002637453')}
              >
                Call Us
              </Button>
              <Button
                size="small"
                startIcon={<Email />}
                onClick={() => window.open('mailto:support@amerilend.net')}
              >
                Email
              </Button>
              <Button
                size="small"
                startIcon={<SupportAgent />}
                onClick={() => handleQuickAction(quickActions.find(a => a.action === 'human_agent')!)}
              >
                Human Agent
              </Button>
            </Box>
          </Box>
        </Paper>
      </Collapse>
    </>
  );
};

export default AIChatSupport;