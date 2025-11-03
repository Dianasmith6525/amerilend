const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// AI Chatbot Knowledge Base
class LoanChatbot {
  constructor() {
    this.knowledgeBase = {
      // Loan Information
      'loan types': {
        response: 'We offer several loan types: Personal Loans (up to $50,000), Auto Loans (up to $75,000), Home Loans (up to $500,000), and Business Loans (up to $250,000). Each has different terms and rates.',
        followUp: 'Would you like details about a specific loan type?'
      },
      'personal loan': {
        response: 'Personal loans are unsecured loans up to $50,000 with terms from 24-60 months. Rates start at 5.99% APR for qualified borrowers. No collateral required!',
        followUp: 'Would you like to check if you pre-qualify for a personal loan?'
      },
      'auto loan': {
        response: 'Auto loans help you finance new or used vehicles up to $75,000. We offer competitive rates starting at 3.99% APR with terms up to 72 months.',
        followUp: 'Are you looking to buy a new or used vehicle?'
      },
      'home loan': {
        response: 'We offer conventional mortgages, FHA loans, VA loans, and jumbo loans up to $500,000. Fixed and adjustable rates available with terms up to 30 years.',
        followUp: 'Are you a first-time homebuyer or looking to refinance?'
      },
      
      // Application Process
      'application process': {
        response: 'Our application process is simple: 1) Fill out our online form (5 minutes), 2) Get instant pre-qualification, 3) Submit documents, 4) Review and sign loan terms, 5) Receive funds in 1-3 business days.',
        followUp: 'Would you like to start an application now?'
      },
      'required documents': {
        response: 'You\'ll need: Government-issued ID, proof of income (pay stubs, tax returns), bank statements (last 2 months), and employment verification. For secured loans, we may need additional collateral documentation.',
        followUp: 'Do you have these documents ready?'
      },
      'approval time': {
        response: 'Most applications receive instant pre-qualification! Full approval typically takes 24-48 hours after document submission. Funds are available 1-3 business days after final approval.',
        followUp: 'Would you like to start your application for faster processing?'
      },
      
      // Rates and Terms
      'interest rates': {
        response: 'Our rates vary by loan type and your credit profile: Personal loans: 5.99%-24.99% APR, Auto loans: 3.99%-18.99% APR, Home loans: 6.25%-8.99% APR. Better credit = better rates!',
        followUp: 'Would you like a personalized rate estimate?'
      },
      'payment calculator': {
        response: 'I can help you calculate payments! For example, a $10,000 personal loan at 8.99% APR for 48 months would be about $248/month. What loan amount are you considering?',
        followUp: 'Tell me your desired loan amount and I\'ll calculate your estimated payment.'
      },
      
      // Credit and Qualifications
      'credit score': {
        response: 'We work with all credit profiles! Minimum credit score is 580, but higher scores get better rates. We also consider income, employment history, and debt-to-income ratio.',
        followUp: 'Would you like tips to improve your credit score?'
      },
      'debt consolidation': {
        response: 'Personal loans are great for debt consolidation! Combine multiple high-interest debts into one lower payment. Rates as low as 5.99% APR can save you thousands.',
        followUp: 'How much total debt are you looking to consolidate?'
      },
      
      // Account and Support
      'account access': {
        response: 'Access your account 24/7 through our website or mobile app. View balances, make payments, update information, and track your loan status all in one place.',
        followUp: 'Need help logging into your account?'
      },
      'customer support': {
        response: 'Our support team is available Monday-Friday 8AM-8PM EST, Saturday 9AM-5PM EST. Call (555) 123-LOAN or use this chat for immediate assistance!',
        followUp: 'How else can I help you today?'
      },
      
      // Banking Services
      'bank account': {
        response: 'Yes! We offer high-yield savings accounts, checking accounts, and money market accounts. All FDIC insured with competitive rates and no monthly fees.',
        followUp: 'Would you like to open a bank account with us?'
      },
      'mobile banking': {
        response: 'Our mobile app lets you manage loans and bank accounts, deposit checks, transfer money, and chat with support. Download from App Store or Google Play!',
        followUp: 'Would you like help setting up mobile banking?'
      }
    };

    this.intentClassifier = new Map([
      // Greeting patterns
      ['hello', ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening']],
      ['goodbye', ['bye', 'goodbye', 'see you', 'talk later', 'thanks', 'thank you']],
      
      // Loan inquiry patterns
      ['loan types', ['loan types', 'what loans', 'loan options', 'types of loans']],
      ['personal loan', ['personal loan', 'unsecured loan', 'signature loan']],
      ['auto loan', ['auto loan', 'car loan', 'vehicle loan', 'auto financing']],
      ['home loan', ['home loan', 'mortgage', 'house loan', 'home financing']],
      
      // Process patterns
      ['application process', ['application process', 'how to apply', 'apply for loan', 'application steps']],
      ['required documents', ['documents needed', 'required documents', 'what documents', 'paperwork']],
      ['approval time', ['approval time', 'how long', 'processing time', 'when approved']],
      
      // Financial patterns
      ['interest rates', ['interest rates', 'rates', 'apr', 'what rate']],
      ['payment calculator', ['payment calculator', 'monthly payment', 'calculate payment', 'payment amount']],
      ['credit score', ['credit score', 'credit requirements', 'minimum credit', 'bad credit']],
      ['debt consolidation', ['debt consolidation', 'consolidate debt', 'pay off debt']],
      
      // Account patterns
      ['account access', ['account access', 'login', 'my account', 'online banking']],
      ['customer support', ['customer support', 'phone number', 'contact', 'help']],
      ['bank account', ['bank account', 'savings account', 'checking account', 'banking services']],
      ['mobile banking', ['mobile app', 'mobile banking', 'app download', 'phone app']]
    ]);

    this.conversationContext = new Map();
  }

  classifyIntent(message) {
    const normalizedMessage = message.toLowerCase().trim();
    
    for (const [intent, patterns] of this.intentClassifier) {
      for (const pattern of patterns) {
        if (normalizedMessage.includes(pattern)) {
          return intent;
        }
      }
    }
    
    return 'unknown';
  }

  generateResponse(intent, message, sessionId) {
    // Handle greetings
    if (intent === 'hello') {
      return {
        response: 'Hello! I\'m your AmeriLend assistant. I can help you with loan information, applications, rates, and account questions. How can I assist you today?',
        suggestions: ['Loan Types', 'Check Rates', 'Apply Now', 'Account Help']
      };
    }

    if (intent === 'goodbye') {
      return {
        response: 'Thank you for choosing AmeriLend! Have a great day, and don\'t hesitate to reach out if you need anything else.',
        suggestions: []
      };
    }

    // Handle known intents
    if (this.knowledgeBase[intent]) {
      const knowledge = this.knowledgeBase[intent];
      return {
        response: knowledge.response,
        followUp: knowledge.followUp,
        suggestions: this.getSuggestions(intent)
      };
    }

    // Handle unknown queries with helpful fallback
    return {
      response: 'I\'m not sure about that specific question, but I\'d be happy to help! I can assist with loan information, applications, rates, account access, and general banking questions.',
      followUp: 'Would you like me to connect you with a human representative?',
      suggestions: ['Loan Information', 'Apply for Loan', 'Check Rates', 'Talk to Human']
    };
  }

  getSuggestions(intent) {
    const suggestionMap = {
      'loan types': ['Personal Loan Details', 'Auto Loan Info', 'Mortgage Options', 'Business Loans'],
      'personal loan': ['Check Pre-Qualification', 'Calculate Payment', 'Apply Now', 'Required Documents'],
      'auto loan': ['New Car Rates', 'Used Car Financing', 'Calculate Payment', 'Trade-in Value'],
      'home loan': ['Mortgage Calculator', 'Pre-Approval', 'FHA Loans', 'Refinancing'],
      'interest rates': ['Get Rate Quote', 'Rate Factors', 'Improve My Rate', 'Compare Loans'],
      'credit score': ['Check Credit', 'Improve Credit', 'Credit Requirements', 'Free Credit Report'],
      'application process': ['Start Application', 'Check Status', 'Required Documents', 'Upload Documents'],
      'account access': ['Login Help', 'Reset Password', 'Mobile App', 'Account Features']
    };

    return suggestionMap[intent] || ['Loan Types', 'Apply Now', 'Contact Support', 'Account Help'];
  }

  // Advanced: Extract entities from user messages
  extractEntities(message) {
    const entities = {};
    
    // Extract loan amounts
    const amountMatch = message.match(/\$?([\d,]+)/);
    if (amountMatch) {
      entities.amount = parseInt(amountMatch[1].replace(',', ''));
    }

    // Extract loan terms
    const termMatch = message.match(/(\d+)\s*(month|year)/i);
    if (termMatch) {
      entities.term = termMatch[1];
      entities.termUnit = termMatch[2].toLowerCase();
    }

    // Extract loan purposes
    const purposes = ['car', 'auto', 'home', 'house', 'personal', 'business', 'debt'];
    for (const purpose of purposes) {
      if (message.toLowerCase().includes(purpose)) {
        entities.loanPurpose = purpose;
        break;
      }
    }

    return entities;
  }
}

// Initialize chatbot
const chatbot = new LoanChatbot();

// Chat endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Classify user intent
    const intent = chatbot.classifyIntent(message);
    
    // Extract entities
    const entities = chatbot.extractEntities(message);
    
    // Generate response
    const response = chatbot.generateResponse(intent, message, sessionId);
    
    // Add contextual information
    const timestamp = new Date().toISOString();
    
    res.json({
      success: true,
      response: response.response,
      followUp: response.followUp,
      suggestions: response.suggestions,
      intent,
      entities,
      timestamp,
      sessionId: sessionId || `session_${Date.now()}`
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      error: 'Sorry, I encountered an error. Please try again or contact support.',
      timestamp: new Date().toISOString()
    });
  }
});

// Get conversation history
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // In a real implementation, you'd fetch from database
    // For now, return sample conversation history
    const history = [
      {
        type: 'user',
        message: 'Hello',
        timestamp: new Date(Date.now() - 300000).toISOString()
      },
      {
        type: 'bot',
        message: 'Hello! I\'m your AmeriLend assistant. How can I help you today?',
        timestamp: new Date(Date.now() - 299000).toISOString()
      }
    ];

    res.json({
      success: true,
      sessionId,
      history
    });

  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Error retrieving conversation history' });
  }
});

// Get available topics/commands
router.get('/topics', (req, res) => {
  try {
    const topics = Object.keys(chatbot.knowledgeBase).map(topic => ({
      topic,
      description: chatbot.knowledgeBase[topic].response.substring(0, 100) + '...'
    }));

    res.json({
      success: true,
      topics,
      quickStart: [
        'What loan types do you offer?',
        'How do I apply for a loan?',
        'What are your interest rates?',
        'Can I check my loan status?'
      ]
    });

  } catch (error) {
    console.error('Topics error:', error);
    res.status(500).json({ error: 'Error retrieving topics' });
  }
});

module.exports = router;