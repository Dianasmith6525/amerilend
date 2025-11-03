# AmeriLend Platform - Twilio SMS Integration Configuration

## 📱 TWILIO SMS SERVICE SETUP

### Environment Variables Required

Add these environment variables to your `.env` file:

```bash
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WEBHOOK_SECRET=your_webhook_secret_here

# Base URL for webhooks and links
BASE_URL=https://yourdomain.com

# Optional: Twilio Messaging Service (for better deliverability)
TWILIO_MESSAGING_SERVICE_SID=your_messaging_service_sid
```

### 🚀 Installation Steps

1. **Install Twilio SDK**
   ```bash
   npm install twilio
   npm install express-rate-limit express-validator
   ```

2. **Create Twilio Account**
   - Sign up at https://www.twilio.com
   - Get your Account SID and Auth Token from Console
   - Purchase a phone number for SMS sending

3. **Configure Webhooks**
   - In Twilio Console, configure webhook URL for delivery status
   - URL: `https://yourdomain.com/api/sms/delivery-status`
   - HTTP Method: POST

4. **Set Up Messaging Service (Recommended)**
   - Create a Messaging Service in Twilio Console
   - Add your phone number to the Messaging Service
   - Use Messaging Service SID instead of phone number for better deliverability

### 📋 Integration with Express App

Add the SMS routes to your main Express app:

```javascript
// app.js or server.js
const smsRoutes = require('./routes/sms');
const TwilioIntegrationMiddleware = require('./middleware/twilio-integration');

// Initialize Twilio middleware
const twilioMiddleware = new TwilioIntegrationMiddleware();

// Apply Twilio middleware globally for event-driven SMS
app.use(twilioMiddleware.getMiddleware());

// Add SMS routes
app.use('/api/sms', smsRoutes);
```

### 🔧 SMS Templates Available

| Template Name | Use Case | Required Data |
|---------------|----------|---------------|
| `welcome` | New user registration | `firstName`, `loginUrl` |
| `loanSubmitted` | Loan application submitted | `loanId` |
| `loanApproved` | Loan approved | `loanId`, `amount`, `nextStepsUrl` |
| `loanRejected` | Loan rejected | `loanId`, `detailsUrl` |
| `paymentDue` | Payment reminder | `amount`, `dueDate`, `paymentUrl` |
| `paymentReceived` | Payment confirmation | `amount`, `loanId` |
| `documentRequired` | Documents needed | `loanId`, `documentTypes`, `uploadUrl` |
| `documentApproved` | Documents approved | `loanId` |
| `mfaCode` | MFA verification | `code` |
| `passwordReset` | Password reset | `code` |
| `accountLocked` | Security alert | None |
| `latePayment` | Late payment warning | `loanId`, `amount`, `paymentUrl` |
| `maintenanceAlert` | System maintenance | `maintenanceTime` |
| `promotionalOffer` | Marketing message | `loanType`, `amount`, `rate`, `applyUrl` |

### 📱 API Endpoints

#### Send Single SMS
```
POST /api/sms/send
Authorization: Bearer <token>

{
  "phoneNumber": "+1234567890",
  "template": "welcome",
  "templateData": {
    "firstName": "John",
    "loginUrl": "https://app.amerilend.com/login"
  }
}
```

#### Send Bulk SMS (Admin Only)
```
POST /api/sms/send-bulk
Authorization: Bearer <admin_token>

{
  "recipients": [
    {
      "phoneNumber": "+1234567890",
      "data": { "firstName": "John" }
    },
    {
      "phoneNumber": "+0987654321",
      "data": { "firstName": "Jane" }
    }
  ],
  "template": "welcome",
  "templateData": {
    "loginUrl": "https://app.amerilend.com/login"
  }
}
```

#### Phone Verification
```
POST /api/sms/verify-phone
Authorization: Bearer <token>

{
  "phoneNumber": "+1234567890"
}
```

#### Confirm Phone Verification
```
POST /api/sms/confirm-phone
Authorization: Bearer <token>

{
  "code": "123456"
}
```

### 🎯 Event-Driven SMS Triggers

The system automatically sends SMS notifications based on application events:

```javascript
// In your application logic, trigger events like this:
res.json({
  success: true,
  data: loanData,
  event: 'loan.submitted',
  eventData: {
    loanId: loan.id,
    amount: loan.amount
  }
});

// The Twilio middleware will automatically send appropriate SMS
```

### 📊 Rate Limiting

| User Type | Rate Limit | Window |
|-----------|------------|--------|
| Regular User | 5 SMS | 15 minutes |
| Admin User | 50 SMS | 15 minutes |
| Per Phone Number | 10 SMS | 1 hour |
| Global Limit | 1000 SMS | 1 hour |

### 🔒 Security Features

- **Webhook Signature Validation**: All webhooks are validated using Twilio signature
- **Phone Number Validation**: E.164 format validation
- **Rate Limiting**: Multiple layers of rate limiting
- **User Authorization**: Users can only send SMS to their verified phone number
- **Admin Controls**: Bulk SMS and analytics restricted to admin users

### 📈 Analytics and Monitoring

#### Get SMS Analytics (Admin)
```
GET /api/sms/analytics?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <admin_token>
```

#### Get Rate Limit Status
```
GET /api/sms/rate-limit-status
Authorization: Bearer <token>
```

#### Get Message History (Admin)
```
GET /api/sms/history/+1234567890
Authorization: Bearer <admin_token>
```

### 🔧 Configuration Options

#### Smart Scheduling
SMS messages can be scheduled for optimal delivery times:

```javascript
// Messages will be scheduled for user's preferred hours
await req.scheduleSmartSMS(phoneNumber, 'paymentDue', templateData, {
  timezone: 'America/New_York',
  preferredTime: { start: 9, end: 21 }, // 9 AM to 9 PM
  urgency: 'normal' // 'high', 'normal', 'low'
});
```

#### Batch Processing
```javascript
// Process multiple SMS requests efficiently
const requests = [
  { phoneNumber: '+1234567890', template: 'welcome', templateData: {...} },
  { phoneNumber: '+0987654321', template: 'welcome', templateData: {...} }
];

const results = await req.processBatchSMS(requests);
```

### 🚨 Error Handling

The service includes comprehensive error handling:

- **Invalid Phone Numbers**: Automatic validation and formatting
- **Rate Limit Exceeded**: Graceful degradation with retry information
- **Twilio API Errors**: Proper error logging and user feedback
- **Webhook Failures**: Automatic retry mechanisms
- **Template Errors**: Validation of template data

### 📊 Monitoring and Alerts

1. **Delivery Status Tracking**: Real-time delivery status updates
2. **Failed Message Handling**: Automatic logging and alerting
3. **Rate Limit Monitoring**: Proactive alerts before limits are reached
4. **Cost Tracking**: Monitor SMS costs and usage patterns
5. **Performance Metrics**: Track response times and success rates

### 🔄 Integration with Other Services

The Twilio SMS service integrates seamlessly with:

- **User Authentication**: Phone verification for 2FA
- **Loan Processing**: Automated status notifications
- **Payment System**: Payment reminders and confirmations
- **Document Management**: Document requirement notifications
- **Admin Dashboard**: Bulk messaging and analytics
- **Security System**: Fraud alerts and account security

### 📱 Mobile App Integration

For mobile applications, the SMS service provides:

- **Deep Links**: SMS messages include deep links to specific app screens
- **Universal Links**: iOS and Android universal link support
- **Push Notification Fallback**: SMS as fallback when push notifications fail
- **User Preferences**: Granular control over SMS notification types

### 🌐 International Support

While primarily designed for U.S. operations, the service supports:

- **International Phone Numbers**: E.164 format validation
- **Country Code Detection**: Automatic country code addition
- **Timezone Handling**: Smart scheduling across timezones
- **Regulatory Compliance**: TCPA compliance for U.S. SMS marketing

### 🔧 Development and Testing

#### Test Mode Configuration
```bash
# Use Twilio test credentials for development
TWILIO_ACCOUNT_SID=ACtest123...
TWILIO_AUTH_TOKEN=test_token
TWILIO_PHONE_NUMBER=+15005550006  # Twilio test number
```

#### Mock SMS Service
For development without actual SMS sending:

```javascript
// Set environment variable to enable mock mode
TWILIO_MOCK_MODE=true

// Mock service will log messages instead of sending
```

This comprehensive Twilio SMS integration provides enterprise-grade messaging capabilities with proper security, monitoring, and automation for the AmeriLend platform.