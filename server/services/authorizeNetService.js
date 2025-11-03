const ApiContracts = require('authorizenet').APIContracts;
const ApiControllers = require('authorizenet').APIControllers;
const SDKConstants = require('authorizenet').Constants;

class AuthorizeNetService {
  constructor() {
    this.apiLoginId = process.env.AUTHORIZENET_API_LOGIN_ID;
    this.transactionKey = process.env.AUTHORIZENET_TRANSACTION_KEY;
    this.environment = process.env.AUTHORIZENET_ENVIRONMENT || 'sandbox';
  }

  getMerchantAuth() {
    const merchantAuth = new ApiContracts.MerchantAuthenticationType();
    merchantAuth.setName(this.apiLoginId);
    merchantAuth.setTransactionKey(this.transactionKey);
    return merchantAuth;
  }

  /**
   * Process a credit card payment
   * @param {Object} paymentData - Payment information
   * @returns {Promise<Object>} - Transaction result
   */
  async processPayment(paymentData) {
    const {
      amount,
      cardNumber,
      expirationDate, // Format: MMYY
      cardCode,
      firstName,
      lastName,
      email,
      invoiceNumber,
      description,
    } = paymentData;

    return new Promise((resolve, reject) => {
      try {
        // Create credit card object
        const creditCard = new ApiContracts.CreditCardType();
        creditCard.setCardNumber(cardNumber);
        creditCard.setExpirationDate(expirationDate);
        creditCard.setCardCode(cardCode);

        // Create payment method
        const paymentType = new ApiContracts.PaymentType();
        paymentType.setCreditCard(creditCard);

        // Create order information
        const orderDetails = new ApiContracts.OrderType();
        orderDetails.setInvoiceNumber(invoiceNumber);
        orderDetails.setDescription(description || 'Loan Payment');

        // Create customer data
        const customerData = new ApiContracts.CustomerDataType();
        customerData.setType(ApiContracts.CustomerTypeEnum.INDIVIDUAL);
        customerData.setEmail(email);

        // Create billTo object
        const billTo = new ApiContracts.CustomerAddressType();
        billTo.setFirstName(firstName);
        billTo.setLastName(lastName);

        // Create transaction request
        const transactionRequest = new ApiContracts.TransactionRequestType();
        transactionRequest.setTransactionType(ApiContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
        transactionRequest.setPayment(paymentType);
        transactionRequest.setAmount(amount);
        transactionRequest.setOrder(orderDetails);
        transactionRequest.setBillTo(billTo);
        transactionRequest.setCustomer(customerData);

        // Create request
        const createRequest = new ApiContracts.CreateTransactionRequest();
        createRequest.setMerchantAuthentication(this.getMerchantAuth());
        createRequest.setTransactionRequest(transactionRequest);

        // Execute transaction
        const ctrl = new ApiControllers.CreateTransactionController(createRequest.getJSON());

        if (this.environment === 'production') {
          ctrl.setEnvironment(SDKConstants.endpoint.production);
        } else {
          ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
        }

        ctrl.execute(() => {
          const apiResponse = ctrl.getResponse();
          const response = new ApiContracts.CreateTransactionResponse(apiResponse);

          if (response != null) {
            if (response.getMessages().getResultCode() === ApiContracts.MessageTypeEnum.OK) {
              const transactionResponse = response.getTransactionResponse();
              
              if (transactionResponse.getMessages() != null) {
                resolve({
                  success: true,
                  transactionId: transactionResponse.getTransId(),
                  authCode: transactionResponse.getAuthCode(),
                  messageCode: transactionResponse.getMessages().getMessage()[0].getCode(),
                  description: transactionResponse.getMessages().getMessage()[0].getDescription(),
                  accountNumber: transactionResponse.getAccountNumber(),
                  accountType: transactionResponse.getAccountType(),
                });
              } else {
                if (transactionResponse.getErrors() != null) {
                  const errorCode = transactionResponse.getErrors().getError()[0].getErrorCode();
                  const errorText = transactionResponse.getErrors().getError()[0].getErrorText();
                  reject({
                    success: false,
                    error: `Error Code: ${errorCode}, Error: ${errorText}`,
                  });
                }
              }
            } else {
              if (response.getTransactionResponse() != null && response.getTransactionResponse().getErrors() != null) {
                const errorCode = response.getTransactionResponse().getErrors().getError()[0].getErrorCode();
                const errorText = response.getTransactionResponse().getErrors().getError()[0].getErrorText();
                reject({
                  success: false,
                  error: `Error Code: ${errorCode}, Error: ${errorText}`,
                });
              } else {
                const errorCode = response.getMessages().getMessage()[0].getCode();
                const errorText = response.getMessages().getMessage()[0].getText();
                reject({
                  success: false,
                  error: `Error Code: ${errorCode}, Error: ${errorText}`,
                });
              }
            }
          } else {
            reject({
              success: false,
              error: 'No response from payment gateway',
            });
          }
        });
      } catch (error) {
        reject({
          success: false,
          error: error.message,
        });
      }
    });
  }

  /**
   * Refund a transaction
   * @param {Object} refundData - Refund information
   * @returns {Promise<Object>} - Refund result
   */
  async refundTransaction(refundData) {
    const { transactionId, amount, cardNumber } = refundData;

    return new Promise((resolve, reject) => {
      try {
        const merchantAuth = this.getMerchantAuth();

        // Create payment method for refund
        const creditCard = new ApiContracts.CreditCardType();
        creditCard.setCardNumber(cardNumber.slice(-4)); // Last 4 digits
        creditCard.setExpirationDate('XXXX');

        const paymentType = new ApiContracts.PaymentType();
        paymentType.setCreditCard(creditCard);

        // Create transaction request
        const transactionRequest = new ApiContracts.TransactionRequestType();
        transactionRequest.setTransactionType(ApiContracts.TransactionTypeEnum.REFUNDTRANSACTION);
        transactionRequest.setAmount(amount);
        transactionRequest.setPayment(paymentType);
        transactionRequest.setRefTransId(transactionId);

        const createRequest = new ApiContracts.CreateTransactionRequest();
        createRequest.setMerchantAuthentication(merchantAuth);
        createRequest.setTransactionRequest(transactionRequest);

        const ctrl = new ApiControllers.CreateTransactionController(createRequest.getJSON());

        if (this.environment === 'production') {
          ctrl.setEnvironment(SDKConstants.endpoint.production);
        } else {
          ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
        }

        ctrl.execute(() => {
          const apiResponse = ctrl.getResponse();
          const response = new ApiContracts.CreateTransactionResponse(apiResponse);

          if (response != null && response.getMessages().getResultCode() === ApiContracts.MessageTypeEnum.OK) {
            resolve({
              success: true,
              transactionId: response.getTransactionResponse().getTransId(),
              message: 'Refund processed successfully',
            });
          } else {
            reject({
              success: false,
              error: 'Refund failed',
            });
          }
        });
      } catch (error) {
        reject({
          success: false,
          error: error.message,
        });
      }
    });
  }

  /**
   * Get transaction details
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Object>} - Transaction details
   */
  async getTransactionDetails(transactionId) {
    return new Promise((resolve, reject) => {
      try {
        const merchantAuth = this.getMerchantAuth();

        const getRequest = new ApiContracts.GetTransactionDetailsRequest();
        getRequest.setMerchantAuthentication(merchantAuth);
        getRequest.setTransId(transactionId);

        const ctrl = new ApiControllers.GetTransactionDetailsController(getRequest.getJSON());

        if (this.environment === 'production') {
          ctrl.setEnvironment(SDKConstants.endpoint.production);
        } else {
          ctrl.setEnvironment(SDKConstants.endpoint.sandbox);
        }

        ctrl.execute(() => {
          const apiResponse = ctrl.getResponse();
          const response = new ApiContracts.GetTransactionDetailsResponse(apiResponse);

          if (response != null && response.getMessages().getResultCode() === ApiContracts.MessageTypeEnum.OK) {
            const transaction = response.getTransaction();
            resolve({
              success: true,
              transactionId: transaction.getTransId(),
              submitTime: transaction.getSubmitTimeUTC(),
              transactionStatus: transaction.getTransactionStatus(),
              amount: transaction.getSettleAmount(),
              authCode: transaction.getAuthCode(),
              accountNumber: transaction.getPayment().getCreditCard().getCardNumber(),
            });
          } else {
            reject({
              success: false,
              error: 'Transaction not found',
            });
          }
        });
      } catch (error) {
        reject({
          success: false,
          error: error.message,
        });
      }
    });
  }
}

module.exports = AuthorizeNetService;
