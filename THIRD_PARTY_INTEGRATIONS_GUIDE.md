# 🔗 AmeriLend Third-Party Integrations Setup Guide

## Overview
This guide will help you configure DocuSign, Twilio, and Google Maps integrations for the AmeriLend platform. These integrations provide essential functionality for loan processing, customer communications, and address verification.

## 📋 Prerequisites

### Environment Variables Setup
Create a `.env` file in your project root with the following variables:

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_URL=your_postgresql_connection_string

# DocuSign Configuration
DOCUSIGN_INTEGRATION_KEY=your_docusign_integration_key
DOCUSIGN_USER_ID=your_docusign_user_id
DOCUSIGN_ACCOUNT_ID=your_docusign_account_id
DOCUSIGN_PRIVATE_KEY_PATH=./keys/docusign_private.key
DOCUSIGN_BASE_PATH=https://demo.docusign.net/restapi  # Use https://na1.docusign.net/restapi for production

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Google Maps Configuration
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_here
```

## 🔐 Security Setup

### 1. DocuSign Private Key
DocuSign uses JWT authentication which requires a private key:

1. Create a `keys` directory in your project root
2. Generate or download your DocuSign private key
3. Save it as `keys/docusign_private.key`
4. Ensure the file has proper permissions (600)

```bash
mkdir keys
chmod 600 keys/docusign_private.key
```

### 2. Environment File Security
Ensure your `.env` file is never committed to version control:

```bash
# Add to .gitignore
.env
keys/
*.key
*.pem
```

## 📄 DocuSign Integration Setup

### 1. Create DocuSign Developer Account
1. Visit [DocuSign Developer Center](https://developers.docusign.com/)
2. Create a free developer account
3. Create a new application in the Apps and Keys section

### 2. Configure DocuSign Application
1. **Application Name**: AmeriLend Loan Platform
2. **Authentication**: JWT Grant
3. **Redirect URIs**: Add your callback URLs
4. **RSA Keypair**: Generate and download the private key

### 3. Get Required Credentials
- **Integration Key**: Found in your app settings
- **User ID**: Your DocuSign user GUID
- **Account ID**: Your DocuSign account ID
- **Private Key**: Downloaded RSA private key

### 4. Grant Consent
Visit this URL to grant consent for your application:
```
https://account-d.docusign.com/oauth/auth?response_type=code&scope=signature%20impersonation&client_id=YOUR_INTEGRATION_KEY&redirect_uri=https://www.docusign.com
```

### 5. Test DocuSign Integration
```bash
curl -X POST http://localhost:3000/api/integrations/docusign/create-envelope \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "loanData": {
      "applicationId": "TEST-001",
      "loanAmount": 25000,
      "firstName": "John",
      "lastName": "Doe"
    },
    "signerInfo": {
      "email": "john@example.com",
      "name": "John Doe"
    }
  }'
```

## 📱 Twilio SMS Integration Setup

### 1. Create Twilio Account
1. Visit [Twilio Console](https://console.twilio.com/)
2. Sign up for a free account (includes $15 credit)
3. Verify your phone number

### 2. Get Twilio Credentials
1. **Account SID**: Found on the Twilio Console dashboard
2. **Auth Token**: Found on the dashboard (click to reveal)
3. **Phone Number**: Purchase a phone number or use trial number

### 3. Configure Webhooks (Optional)
For delivery status updates:
1. Go to Phone Numbers → Manage → Active Numbers
2. Select your Twilio number
3. Add webhook URL: `https://yourdomain.com/api/integrations/twilio/webhook`

### 4. Test Twilio Integration
```bash
curl -X POST http://localhost:3000/api/integrations/twilio/send-sms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "to": "+1234567890",
    "templateName": "applicationReceived",
    "variables": {
      "name": "John Doe",
      "applicationId": "APP-001"
    }
  }'
```

## 🗺️ Google Maps Integration Setup

### 1. Create Google Cloud Project
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable billing (required for Maps API)

### 2. Enable Required APIs
Enable these APIs in the Google Cloud Console:
- **Geocoding API**: For address validation
- **Places API**: For location details
- **Maps JavaScript API**: For map displays

### 3. Create API Key
1. Go to APIs & Services → Credentials
2. Click "Create Credentials" → "API Key"
3. Restrict the API key to specific APIs and websites

### 4. Configure API Key Restrictions
**Application restrictions**:
- HTTP referrers: Add your domain (e.g., `yoursite.com/*`)

**API restrictions**:
- Geocoding API
- Places API
- Maps JavaScript API

### 5. Test Google Maps Integration
```bash
curl -X POST http://localhost:3000/api/integrations/maps/validate-address \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001"
    }
  }'
```

## 🚀 Production Deployment

### 1. Update Environment Variables
For production, update these settings:

```bash
NODE_ENV=production
DOCUSIGN_BASE_PATH=https://na1.docusign.net/restapi
```

### 2. Secure API Keys
- Use environment variables or secure key management
- Never commit credentials to version control
- Rotate keys regularly
- Use different keys for development/production

### 3. Rate Limiting
Configure rate limits for API endpoints:

```javascript
// Add to server configuration
const rateLimit = require("express-rate-limit");

const integrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/integrations', integrationLimiter);
```

### 4. Monitoring and Logging
Set up monitoring for:
- API response times
- Error rates
- Usage quotas
- Webhook deliveries

## 🧪 Testing and Validation

### 1. Run Integration Tests
```bash
node test-all-integrations.js
```

### 2. Use Dashboard for Testing
Open the integrations dashboard:
```bash
# Start server
npm run dev

# Open dashboard
open http://localhost:3000/integrations-dashboard.html
```

### 3. Test Complete Workflow
Use the workflow tab in the dashboard to test the complete loan approval process.

## ⚠️ Troubleshooting

### Common DocuSign Issues
1. **"consent_required" error**: Run the consent URL again
2. **"invalid_grant" error**: Check private key format and permissions
3. **"account_not_found" error**: Verify account ID is correct

### Common Twilio Issues
1. **"Authentication Error"**: Verify Account SID and Auth Token
2. **"Invalid phone number"**: Ensure E.164 format (+1234567890)
3. **"Messaging service not found"**: Check phone number ownership

### Common Google Maps Issues
1. **"API key not valid"**: Check API key restrictions
2. **"OVER_QUERY_LIMIT"**: Check quotas in Google Cloud Console
3. **"REQUEST_DENIED"**: Ensure billing is enabled

## 📊 Monitoring and Analytics

### 1. Integration Health Checks
```bash
# Check all integrations status
curl http://localhost:3000/api/integrations/status
```

### 2. Usage Analytics
- DocuSign: Envelope status tracking
- Twilio: Message delivery reports
- Google Maps: Geocoding success rates

### 3. Error Tracking
Set up error tracking for:
- Failed API calls
- Invalid responses
- Rate limit exceeded
- Authentication failures

## 🔄 Maintenance

### Regular Tasks
1. **Monthly**: Review API usage and costs
2. **Quarterly**: Rotate API keys and tokens
3. **Yearly**: Update integration dependencies

### Updates and Patches
Keep integration libraries updated:
```bash
npm update docusign-esign twilio @googlemaps/js-api-loader
```

## 📞 Support Contacts

### DocuSign Support
- Developer Support: [support.docusign.com](https://support.docusign.com)
- API Documentation: [developers.docusign.com](https://developers.docusign.com)

### Twilio Support
- Console: [console.twilio.com](https://console.twilio.com)
- Documentation: [twilio.com/docs](https://twilio.com/docs)

### Google Maps Support
- Cloud Console: [console.cloud.google.com](https://console.cloud.google.com)
- Documentation: [developers.google.com/maps](https://developers.google.com/maps)

---

## Quick Start Commands

```bash
# 1. Install dependencies
npm install docusign-esign twilio @googlemaps/js-api-loader

# 2. Copy environment template
cp .env.example .env

# 3. Configure your API keys in .env

# 4. Start the server
npm run dev

# 5. Test integrations
open http://localhost:3000/integrations-dashboard.html
```

**✅ Integration Status**: All third-party integrations are ready for configuration and testing!