// AI Knowledge Base Service for AmeriLend Customer Support
export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  relevanceScore?: number;
}

export interface ChatContext {
  userId?: string;
  sessionId: string;
  previousMessages?: string[];
  userIntent?: string;
  loanStatus?: string;
  accountType?: string;
}

export class AIKnowledgeBase {
  private static instance: AIKnowledgeBase;
  private knowledgeBase: KnowledgeArticle[] = [];

  public static getInstance(): AIKnowledgeBase {
    if (!AIKnowledgeBase.instance) {
      AIKnowledgeBase.instance = new AIKnowledgeBase();
    }
    return AIKnowledgeBase.instance;
  }

  constructor() {
    this.initializeKnowledgeBase();
  }

  private initializeKnowledgeBase(): void {
    this.knowledgeBase = [
      // Loan Application Knowledge
      {
        id: 'loan-app-001',
        title: 'Personal Loan Application Process',
        content: `
**Step 1: Pre-qualification (2 minutes)**
- Soft credit check (no impact on credit score)
- Basic income and employment verification
- Receive estimated rates and terms

**Step 2: Full Application (10 minutes)**
- Complete detailed application form
- Provide accurate personal and financial information
- Select loan amount and term preferences

**Step 3: Document Upload**
- Government-issued ID
- Proof of income (pay stubs, tax returns)
- Bank statements (last 3 months)
- Employment verification

**Step 4: Verification Process**
- Credit check and underwriting review
- Income and employment verification
- Bank account verification via Plaid
- Automated decisioning for qualified applicants

**Step 5: Approval and Funding**
- Receive approval decision (typically within 24 hours)
- Review and sign loan agreement electronically
- Funds disbursed to your bank account (1-3 business days)

**Approval Factors:**
- Credit score (minimum 580)
- Debt-to-income ratio (preferably under 40%)
- Employment history (minimum 2 years)
- Monthly income (minimum $2,000)
        `,
        category: 'loans',
        tags: ['application', 'personal loan', 'process', 'requirements']
      },
      {
        id: 'business-loan-001',
        title: 'Business Loan Requirements and Process',
        content: `
**Eligibility Requirements:**
- Business operating for minimum 2 years
- Annual revenue of $100,000+
- Personal credit score of 650+
- Business credit score of 600+

**Required Documents:**
- Business license and registration
- Articles of incorporation
- EIN (Employer Identification Number)
- Business tax returns (2 years)
- Personal tax returns (2 years)
- Business bank statements (6 months)
- Profit & loss statements
- Balance sheets
- Commercial lease agreement (if applicable)

**Loan Types Available:**
- SBA 7(a) loans: $50,000 - $5,000,000
- Equipment financing: $10,000 - $500,000
- Working capital loans: $25,000 - $250,000
- Commercial real estate: $100,000 - $10,000,000

**Application Timeline:**
- Application submission: 30 minutes
- Initial review: 2-3 business days
- Underwriting process: 5-10 business days
- SBA approval (if applicable): 10-30 days
- Funding: 1-3 business days after approval
        `,
        category: 'business-loans',
        tags: ['business', 'SBA', 'requirements', 'commercial']
      },
      {
        id: 'rates-001',
        title: 'Current Interest Rates and Factors',
        content: `
**Personal Loan Rates (APR):**
- Excellent Credit (750+): 5.99% - 9.99%
- Good Credit (650-749): 9.99% - 15.99%
- Fair Credit (600-649): 15.99% - 24.99%
- Poor Credit (580-599): 24.99% - 35.99%

**Business Loan Rates:**
- SBA 7(a) loans: Prime + 2.75% to Prime + 4.75%
- Equipment financing: 4.99% - 12.99%
- Working capital: 8.99% - 24.99%

**Auto Loan Rates:**
- New vehicles: 3.99% - 8.99%
- Used vehicles: 4.99% - 12.99%
- Refinancing: 3.49% - 10.99%

**Rate Improvement Factors:**
- Higher credit score
- Lower debt-to-income ratio
- Stable employment history
- Existing relationship with AmeriLend
- AutoPay enrollment (-0.25%)
- Military service (-0.50%)

**Rate Lock Period:**
- 30 days for personal loans
- 60 days for business loans
- 90 days for auto loans

**How Rates Are Determined:**
1. Credit score analysis
2. Income verification
3. Debt-to-income calculation
4. Employment stability review
5. Loan amount and term selection
6. Market conditions assessment
        `,
        category: 'rates',
        tags: ['interest rates', 'APR', 'credit score', 'factors']
      },
      {
        id: 'payment-001',
        title: 'Payment Options and Procedures',
        content: `
**Payment Methods:**
1. **Online Banking**
   - Log into your account dashboard
   - Navigate to "Make a Payment"
   - Select payment amount and date
   - Confirm bank account details

2. **Mobile App**
   - Download AmeriLend mobile app
   - Use Touch ID or Face ID for quick access
   - Schedule one-time or recurring payments
   - Receive push notifications for due dates

3. **AutoPay (Recommended)**
   - Automatic monthly deductions
   - 0.25% interest rate discount
   - Never miss a payment
   - Can modify or cancel anytime

4. **Phone Payments**
   - Call 1-800-AMERILEND
   - Automated system available 24/7
   - Speak with representative (business hours)
   - $10 convenience fee for agent-assisted payments

5. **Bitcoin/Cryptocurrency**
   - Supported: BTC, ETH, LTC, BCH
   - Lower transaction fees
   - Faster processing
   - Real-time conversion rates

**Payment Timing:**
- Payments due on the same date each month
- Grace period: 15 days after due date
- Late fee: $35 or 5% of payment (whichever is lower)
- Returned payment fee: $35

**Early Payment Benefits:**
- Pay off loan early without penalty
- Save on interest charges
- Improve credit score faster
- Calculate savings with our calculator
        `,
        category: 'payments',
        tags: ['payment methods', 'autopay', 'bitcoin', 'late fees']
      },
      {
        id: 'security-001',
        title: 'Account Security and Protection',
        content: `
**Security Measures:**
- 256-bit SSL encryption
- Multi-factor authentication (MFA)
- Biometric login (mobile app)
- Real-time fraud monitoring
- Account activity alerts

**Password Requirements:**
- Minimum 8 characters
- Include uppercase and lowercase letters
- At least one number
- At least one special character
- Cannot contain personal information

**Two-Factor Authentication Setup:**
1. Log into your account
2. Go to Security Settings
3. Enable 2FA
4. Choose verification method (SMS, email, or authenticator app)
5. Enter verification code
6. Save backup codes in secure location

**Fraud Protection:**
- Real-time transaction monitoring
- Instant account lock for suspicious activity
- $0 liability for unauthorized transactions
- 24/7 fraud hotline: 1-800-AMERILEND
- Identity theft protection services

**Best Practices:**
- Use unique passwords for each account
- Enable two-factor authentication
- Never share login credentials
- Log out from shared or public devices
- Monitor account statements regularly
- Report suspicious activity immediately

**Account Recovery:**
- Password reset via email
- Security question verification
- Phone verification with customer service
- In-person verification at branch locations
        `,
        category: 'security',
        tags: ['password', 'fraud', '2FA', 'protection', 'recovery']
      },
      {
        id: 'documents-001',
        title: 'Required Documents and Upload Process',
        content: `
**Universal Required Documents:**
1. **Government-issued Photo ID**
   - Driver's license
   - State ID card
   - Passport
   - Military ID

2. **Social Security Verification**
   - Social Security card
   - W-2 form
   - Tax return showing SSN

3. **Proof of Income (Choose applicable)**
   - Pay stubs (last 3 months)
   - Tax returns (last 2 years)
   - W-2 forms
   - 1099 forms
   - Bank statements showing direct deposits

4. **Bank Account Verification**
   - Bank statements (last 3 months)
   - Voided check
   - Online banking screenshot

**Additional for Self-Employed:**
- Business license
- Profit & loss statements
- Business bank statements
- Tax returns with Schedule C
- 1099-MISC forms from clients

**Document Upload Tips:**
- Use high-resolution photos or scans
- Ensure all text is clearly readable
- Include all pages of multi-page documents
- Accepted formats: PDF, JPG, PNG, TIFF
- Maximum file size: 10MB per document
- Remove any sensitive information not required

**Upload Process:**
1. Log into your account
2. Navigate to "Document Upload"
3. Select document type from dropdown
4. Choose file from device
5. Add description if needed
6. Submit for review

**Review Timeline:**
- Automated verification: Instant
- Manual review: 24-48 hours
- Notification sent when complete
- Follow up if additional documents needed
        `,
        category: 'documents',
        tags: ['required documents', 'upload', 'verification', 'self-employed']
      },
      {
        id: 'web3-001',
        title: 'Web3 and Crypto-Collateralized Loans',
        content: `
**Supported Cryptocurrencies:**
- Bitcoin (BTC)
- Ethereum (ETH)
- Litecoin (LTC)
- Bitcoin Cash (BCH)
- Chainlink (LINK)
- Polygon (MATIC)

**Loan Terms:**
- Loan-to-Value (LTV): Up to 70%
- Interest rates: 6.99% - 12.99% APR
- Terms: 6 months to 5 years
- Minimum collateral value: $10,000
- Maximum loan amount: $500,000

**How It Works:**
1. **Connect Wallet**
   - MetaMask, Coinbase Wallet, or WalletConnect
   - Verify wallet ownership
   - No private keys shared

2. **Collateral Assessment**
   - Real-time crypto valuation
   - LTV calculation
   - Loan amount determination

3. **Smart Contract Deployment**
   - Secure collateral lock
   - Automated liquidation protection
   - Multi-signature security

4. **Loan Disbursement**
   - Receive USD or stablecoins (USDC, USDT)
   - Direct bank transfer or crypto wallet
   - Instant funding available

**Risk Management:**
- Daily collateral monitoring
- Margin call alerts at 80% LTV
- 48-hour grace period for additional collateral
- Partial liquidation options
- Collateral insurance available

**Benefits:**
- No credit check required
- Keep crypto upside exposure
- Fast approval (under 1 hour)
- Competitive interest rates
- Flexible repayment terms

**Liquidation Protection:**
- Automated margin calls
- Email and SMS notifications
- Add collateral or make payment
- Partial liquidation to maintain LTV
- Full liquidation only as last resort
        `,
        category: 'web3',
        tags: ['crypto', 'DeFi', 'collateral', 'bitcoin', 'ethereum', 'smart contracts']
      },
      {
        id: 'support-001',
        title: 'Customer Support Options and Contact Information',
        content: `
**24/7 Support Options:**
1. **AI Chat Assistant (AmeriBot)**
   - Available instantly on website
   - Handles 80% of common questions
   - Can escalate to human agents
   - Document upload assistance

2. **Phone Support**
   - Main line: 1-800-AMERILEND (1-800-263-7453)
   - Emergency line: 1-800-EMERGENCY
   - Hours: Monday-Friday 8 AM - 8 PM EST
   - Weekend: Saturday 9 AM - 5 PM EST

**Specialized Support:**
- **New Applications**: 1-800-NEWLOAN
- **Existing Loans**: 1-800-MYLOAN
- **Business Loans**: 1-800-BIZLOAN
- **Technical Support**: 1-800-TECHHELP
- **Fraud Department**: 1-800-FRAUD (24/7)

**Digital Support:**
- **Live Chat**: Available on website (9 AM - 6 PM EST)
- **Email Support**: support@amerilend.net
- **Video Calls**: Schedule through customer portal
- **Screen Sharing**: Available for technical assistance

**In-Person Support:**
- **Branch Locations**: 15 locations nationwide
- **Appointment Booking**: Online or phone
- **Walk-in Hours**: Monday-Friday 9 AM - 5 PM
- **Saturday Hours**: 9 AM - 2 PM (select locations)

**Response Times:**
- Phone: Immediate connection
- Live chat: Under 2 minutes
- Email: Within 4 hours (business days)
- Video calls: Same day or next business day

**Escalation Process:**
1. First contact resolution attempt
2. Supervisor review if needed
3. Department specialist consultation
4. Executive team involvement
5. External ombudsman (if required)

**Customer Portal Features:**
- Submit support tickets
- Track case status
- Upload documents securely
- Schedule appointments
- Access knowledge base
- Live chat integration
        `,
        category: 'support',
        tags: ['customer service', 'phone support', 'live chat', 'appointments', 'escalation']
      }
    ];
  }

  /**
   * Search knowledge base for relevant information
   */
  public searchKnowledge(query: string, context?: ChatContext): KnowledgeArticle[] {
    const normalizedQuery = query.toLowerCase();
    const results: KnowledgeArticle[] = [];

    this.knowledgeBase.forEach(article => {
      let relevanceScore = 0;

      // Title matching (highest weight)
      if (article.title.toLowerCase().includes(normalizedQuery)) {
        relevanceScore += 10;
      }

      // Tag matching (high weight)
      article.tags.forEach(tag => {
        if (normalizedQuery.includes(tag.toLowerCase()) || tag.toLowerCase().includes(normalizedQuery)) {
          relevanceScore += 5;
        }
      });

      // Content matching (medium weight)
      if (article.content.toLowerCase().includes(normalizedQuery)) {
        relevanceScore += 2;
      }

      // Category context matching
      if (context && context.userIntent && article.category.includes(context.userIntent)) {
        relevanceScore += 3;
      }

      if (relevanceScore > 0) {
        article.relevanceScore = relevanceScore;
        results.push(article);
      }
    });

    // Sort by relevance score
    return results.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
  }

  /**
   * Get articles by category
   */
  public getByCategory(category: string): KnowledgeArticle[] {
    return this.knowledgeBase.filter(article => article.category === category);
  }

  /**
   * Get all available categories
   */
  public getCategories(): string[] {
    const categories = new Set(this.knowledgeBase.map(article => article.category));
    return Array.from(categories);
  }

  /**
   * Analyze user intent from message
   */
  public analyzeIntent(message: string): string {
    const msg = message.toLowerCase();

    if (msg.includes('apply') || msg.includes('application')) return 'loans';
    if (msg.includes('payment') || msg.includes('pay')) return 'payments';
    if (msg.includes('rate') || msg.includes('interest')) return 'rates';
    if (msg.includes('document') || msg.includes('upload')) return 'documents';
    if (msg.includes('security') || msg.includes('password')) return 'security';
    if (msg.includes('business') || msg.includes('commercial')) return 'business-loans';
    if (msg.includes('crypto') || msg.includes('bitcoin') || msg.includes('web3')) return 'web3';
    if (msg.includes('help') || msg.includes('support') || msg.includes('agent')) return 'support';

    return 'general';
  }

  /**
   * Generate contextual response based on knowledge base
   */
  public generateResponse(query: string, context?: ChatContext): string {
    const intent = this.analyzeIntent(query);
    const searchContext: ChatContext = {
      sessionId: context?.sessionId || 'default',
      userIntent: intent,
      ...context
    };
    const relevantArticles = this.searchKnowledge(query, searchContext);

    if (relevantArticles.length === 0) {
      return this.getDefaultResponse(intent);
    }

    // Use the most relevant article
    const topArticle = relevantArticles[0];
    return this.formatResponse(topArticle, query);
  }

  /**
   * Format knowledge base article into conversational response
   */
  private formatResponse(article: KnowledgeArticle, query: string): string {
    // Extract relevant sections based on query
    const content = article.content;
    const sections = content.split('**').filter(section => section.trim().length > 0);
    
    // Find the most relevant section
    let relevantSection = content;
    for (const section of sections) {
      if (section.toLowerCase().includes(query.toLowerCase().substring(0, 20))) {
        relevantSection = section;
        break;
      }
    }

    return `Based on your question about ${article.title.toLowerCase()}, here's what I can help you with:\n\n${relevantSection.trim()}`;
  }

  /**
   * Get default response for unmatched queries
   */
  private getDefaultResponse(intent: string): string {
    const responses: { [key: string]: string } = {
      loans: "I'd be happy to help you with loan information! I can assist with application processes, requirements, rates, and status updates. What specific loan information are you looking for?",
      payments: "I can help you with payment-related questions including payment methods, scheduling, AutoPay setup, and payment assistance programs. What payment help do you need?",
      rates: "I can provide current interest rates for all our loan products. Rates vary based on credit score, loan amount, and term. Would you like specific rate information?",
      documents: "I can help you understand what documents are required for your loan application and guide you through the upload process. What document assistance do you need?",
      security: "I can assist with account security, password resets, two-factor authentication, and fraud protection. What security help can I provide?",
      support: "I'm here to help! I can assist with loan questions, account issues, payments, and connect you with human agents when needed. What can I help you with today?",
      general: "I'm AmeriBot, your AI loan assistant. I can help with loan applications, payments, rates, documents, account security, and much more. What would you like assistance with?"
    };

    return responses[intent] || responses.general;
  }

  /**
   * Get suggested follow-up questions
   */
  public getSuggestions(intent: string): string[] {
    const suggestions: { [key: string]: string[] } = {
      loans: ['Apply for loan', 'Check application status', 'Required documents', 'Interest rates'],
      payments: ['Make payment', 'Set up AutoPay', 'Payment assistance', 'Payment history'],
      rates: ['Current rates', 'Rate calculator', 'Improve my rate', 'Rate lock'],
      documents: ['Upload documents', 'Required documents', 'Document status', 'Photo tips'],
      security: ['Reset password', 'Enable 2FA', 'Report fraud', 'Account recovery'],
      web3: ['Crypto loans', 'Collateral calculator', 'Supported coins', 'Smart contracts'],
      support: ['Human agent', 'Schedule call', 'Email support', 'Branch locations'],
      general: ['Apply for loan', 'Make payment', 'Current rates', 'Account help']
    };

    return suggestions[intent] || suggestions.general;
  }
}

// Export singleton instance
export const aiKnowledgeBase = AIKnowledgeBase.getInstance();