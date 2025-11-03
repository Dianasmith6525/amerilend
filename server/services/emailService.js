/**
 * SendGrid Email Service for AmeriLend
 * Uses SendGrid Web API (HTTPS) instead of SMTP - bypasses firewall issues
 */

const sgMail = require('@sendgrid/mail');

class SendGridEmailService {
  constructor() {
    this.initialized = false;
    this.fromEmail = process.env.EMAIL_FROM || 'noreply@amerilend.net';
    this.fromName = process.env.EMAIL_FROM_NAME || 'AmeriLend';
    this.initializeSendGrid();
  }

  /**
   * Initialize SendGrid with API key
   */
  initializeSendGrid() {
    const apiKey = process.env.SENDGRID_API_KEY || process.env.EMAIL_PASSWORD;
    
    if (apiKey && apiKey.startsWith('SG.')) {
      sgMail.setApiKey(apiKey);
      this.initialized = true;
      console.log('✅ SendGrid Web API initialized');
      console.log(`📧 Sending from: ${this.fromName} <${this.fromEmail}>`);
    } else {
      console.warn('⚠️  SendGrid API key not configured (set SENDGRID_API_KEY or EMAIL_PASSWORD)');
    }
  }

  /**
   * Send email using SendGrid Web API
   */
  async sendEmail(to, subject, html, text) {
    if (!this.initialized) {
      console.warn(`⚠️  Email not sent (SendGrid not configured): ${subject}`);
      return { success: false, error: 'SendGrid not configured' };
    }

    try {
      const msg = {
        to,
        from: {
          email: this.fromEmail,
          name: this.fromName
        },
        subject,
        text: text || this.stripHtml(html),
        html
      };

      const response = await sgMail.send(msg);
      console.log(`📧 Email sent via SendGrid: ${subject} to ${to}`);
      
      return {
        success: true,
        messageId: response[0].headers['x-message-id']
      };
    } catch (error) {
      console.error(`❌ SendGrid send failed: ${error.message}`);
      if (error.response) {
        console.error('   Response:', error.response.body);
      }
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Strip HTML tags for plain text fallback
   */
  stripHtml(html) {
    return html
      .replace(/<style[^>]*>.*<\/style>/gm, '')
      .replace(/<[^>]+>/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Send welcome email to new users
   */
  async sendWelcomeEmail(userEmail, userName) {
    const subject = 'Welcome to AmeriLend!';
    const html = this.generateWelcomeTemplate(userName);
    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Send loan status update email
   */
  async sendLoanStatusEmail(userEmail, userName, status, loanDetails) {
    const subject = `Loan Application ${status.charAt(0).toUpperCase() + status.slice(1)} - AmeriLend`;
    const html = this.generateLoanStatusTemplate(userName, status, loanDetails);
    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Send payment confirmation email
   */
  async sendPaymentConfirmationEmail(userEmail, userName, paymentDetails) {
    const subject = 'Payment Confirmation - AmeriLend';
    const html = this.generatePaymentConfirmationTemplate(userName, paymentDetails);
    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Send payment reminder email
   */
  async sendPaymentReminderEmail(userEmail, userName, amount, dueDate) {
    const subject = 'Payment Reminder - AmeriLend';
    const html = this.generatePaymentReminderTemplate(userName, amount, dueDate);
    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Send failed payment notification
   */
  async sendPaymentFailedEmail(userEmail, userName, paymentDetails) {
    const subject = 'Payment Failed - Action Required - AmeriLend';
    const html = this.generatePaymentFailedTemplate(userName, paymentDetails);
    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Send auto-pay confirmation email
   */
  async sendAutoPayConfirmationEmail(userEmail, userName, autoPayDetails) {
    const subject = 'Auto-Pay Enrollment Confirmed - AmeriLend';
    const html = this.generateAutoPayConfirmationTemplate(userName, autoPayDetails);
    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Send document verification email
   */
  async sendDocumentVerificationEmail(userEmail, userName, documentType, status, comments) {
    const subject = 'Document Verification Update - AmeriLend';
    const html = this.generateDocumentVerificationTemplate(userName, documentType, status, comments);
    return await this.sendEmail(userEmail, subject, html);
  }

  // ====== EMAIL TEMPLATES ======
  // (Reusing the same templates from the original emailService.js)

  generateWelcomeTemplate(userName) {
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .button { background-color: #d4af37; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to AmeriLend!</h1>
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>Thank you for choosing AmeriLend for your lending needs. We're excited to help you achieve your financial goals!</p>
      
      <p><strong>What's Next?</strong></p>
      <ul>
        <li>Complete your loan application</li>
        <li>Upload required documents</li>
        <li>Track your application status</li>
        <li>Manage payments and auto-pay</li>
      </ul>
      
      <a href="http://localhost:3000/dashboard" class="button">Go to Dashboard</a>
      
      <p>If you have any questions, our support team is here to help!</p>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  generateLoanStatusTemplate(userName, status, loanDetails) {
    const statusColors = {
      approved: '#28a745',
      rejected: '#dc3545',
      pending: '#ffc107'
    };
    const color = statusColors[status] || '#6c757d';

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .status-banner { background-color: ${color}; color: white; padding: 20px; text-align: center; font-size: 20px; font-weight: bold; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .details { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .button { background-color: #d4af37; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Loan Application Update</h1>
    </div>
    <div class="status-banner">
      Status: ${status.toUpperCase()}
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>We have an update regarding your loan application.</p>
      
      <div class="details">
        <h3>Application Details:</h3>
        <p><strong>Loan Amount:</strong> $${loanDetails.loanAmount?.toLocaleString()}</p>
        <p><strong>Loan Type:</strong> ${loanDetails.loanType}</p>
        ${loanDetails.interestRate ? `<p><strong>Interest Rate:</strong> ${loanDetails.interestRate}%</p>` : ''}
        ${loanDetails.loanTerm ? `<p><strong>Term:</strong> ${loanDetails.loanTerm} months</p>` : ''}
      </div>
      
      <a href="http://localhost:3000/dashboard" class="button">View Dashboard</a>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  generatePaymentConfirmationTemplate(userName, paymentDetails) {
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .success-banner { background-color: #28a745; color: white; padding: 20px; text-align: center; font-size: 20px; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .receipt { background-color: white; padding: 20px; border-radius: 5px; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Received</h1>
    </div>
    <div class="success-banner">
      ✓ Payment Successful
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>Thank you! Your payment has been processed successfully.</p>
      
      <div class="receipt">
        <h3>Payment Receipt:</h3>
        <p><strong>Amount:</strong> $${paymentDetails.amount?.toFixed(2)}</p>
        <p><strong>Payment Method:</strong> ${paymentDetails.paymentMethod}</p>
        <p><strong>Transaction ID:</strong> ${paymentDetails.transactionId}</p>
        <p><strong>Date:</strong> ${new Date(paymentDetails.date).toLocaleDateString()}</p>
      </div>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  generatePaymentReminderTemplate(userName, amount, dueDate) {
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .reminder-box { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 20px; margin: 20px 0; }
    .button { background-color: #d4af37; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Reminder</h1>
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>This is a friendly reminder that you have an upcoming payment.</p>
      
      <div class="reminder-box">
        <h3>Payment Details:</h3>
        <p><strong>Amount Due:</strong> $${amount.toFixed(2)}</p>
        <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
      </div>
      
      <a href="http://localhost:3000/payments" class="button">Make Payment</a>
      
      <p><small>Consider enrolling in Auto-Pay to never miss a payment!</small></p>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  generatePaymentFailedTemplate(userName, paymentDetails) {
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .alert-banner { background-color: #dc3545; color: white; padding: 20px; text-align: center; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .action-box { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .button { background-color: #d4af37; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 5px; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Failed</h1>
    </div>
    <div class="alert-banner">
      Action Required
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>We were unable to process your recent payment.</p>
      
      <div class="action-box">
        <p><strong>Amount:</strong> $${paymentDetails.amount?.toFixed(2)}</p>
        <p><strong>Reason:</strong> ${paymentDetails.reason}</p>
        ${paymentDetails.retryDate ? `<p><strong>Retry Scheduled:</strong> ${new Date(paymentDetails.retryDate).toLocaleDateString()}</p>` : ''}
        
        <h3>What to do:</h3>
        <ul>
          <li>Update your payment method</li>
          <li>Make a manual payment</li>
          <li>Contact support for assistance</li>
        </ul>
        
        <a href="http://localhost:3000/payments" class="button">Update Payment</a>
      </div>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  generateAutoPayConfirmationTemplate(userName, autoPayDetails) {
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .success-banner { background-color: #28a745; color: white; padding: 20px; text-align: center; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .details-box { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Auto-Pay Enrolled</h1>
    </div>
    <div class="success-banner">
      ✓ Auto-Pay Activated
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>Great news! You've successfully enrolled in Auto-Pay.</p>
      
      <div class="details-box">
        <h3>Auto-Pay Details:</h3>
        <p><strong>Frequency:</strong> ${autoPayDetails.frequency}</p>
        <p><strong>Amount:</strong> $${autoPayDetails.amount?.toFixed(2)}</p>
        <p><strong>Start Date:</strong> ${new Date(autoPayDetails.startDate).toLocaleDateString()}</p>
        <p><strong>Payment Method:</strong> ${autoPayDetails.paymentMethod}</p>
      </div>
      
      <p><strong>Benefits:</strong></p>
      <ul>
        <li>Never miss a payment</li>
        <li>Avoid late fees</li>
        <li>Maintain good credit</li>
      </ul>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  generateDocumentVerificationTemplate(userName, documentType, status, comments) {
    const statusColors = {
      approved: '#28a745',
      rejected: '#dc3545'
    };
    const color = statusColors[status] || '#6c757d';

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
    .status-banner { background-color: ${color}; color: white; padding: 20px; text-align: center; }
    .content { background-color: #f8f9fa; padding: 30px; }
    .document-box { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .button { background-color: #d4af37; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Document Verification Update</h1>
    </div>
    <div class="status-banner">
      Document ${status.toUpperCase()}
    </div>
    <div class="content">
      <h2>Hello ${userName},</h2>
      <p>Your document has been reviewed.</p>
      
      <div class="document-box">
        <p><strong>Document Type:</strong> ${documentType}</p>
        <p><strong>Status:</strong> ${status}</p>
        ${comments ? `<p><strong>Comments:</strong> ${comments}</p>` : ''}
      </div>
      
      ${status === 'approved' 
        ? '<p>Thank you! Your document has been verified and your application will proceed to the next step.</p>'
        : '<p>Please upload a new document with the required information.</p>'}
      
      <a href="http://localhost:3000/dashboard" class="button">${status === 'approved' ? 'View Dashboard' : 'Upload New Document'}</a>
    </div>
    <div class="footer">
      <p>&copy; 2025 AmeriLend. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }
}

// Export singleton instance
module.exports = new SendGridEmailService();
