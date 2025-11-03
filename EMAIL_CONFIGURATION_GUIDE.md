# Email Service Configuration Guide

## Overview
Complete guide to configure the AmeriLend email notification system for production use with SendGrid, Gmail, AWS SES, or Mailgun.

## Current Configuration
The email service is now configured for **SendGrid** by default, with support for multiple providers.

---

## Option 1: SendGrid (Recommended for Production)

### Why SendGrid?
- ✅ **Free Tier**: 100 emails/day (perfect for testing)
- ✅ **Reliable**: 99%+ delivery rate
- ✅ **Easy Setup**: Simple API key authentication
- ✅ **Analytics**: Email open/click tracking
- ✅ **Scalable**: Upgrade as you grow

### Setup Steps

#### 1. Create SendGrid Account
1. Go to [https://sendgrid.com/](https://sendgrid.com/)
2. Click "Start for Free"
3. Fill out registration form
4. Verify your email address

#### 2. Create API Key
1. Log into SendGrid dashboard
2. Navigate to **Settings** → **API Keys**
3. Click "Create API Key"
4. Name it: `AmeriLend Production`
5. Select **Restricted Access**
6. Enable only: **Mail Send** → **Full Access**
7. Click "Create & View"
8. **COPY THE KEY NOW** (you won't see it again!)

#### 3. Verify Sender Identity
**Option A: Single Sender Verification (Free)**
1. Go to **Settings** → **Sender Authentication**
2. Click "Verify a Single Sender"
3. Enter your details:
   - **From Name**: AmeriLend
   - **From Email**: noreply@yourdomain.com
   - **Reply To**: support@yourdomain.com
   - Company Address details
4. Check email and click verification link

**Option B: Domain Authentication (Professional)**
1. Go to **Settings** → **Sender Authentication**
2. Click "Authenticate Your Domain"
3. Follow DNS record setup instructions
4. Add CNAME records to your domain
5. Wait for verification (usually 24-48 hours)

#### 4. Update .env File
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=AmeriLend
```

**Important**: 
- `EMAIL_USER` must be exactly `apikey` (not your email)
- `EMAIL_PASSWORD` is your SendGrid API key
- `EMAIL_FROM` must match your verified sender email

#### 5. Test Email Service
```bash
# Restart server to load new config
cd C:\Users\USER\Amerilend
Get-Process -Name node | Stop-Process -Force
cd server
node index.js
```

Look for:
```
✅ Email service ready to send messages
📧 Sending from: AmeriLend <noreply@yourdomain.com>
```

#### 6. Send Test Email
Register a new user or use test script:
```javascript
// test-email.js
const emailService = require('./server/services/emailService');

emailService.sendWelcomeEmail('your.test@email.com', 'Test User')
  .then(() => console.log('Test email sent!'))
  .catch(err => console.error('Error:', err));
```

### SendGrid Free Tier Limits
- **100 emails per day**
- **2,000 contacts**
- **Email API & SMTP**
- **Email validation**

### Upgrade Options
- **Essentials**: $19.95/mo - 50,000 emails/month
- **Pro**: $89.95/mo - 100,000 emails/month
- **Pay as you go**: $0.0006 per email

---

## Option 2: Gmail (Free, Good for Testing)

### Pros
- ✅ Free forever
- ✅ Easy setup if you have Gmail
- ✅ Good for development/testing

### Cons
- ⚠️ Daily sending limit (500 emails/day)
- ⚠️ May be flagged as spam
- ⚠️ Not recommended for production

### Setup Steps

#### 1. Enable 2-Step Verification
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Click "2-Step Verification"
3. Follow setup wizard

#### 2. Generate App Password
1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select app: **Mail**
3. Select device: **Other (Custom name)**
4. Enter: `AmeriLend Server`
5. Click "Generate"
6. **Copy the 16-character password**

#### 3. Update .env File
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM=your.email@gmail.com
EMAIL_FROM_NAME=AmeriLend
```

### Gmail Sending Limits
- **500 emails per day** (rolling 24-hour period)
- **100 recipients per email**
- May trigger spam filters if sending too fast

---

## Option 3: AWS SES (Professional, Scalable)

### Pros
- ✅ Very cheap ($0.10 per 1,000 emails)
- ✅ Highly scalable
- ✅ Integrated with AWS ecosystem
- ✅ High deliverability

### Cons
- ⚠️ More complex setup
- ⚠️ Requires AWS account
- ⚠️ Requires domain verification

### Setup Steps

#### 1. Create AWS Account
1. Go to [aws.amazon.com](https://aws.amazon.com)
2. Create account and verify identity

#### 2. Set up SES
1. Go to AWS Console → **Amazon SES**
2. Select region (e.g., us-east-1)
3. Click **Verified Identities** → **Create Identity**
4. Choose **Email address** or **Domain**
5. Follow verification steps

#### 3. Request Production Access
1. In SES console, click **Account Dashboard**
2. Click "Request production access"
3. Fill out form explaining use case
4. Wait for approval (usually 24 hours)

#### 4. Create SMTP Credentials
1. In SES console, go to **SMTP Settings**
2. Click "Create SMTP credentials"
3. Enter username: `amerilend-smtp`
4. Click "Create"
5. **Download credentials** (save securely!)

#### 5. Update .env File
```env
EMAIL_HOST=email-smtp.us-east-1.amazonaws.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=AKIAXXXXXXXXXXXXXXXXX
EMAIL_PASSWORD=your-smtp-password
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=AmeriLend
```

### AWS SES Pricing
- **Free Tier**: 62,000 emails/month (if sending from EC2)
- **Standard**: $0.10 per 1,000 emails
- **No monthly fees**

---

## Option 4: Mailgun (Developer-Friendly)

### Pros
- ✅ Free tier: 5,000 emails/month
- ✅ Developer-friendly API
- ✅ Good documentation
- ✅ Email validation included

### Setup Steps

#### 1. Create Mailgun Account
1. Go to [mailgun.com](https://www.mailgun.com/)
2. Sign up for free account
3. Verify email

#### 2. Get SMTP Credentials
1. Go to **Sending** → **Domain Settings**
2. Click on your sandbox domain
3. Scroll to **SMTP Credentials**
4. Note the username and reset password

#### 3. Update .env File
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=postmaster@sandboxXXXX.mailgun.org
EMAIL_PASSWORD=your-mailgun-password
EMAIL_FROM=postmaster@sandboxXXXX.mailgun.org
EMAIL_FROM_NAME=AmeriLend
```

### Mailgun Free Tier
- **5,000 emails per month**
- **Email validation**
- **3 months of log retention**

---

## Email Templates Included

The email service includes 8 professional templates:

1. **Welcome Email** - Sent on registration
2. **Loan Status Update** - Approved/rejected/pending
3. **Payment Confirmation** - After successful payment
4. **Payment Reminder** - 3 days before due date
5. **Failed Payment** - When payment fails
6. **Auto-Pay Confirmation** - When auto-pay enrolled
7. **Document Verification** - Document approved/rejected
8. **Generic Template** - For custom messages

All templates feature:
- ✅ Navy/gold AmeriLend branding
- ✅ Responsive mobile design
- ✅ Professional HTML formatting
- ✅ Plain text fallback
- ✅ Clear call-to-action buttons

---

## Testing the Email Service

### Method 1: Register New User
1. Start the server
2. Go to registration page
3. Create a new account
4. Check email for welcome message

### Method 2: Use Test Script
Create `test-email.js`:
```javascript
require('dotenv').config();
const emailService = require('./server/services/emailService');

async function testEmails() {
  const testEmail = 'your.test@email.com';
  const testName = 'Test User';

  console.log('Testing email service...\n');

  // Test 1: Welcome Email
  console.log('1. Sending welcome email...');
  await emailService.sendWelcomeEmail(testEmail, testName);
  
  // Test 2: Payment Reminder
  console.log('2. Sending payment reminder...');
  await emailService.sendPaymentReminderEmail(
    testEmail,
    testName,
    500.00,
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
  );
  
  // Test 3: Payment Confirmation
  console.log('3. Sending payment confirmation...');
  await emailService.sendPaymentConfirmationEmail(
    testEmail,
    testName,
    {
      amount: 500.00,
      paymentMethod: 'Credit Card',
      transactionId: 'TEST-12345',
      date: new Date()
    }
  );

  console.log('\n✅ All test emails sent!');
  console.log('Check your inbox:', testEmail);
}

testEmails();
```

Run test:
```bash
node test-email.js
```

### Method 3: Manual API Test
```bash
# Using PowerShell
$body = @{
  email = "test@example.com"
  password = "Test123!"
  firstName = "John"
  lastName = "Doe"
  phone = "1234567890"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

---

## Troubleshooting

### Email Not Sending

**Check 1: Credentials**
```bash
# Server should show this on startup:
✅ Email service ready to send messages
📧 Sending from: AmeriLend <noreply@yourdomain.com>

# If you see this instead:
⚠️  Email service not configured (EMAIL_USER and EMAIL_PASSWORD required)
# → Check .env file has EMAIL_USER and EMAIL_PASSWORD set
```

**Check 2: SMTP Connection**
```javascript
// Add to server/services/emailService.js temporarily
this.transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP Error:', error);
  } else {
    console.log('SMTP Connection successful!');
  }
});
```

**Check 3: Firewall**
- Ensure port 587 is not blocked
- Try port 465 with `EMAIL_SECURE=true`

### Emails Going to Spam

**Solutions:**
1. **Domain Authentication**: Set up SPF, DKIM, DMARC records
2. **Verified Sender**: Use verified email addresses
3. **Content**: Avoid spam trigger words
4. **Volume**: Don't send too many emails at once
5. **Engagement**: Recipients should open/click emails

### Rate Limiting

**Gmail**: Max 500/day
- Spread sends throughout the day
- Add delays between emails

**SendGrid Free**: Max 100/day
- Upgrade to paid plan
- Use for testing only

**AWS SES Sandbox**: Max 200/day
- Request production access
- Verify all recipient emails in sandbox

---

## Production Checklist

### Before Going Live:

- [ ] Choose email provider (SendGrid recommended)
- [ ] Create production account
- [ ] Verify sender domain/email
- [ ] Generate API keys/SMTP credentials
- [ ] Update `.env` with production credentials
- [ ] Test all 8 email templates
- [ ] Set up SPF/DKIM/DMARC records
- [ ] Configure reply-to address
- [ ] Set up email monitoring/alerts
- [ ] Test email deliverability
- [ ] Verify emails don't go to spam
- [ ] Set up unsubscribe functionality (future)
- [ ] Add email preferences to user profile (future)
- [ ] Monitor sending limits
- [ ] Set up error logging/alerts

---

## Email Service Monitoring

### Logs to Watch
```javascript
// Successful send:
📧 Email sent: Welcome to AmeriLend! to user@example.com

// Configuration warning:
⚠️  Email not sent (service not configured): Payment Reminder

// Send error:
❌ Email send failed: Invalid login credentials
```

### Metrics to Track
1. **Delivery Rate**: % of emails successfully sent
2. **Open Rate**: % of recipients who open emails
3. **Click Rate**: % who click links in emails
4. **Bounce Rate**: % of emails that bounce
5. **Spam Reports**: Number of spam complaints

---

## Environment Variables Reference

```env
# Required
EMAIL_HOST=smtp.sendgrid.net          # SMTP server hostname
EMAIL_PORT=587                         # SMTP port (587 or 465)
EMAIL_SECURE=false                     # true for port 465, false for 587
EMAIL_USER=apikey                      # Username (SendGrid: "apikey", Gmail: email)
EMAIL_PASSWORD=SG.xxxxx                # Password/API key

# Optional (with defaults)
EMAIL_FROM=noreply@amerilend.net       # Sender email (must be verified)
EMAIL_FROM_NAME=AmeriLend              # Sender display name
```

---

## Next Steps

1. **Choose Provider**: Select SendGrid, Gmail, AWS SES, or Mailgun
2. **Follow Setup**: Complete setup steps for chosen provider
3. **Update .env**: Add credentials to `.env` file
4. **Restart Server**: Reload configuration
5. **Test Emails**: Send test emails to verify
6. **Monitor**: Watch logs and check inbox
7. **Scale**: Upgrade plan as needed

---

## Support Resources

### SendGrid
- Docs: [sendgrid.com/docs](https://sendgrid.com/docs)
- Support: [support.sendgrid.com](https://support.sendgrid.com)

### Gmail
- Help: [support.google.com/mail](https://support.google.com/mail)

### AWS SES
- Docs: [docs.aws.amazon.com/ses](https://docs.aws.amazon.com/ses)
- Forum: [forums.aws.amazon.com](https://forums.aws.amazon.com)

### Mailgun
- Docs: [documentation.mailgun.com](https://documentation.mailgun.com)
- Support: [help.mailgun.com](https://help.mailgun.com)

---

## Summary

The AmeriLend email service is now configured for production use with:
- ✅ SendGrid as default provider
- ✅ Support for multiple SMTP providers
- ✅ 8 professional email templates
- ✅ Configurable sender information
- ✅ Automatic retry and error handling
- ✅ Comprehensive logging

**Current Status**: Ready for production after adding API key to `.env`

**Recommended**: Start with SendGrid free tier (100 emails/day) for testing, then upgrade as needed.
