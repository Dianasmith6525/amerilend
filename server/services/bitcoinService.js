const bitcoin = require('bitcoinjs-lib');
const axios = require('axios');

class BitcoinPaymentService {
  constructor() {
    this.network = process.env.BITCOIN_NETWORK === 'mainnet' 
      ? bitcoin.networks.bitcoin 
      : bitcoin.networks.testnet;
    this.walletAddress = process.env.BITCOIN_WALLET_ADDRESS;
    
    // BlockCypher API for transaction monitoring (free tier)
    this.blockCypherToken = process.env.BITCOIN_API_KEY;
    this.apiUrl = this.network === bitcoin.networks.bitcoin
      ? 'https://api.blockcypher.com/v1/btc/main'
      : 'https://api.blockcypher.com/v1/btc/test3';
  }

  /**
   * Generate a new payment address for a specific transaction
   * @param {string} orderId - Unique order/payment identifier
   * @returns {Object} - Payment address and QR code data
   */
  generatePaymentAddress(orderId, amountBTC) {
    // In production, you would generate a unique address per transaction
    // For now, we'll use the configured wallet address
    const paymentAddress = this.walletAddress;
    
    // Generate Bitcoin URI for QR code
    const bitcoinUri = `bitcoin:${paymentAddress}?amount=${amountBTC}&label=AmeriLend-${orderId}`;
    
    return {
      address: paymentAddress,
      amount: amountBTC,
      bitcoinUri,
      orderId,
      network: this.network === bitcoin.networks.bitcoin ? 'mainnet' : 'testnet',
      qrCodeData: bitcoinUri,
    };
  }

  /**
   * Get current Bitcoin price in USD
   * @returns {Promise<number>} - BTC price in USD
   */
  async getBitcoinPrice() {
    try {
      // Using CoinGecko API (free, no API key required)
      const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
      return response.data.bitcoin.usd;
    } catch (error) {
      console.error('Error fetching Bitcoin price:', error.message);
      throw new Error('Unable to fetch Bitcoin price');
    }
  }

  /**
   * Convert USD amount to Bitcoin
   * @param {number} usdAmount - Amount in USD
   * @returns {Promise<Object>} - BTC amount and exchange rate
   */
  async convertUsdToBtc(usdAmount) {
    try {
      const btcPrice = await this.getBitcoinPrice();
      const btcAmount = (usdAmount / btcPrice).toFixed(8); // Bitcoin has 8 decimal places
      
      return {
        usdAmount,
        btcAmount: parseFloat(btcAmount),
        exchangeRate: btcPrice,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error('Error converting USD to BTC: ' + error.message);
    }
  }

  /**
   * Check if a transaction has been received
   * @param {string} address - Bitcoin address to check
   * @param {number} expectedAmount - Expected amount in BTC
   * @returns {Promise<Object>} - Transaction status
   */
  async checkTransaction(address, expectedAmount) {
    try {
      const url = `${this.apiUrl}/addrs/${address}/balance`;
      const response = await axios.get(url, {
        params: this.blockCypherToken ? { token: this.blockCypherToken } : {},
      });

      const { balance, unconfirmed_balance, n_tx, final_n_tx } = response.data;
      
      // Convert satoshis to BTC (1 BTC = 100,000,000 satoshis)
      const balanceBTC = balance / 100000000;
      const unconfirmedBTC = unconfirmed_balance / 100000000;

      return {
        address,
        balance: balanceBTC,
        unconfirmedBalance: unconfirmedBTC,
        totalBalance: balanceBTC + unconfirmedBTC,
        transactionCount: n_tx,
        finalTransactionCount: final_n_tx,
        expectedAmount,
        isPaid: balanceBTC >= expectedAmount,
        hasUnconfirmedPayment: unconfirmedBTC >= expectedAmount,
      };
    } catch (error) {
      console.error('Error checking Bitcoin transaction:', error.message);
      throw new Error('Unable to verify Bitcoin payment');
    }
  }

  /**
   * Get transaction details
   * @param {string} txHash - Transaction hash
   * @returns {Promise<Object>} - Transaction details
   */
  async getTransactionDetails(txHash) {
    try {
      const url = `${this.apiUrl}/txs/${txHash}`;
      const response = await axios.get(url, {
        params: this.blockCypherToken ? { token: this.blockCypherToken } : {},
      });

      const tx = response.data;
      
      return {
        hash: tx.hash,
        confirmed: tx.confirmed || null,
        confirmations: tx.confirmations || 0,
        total: tx.total / 100000000, // Convert to BTC
        fees: tx.fees / 100000000,
        received: tx.received,
        blockHeight: tx.block_height || null,
        inputs: tx.inputs.length,
        outputs: tx.outputs.length,
      };
    } catch (error) {
      console.error('Error getting transaction details:', error.message);
      throw new Error('Unable to fetch transaction details');
    }
  }

  /**
   * Monitor address for incoming payments
   * @param {string} address - Bitcoin address to monitor
   * @param {number} expectedAmount - Expected amount in BTC
   * @param {number} timeoutMinutes - How long to monitor (default 30 minutes)
   * @returns {Promise<Object>} - Payment status
   */
  async monitorPayment(address, expectedAmount, timeoutMinutes = 30) {
    const checkInterval = 30000; // Check every 30 seconds
    const maxChecks = (timeoutMinutes * 60 * 1000) / checkInterval;
    let checks = 0;

    return new Promise((resolve, reject) => {
      const intervalId = setInterval(async () => {
        checks++;
        
        try {
          const status = await this.checkTransaction(address, expectedAmount);
          
          if (status.isPaid) {
            clearInterval(intervalId);
            resolve({
              success: true,
              status: 'paid',
              confirmed: true,
              ...status,
            });
          } else if (status.hasUnconfirmedPayment) {
            clearInterval(intervalId);
            resolve({
              success: true,
              status: 'pending_confirmation',
              confirmed: false,
              message: 'Payment received but awaiting confirmation',
              ...status,
            });
          } else if (checks >= maxChecks) {
            clearInterval(intervalId);
            resolve({
              success: false,
              status: 'timeout',
              message: 'Payment monitoring timed out',
              ...status,
            });
          }
        } catch (error) {
          clearInterval(intervalId);
          reject(error);
        }
      }, checkInterval);
    });
  }

  /**
   * Create a payment invoice
   * @param {Object} invoiceData - Invoice information
   * @returns {Promise<Object>} - Invoice details with payment address
   */
  async createInvoice(invoiceData) {
    const { orderId, usdAmount, description, expiresInMinutes = 30 } = invoiceData;
    
    try {
      const conversion = await this.convertUsdToBtc(usdAmount);
      const paymentInfo = this.generatePaymentAddress(orderId, conversion.btcAmount);
      
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes);
      
      return {
        invoiceId: orderId,
        description,
        usdAmount: conversion.usdAmount,
        btcAmount: conversion.btcAmount,
        exchangeRate: conversion.exchangeRate,
        paymentAddress: paymentInfo.address,
        bitcoinUri: paymentInfo.bitcoinUri,
        qrCodeData: paymentInfo.qrCodeData,
        network: paymentInfo.network,
        createdAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
        status: 'pending',
      };
    } catch (error) {
      throw new Error('Error creating Bitcoin invoice: ' + error.message);
    }
  }

  /**
   * Validate Bitcoin address
   * @param {string} address - Bitcoin address to validate
   * @returns {boolean} - Whether address is valid
   */
  validateAddress(address) {
    try {
      bitcoin.address.toOutputScript(address, this.network);
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = BitcoinPaymentService;
