const https = require('https');
const crypto = require('crypto');

class AuthorizeNetPaymentService {
  constructor() {
    this.apiLoginId = process.env.AUTHORIZE_NET_API_LOGIN_ID;
    this.transactionKey = process.env.AUTHORIZE_NET_TRANSACTION_KEY;
    this.environment = process.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox'; // 'sandbox' or 'production'
    
    this.endpoints = {
      sandbox: 'https://apitest.authorize.net/xml/v1/request.api',
      production: 'https://api.authorize.net/xml/v1/request.api'
    };
    
    this.baseUrl = this.endpoints[this.environment];
  }

  /**
   * Create payment transaction
   */
  async createPaymentTransaction(paymentData) {
    const {
      amount,
      cardNumber,
      expirationDate, // MMYY format
      cardCode,
      firstName,
      lastName,
      email,
      address,
      city,
      state,
      zip,
      orderId,
      description
    } = paymentData;

    const requestBody = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: this.apiLoginId,
          transactionKey: this.transactionKey
        },
        refId: orderId,
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount: amount.toFixed(2),
          payment: {
            creditCard: {
              cardNumber: cardNumber,
              expirationDate: expirationDate,
              cardCode: cardCode
            }
          },
          order: {
            invoiceNumber: orderId,
            description: description || 'AmeriLend Processing Fee'
          },
          billTo: {
            firstName: firstName,
            lastName: lastName,
            company: 'AmeriLend',
            address: address,
            city: city,
            state: state,
            zip: zip,
            country: 'US',
            phoneNumber: '',
            faxNumber: '',
            email: email
          },
          customerIP: '127.0.0.1', // Should be actual customer IP
          transactionSettings: {
            setting: [
              {
                settingName: 'allowPartialAuth',
                settingValue: 'false'
              },
              {
                settingName: 'duplicateWindow',
                settingValue: '120'
              },
              {
                settingName: 'emailCustomer',
                settingValue: 'false'
              },
              {
                settingName: 'merchantEmail',
                settingValue: process.env.MERCHANT_EMAIL || 'support@amerilend.com'
              }
            ]
          }
        }
      }
    };

    try {
      const response = await this.makeAPIRequest(requestBody);
      return this.parseTransactionResponse(response);
    } catch (error) {
      throw new Error(`Authorize.Net transaction failed: ${error.message}`);
    }
  }

  /**
   * Create hosted payment form token
   */
  async createHostedPaymentToken(paymentData) {
    const {
      amount,
      orderId,
      description,
      customerEmail,
      returnUrl,
      cancelUrl
    } = paymentData;

    const requestBody = {
      getHostedPaymentPageRequest: {
        merchantAuthentication: {
          name: this.apiLoginId,
          transactionKey: this.transactionKey
        },
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount: amount.toFixed(2),
          order: {
            invoiceNumber: orderId,
            description: description || 'AmeriLend Processing Fee'
          },
          customer: {
            email: customerEmail
          }
        },
        hostedPaymentSettings: {
          setting: [
            {
              settingName: 'hostedPaymentReturnOptions',
              settingValue: JSON.stringify({
                url: returnUrl,
                urlText: 'Continue',
                cancelUrl: cancelUrl,
                cancelUrlText: 'Cancel'
              })
            },
            {
              settingName: 'hostedPaymentButtonOptions',
              settingValue: JSON.stringify({
                text: 'Pay Now'
              })
            },
            {
              settingName: 'hostedPaymentStyleOptions',
              settingValue: JSON.stringify({
                bgColor: '#1a365d', // Navy theme
                buttonTextColor: '#ffffff'
              })
            },
            {
              settingName: 'hostedPaymentPaymentOptions',
              settingValue: JSON.stringify({
                cardCodeRequired: true,
                showCreditCard: true,
                showBankAccount: false
              })
            },
            {
              settingName: 'hostedPaymentSecurityOptions',
              settingValue: JSON.stringify({
                captcha: true
              })
            }
          ]
        }
      }
    };

    try {
      const response = await this.makeAPIRequest(requestBody);
      return this.parseHostedPaymentResponse(response);
    } catch (error) {
      throw new Error(`Authorize.Net hosted payment creation failed: ${error.message}`);
    }
  }

  /**
   * Get transaction details
   */
  async getTransactionDetails(transactionId) {
    const requestBody = {
      getTransactionDetailsRequest: {
        merchantAuthentication: {
          name: this.apiLoginId,
          transactionKey: this.transactionKey
        },
        transId: transactionId
      }
    };

    try {
      const response = await this.makeAPIRequest(requestBody);
      return this.parseTransactionDetailsResponse(response);
    } catch (error) {
      throw new Error(`Failed to get transaction details: ${error.message}`);
    }
  }

  /**
   * Void transaction
   */
  async voidTransaction(transactionId) {
    const requestBody = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: this.apiLoginId,
          transactionKey: this.transactionKey
        },
        transactionRequest: {
          transactionType: 'voidTransaction',
          refTransId: transactionId
        }
      }
    };

    try {
      const response = await this.makeAPIRequest(requestBody);
      return this.parseTransactionResponse(response);
    } catch (error) {
      throw new Error(`Transaction void failed: ${error.message}`);
    }
  }

  /**
   * Refund transaction
   */
  async refundTransaction(transactionId, amount, cardNumber) {
    const requestBody = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: this.apiLoginId,
          transactionKey: this.transactionKey
        },
        transactionRequest: {
          transactionType: 'refundTransaction',
          amount: amount.toFixed(2),
          payment: {
            creditCard: {
              cardNumber: cardNumber.slice(-4), // Last 4 digits
              expirationDate: 'XXXX'
            }
          },
          refTransId: transactionId
        }
      }
    };

    try {
      const response = await this.makeAPIRequest(requestBody);
      return this.parseTransactionResponse(response);
    } catch (error) {
      throw new Error(`Transaction refund failed: ${error.message}`);
    }
  }

  /**
   * Validate webhook signature
   */
  validateWebhookSignature(payload, signature, timestamp) {
    const signatureKey = process.env.AUTHORIZE_NET_SIGNATURE_KEY;
    if (!signatureKey) {
      throw new Error('Authorize.Net signature key not configured');
    }

    const message = `${payload}${timestamp}`;
    const hash = crypto.createHmac('sha512', signatureKey.toUpperCase())
                      .update(message, 'utf8')
                      .digest('hex')
                      .toUpperCase();

    return hash === signature.toUpperCase();
  }

  /**
   * Make API request to Authorize.Net
   */
  async makeAPIRequest(requestBody) {
    return new Promise((resolve, reject) => {
      const postData = JSON.stringify(requestBody);
      
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(this.baseUrl, options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            resolve(response);
          } catch (error) {
            reject(new Error(`Invalid JSON response: ${error.message}`));
          }
        });
      });

      req.on('error', (error) => {
        reject(new Error(`Request failed: ${error.message}`));
      });

      req.write(postData);
      req.end();
    });
  }

  /**
   * Parse transaction response
   */
  parseTransactionResponse(response) {
    const transactionResponse = response.transactionResponse;
    
    if (!transactionResponse) {
      throw new Error('Invalid transaction response format');
    }

    const isSuccess = transactionResponse.responseCode === '1';
    const isDeclined = transactionResponse.responseCode === '2';
    const isError = transactionResponse.responseCode === '3';

    return {
      success: isSuccess,
      declined: isDeclined,
      error: isError,
      transactionId: transactionResponse.transId,
      authCode: transactionResponse.authCode,
      avsResultCode: transactionResponse.avsResultCode,
      cvvResultCode: transactionResponse.cvvResultCode,
      responseCode: transactionResponse.responseCode,
      responseText: transactionResponse.messages?.[0]?.description || '',
      accountNumber: transactionResponse.accountNumber,
      accountType: transactionResponse.accountType,
      rawResponse: response
    };
  }

  /**
   * Parse hosted payment response
   */
  parseHostedPaymentResponse(response) {
    const token = response.token;
    
    if (!token) {
      const messages = response.messages?.message || [];
      const errorMessage = messages.map(m => m.text).join(', ');
      throw new Error(`Hosted payment creation failed: ${errorMessage}`);
    }

    return {
      success: true,
      token: token,
      formUrl: `${this.baseUrl.replace('/xml/v1/request.api', '')}/payment/payment`,
      environment: this.environment
    };
  }

  /**
   * Parse transaction details response
   */
  parseTransactionDetailsResponse(response) {
    const transaction = response.transaction;
    
    if (!transaction) {
      const messages = response.messages?.message || [];
      const errorMessage = messages.map(m => m.text).join(', ');
      throw new Error(`Transaction details not found: ${errorMessage}`);
    }

    return {
      transactionId: transaction.transId,
      submitTimeUTC: transaction.submitTimeUTC,
      submitTimeLocal: transaction.submitTimeLocal,
      transactionType: transaction.transactionType,
      transactionStatus: transaction.transactionStatus,
      responseCode: transaction.responseCode,
      responseReasonCode: transaction.responseReasonCode,
      responseReasonDescription: transaction.responseReasonDescription,
      authCode: transaction.authCode,
      avsResponse: transaction.avsResponse,
      cardCodeResponse: transaction.cardCodeResponse,
      settleAmount: parseFloat(transaction.settleAmount || 0),
      taxExempt: transaction.taxExempt,
      payment: transaction.payment,
      customer: transaction.customer,
      billTo: transaction.billTo,
      shipTo: transaction.shipTo,
      recurringBilling: transaction.recurringBilling,
      product: transaction.product
    };
  }

  /**
   * Get payment form HTML for embedded use
   */
  getEmbeddedFormHTML(token) {
    return `
      <form method="post" action="${this.baseUrl.replace('/xml/v1/request.api', '')}/payment/payment" id="formAuthorizeNetPage">
        <input type="hidden" name="token" value="${token}" />
        <button type="submit" class="btn btn-primary">Pay with Credit Card</button>
      </form>
    `;
  }
}

module.exports = AuthorizeNetPaymentService;