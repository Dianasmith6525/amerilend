# Payment Processing Integration Guide

## Overview
AmeriLend now supports two payment methods for processing loan fees and monthly payments:
1. **Credit/Debit Cards** via Authorize.Net
2. **Bitcoin (BTC)** via blockchain transactions

---

## Payment Methods

### 1. Authorize.Net (Credit/Debit Cards)

#### Setup Instructions

1. **Get Authorize.Net Credentials**
   - Sign up at [Authorize.Net](https://www.authorize.net/)
   - For testing, use the Sandbox environment
   - For production, use your live account credentials

2. **Configure Environment Variables**
   Edit `.env` file in the project root:
   ```env
   AUTHORIZENET_API_LOGIN_ID=your_api_login_id
   AUTHORIZENET_TRANSACTION_KEY=your_transaction_key
   AUTHORIZENET_ENVIRONMENT=sandbox  # or 'production'
   ```

3. **Test Credentials (Sandbox)**
   - API Login ID: Provided by Authorize.Net
   - Transaction Key: Provided by Authorize.Net
   - Test Card Numbers:
     - Visa: 4007000000027
     - MasterCard: 5424000000000015
     - American Express: 370000000000002
     - Discover: 6011000000000012

#### Features
- ✅ Credit card payments (Visa, MasterCard, Amex, Discover)
- ✅ Debit card payments
- ✅ Instant transaction processing
- ✅ Transaction refunds
- ✅ Transaction history and details
- ✅ Secure tokenization
- ✅ PCI DSS compliant

#### API Endpoints

**Process Payment**
```
POST /api/payments/credit-card
Body: {
  amount: 500.00,
  cardNumber: "4111111111111111",
  expirationDate: "1226",
  cardCode: "123",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  loanId: "123",
  paymentType: "loan_fee"
}
```

**Refund Transaction**
```
POST /api/payments/refund
Body: {
  transactionId: "123456",
  amount: 500.00,
  cardNumber: "1111"
}
```

**Get Transaction Details**
```
GET /api/payments/transaction/:id
```

---

### 2. Bitcoin Payment Processing

#### Setup Instructions

1. **Choose Bitcoin Network**
   - **Testnet**: For development and testing (no real money)
   - **Mainnet**: For production (real Bitcoin transactions)

2. **Configure Environment Variables**
   Edit `.env` file:
   ```env
   BITCOIN_NETWORK=testnet  # or 'mainnet'
   BITCOIN_WALLET_ADDRESS=your_btc_address
   BITCOIN_API_KEY=your_blockcypher_api_token  # Optional
   ```

3. **Get a Bitcoin Wallet**
   - For Testnet: Use a testnet wallet like [Bitcoin Testnet Faucet](https://testnet-faucet.mempool.co/)
   - For Mainnet: Use a secure wallet like Ledger, Trezor, or a trusted exchange

4. **BlockCypher API (Optional)**
   - Sign up at [BlockCypher](https://www.blockcypher.com/)
   - Get a free API token for enhanced transaction monitoring
   - Free tier: 200 requests/hour, 3 requests/second

#### Features
- ✅ Real-time Bitcoin price conversion (USD to BTC)
- ✅ QR code generation for easy mobile payments
- ✅ Payment address generation
- ✅ Transaction monitoring and verification
- ✅ Confirmation tracking
- ✅ Invoice expiration (30 minutes default)
- ✅ Support for both mainnet and testnet

#### API Endpoints

**Create Bitcoin Invoice**
```
POST /api/payments/bitcoin/create-invoice
Body: {
  loanId: "123",
  amount: 500.00,
  paymentType: "loan_fee"
}

Response: {
  invoiceId: "LOAN-123-1234567890",
  usdAmount: 500.00,
  btcAmount: 0.01234567,
  exchangeRate: 40500.00,
  paymentAddress: "tb1q...",
  bitcoinUri: "bitcoin:tb1q...?amount=0.01234567",
  qrCodeData: "bitcoin:tb1q...",
  expiresAt: "2025-10-30T15:30:00Z"
}
```

**Check Payment Status**
```
GET /api/payments/bitcoin/check/:address?expectedAmount=0.01234567
```

**Get Bitcoin Price**
```
GET /api/payments/bitcoin/price

Response: {
  price: 40500.00,
  currency: "USD",
  timestamp: "2025-10-30T14:00:00Z"
}
```

**Convert USD to BTC**
```
POST /api/payments/bitcoin/convert
Body: { amount: 500.00 }

Response: {
  usdAmount: 500.00,
  btcAmount: 0.01234567,
  exchangeRate: 40500.00
}
```

**Get Transaction Details**
```
GET /api/payments/bitcoin/transaction/:txHash
```

---

## User Flow

### Credit Card Payment Flow

1. User navigates to payment page: `/payment/:loanId`
2. Selects "Credit/Debit Card" option
3. Enters card details:
   - Cardholder name
   - Card number
   - Expiration date (MM/YY)
   - CVV code
4. Clicks "Pay" button
5. Payment processed instantly
6. Success/failure message displayed
7. Transaction ID saved to database
8. User redirected to loan dashboard

### Bitcoin Payment Flow

1. User navigates to payment page: `/payment/:loanId`
2. Selects "Bitcoin (BTC)" option
3. System creates invoice with:
   - Current BTC/USD exchange rate
   - Unique payment address
   - QR code for mobile wallet
   - Expiration time (30 minutes)
4. User sends Bitcoin to provided address using:
   - Mobile wallet (scan QR code)
   - Desktop wallet (copy address)
5. User clicks "I Have Sent the Payment"
6. System checks blockchain for payment
7. Payment confirmed (or pending confirmation)
8. User redirected to loan dashboard

---

## Security Best Practices

### Credit Card Processing
- ✅ Never store full credit card numbers
- ✅ Use Authorize.Net's secure tokenization
- ✅ PCI DSS Level 1 compliant gateway
- ✅ SSL/TLS encryption for all API calls
- ✅ CVV codes are never stored
- ✅ Card data never touches your server

### Bitcoin Processing
- ✅ Generate unique addresses per transaction
- ✅ Validate addresses before displaying
- ✅ Set invoice expiration times
- ✅ Wait for blockchain confirmations
- ✅ Monitor for double-spend attempts
- ✅ Use testnet for development
- ✅ Secure wallet private keys (never share)

---

## Testing

### Test Credit Card Payments

1. Use Authorize.Net sandbox mode
2. Test card numbers provided above
3. Any future expiration date works
4. Any 3-4 digit CVV works
5. Monitor transactions in Authorize.Net dashboard

### Test Bitcoin Payments

1. Set `BITCOIN_NETWORK=testnet` in `.env`
2. Get free testnet Bitcoin from faucets:
   - https://testnet-faucet.mempool.co/
   - https://coinfaucet.eu/en/btc-testnet/
3. Use a testnet wallet:
   - Electrum (testnet mode)
   - Bitcoin Core (testnet mode)
   - Mobile wallets with testnet support
4. Send testnet BTC to generated address
5. Wait for transaction to appear on blockchain
6. Verify payment detection works

---

## Production Deployment

### Authorize.Net
1. Switch to production credentials
2. Set `AUTHORIZENET_ENVIRONMENT=production`
3. Complete PCI compliance requirements
4. Enable fraud detection tools
5. Set up transaction email notifications
6. Configure settlement schedules

### Bitcoin
1. Switch to mainnet: `BITCOIN_NETWORK=mainnet`
2. Use a secure wallet for receiving payments
3. Implement proper key management
4. Consider using a payment processor like:
   - BTCPay Server (self-hosted)
   - Coinbase Commerce
   - BitPay
5. Monitor for confirmations (recommend 3-6 confirmations)
6. Implement webhook handlers for payment updates

---

## Payment Types

The system supports three payment types:

1. **loan_fee**: One-time processing fee when loan is approved
2. **monthly_payment**: Regular monthly loan payments
3. **early_payment**: Additional principal payments

---

## Error Handling

### Credit Card Errors
- **Declined**: Insufficient funds, card limit exceeded
- **Invalid Card**: Incorrect card number or expired card
- **CVV Mismatch**: Wrong security code
- **Network Error**: Connection to Authorize.Net failed

### Bitcoin Errors
- **Insufficient Amount**: User sent less BTC than required
- **Expired Invoice**: Payment took longer than 30 minutes
- **Network Error**: Blockchain API unavailable
- **Address Validation Failed**: Invalid Bitcoin address format

---

## Monitoring & Analytics

### Transaction Tracking
- All payments logged to database
- Transaction IDs stored for reference
- Payment method and type recorded
- Timestamps for audit trail
- User association maintained

### Recommended Monitoring
- Failed payment rates
- Average transaction time
- Payment method preferences
- Revenue by payment type
- Refund frequency

---

## Support & Troubleshooting

### Common Issues

**Authorize.Net: "Authentication Failed"**
- Check API Login ID and Transaction Key
- Verify environment setting (sandbox vs production)
- Ensure credentials match the environment

**Bitcoin: "Payment Not Detected"**
- Wait for blockchain propagation (10-30 seconds)
- Verify correct amount was sent
- Check if using correct network (testnet vs mainnet)
- Ensure payment address matches exactly

**Bitcoin: "Invoice Expired"**
- Generate new invoice
- Complete payment within 30 minutes
- Consider increasing expiration time for large amounts

---

## Future Enhancements

Potential additions to payment system:
- ACH/Bank transfer support
- PayPal integration
- Other cryptocurrencies (Ethereum, USDC)
- Recurring payment automation
- Payment plans and installments
- Wallet integration for returning customers
- Multi-currency support

---

## API Rate Limits

### Authorize.Net
- No specific rate limits for merchant API
- Subject to fair use policy
- Batch processing available for high volume

### BlockCypher (Free Tier)
- 200 requests per hour
- 3 requests per second
- Upgrade to paid tiers for higher limits

### Bitcoin Network
- No API rate limits
- Transaction fees vary by network congestion
- Confirmation times: 10 minutes average per block

---

## Compliance & Regulations

### Financial Regulations
- ✅ PCI DSS compliance (via Authorize.Net)
- ✅ GDPR data protection
- ✅ AML/KYC requirements for loans
- ✅ TILA disclosure requirements
- ⚠️ Bitcoin: Check state and federal regulations

### Record Keeping
- Maintain transaction records for 7 years
- Store payment confirmations
- Keep audit trail of all refunds
- Document fee structures

---

## Contact & Resources

### Documentation
- Authorize.Net API Docs: https://developer.authorize.net/
- Bitcoin Developer Guide: https://developer.bitcoin.org/
- BlockCypher API: https://www.blockcypher.com/dev/

### Support
For technical issues or questions about the payment integration, contact the development team or refer to the official documentation for each payment provider.
