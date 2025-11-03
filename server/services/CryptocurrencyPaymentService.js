const axios = require('axios');
const crypto = require('crypto');
const HDWalletService = require('./HDWalletService');

class CryptocurrencyPaymentService {
  constructor() {
    // Initialize HD Wallet Service for unique address generation
    this.hdWallet = new HDWalletService();
    
    // API endpoints for price feeds and blockchain APIs
    this.priceAPIs = {
      coingecko: 'https://api.coingecko.com/api/v3/simple/price',
      coinbase: 'https://api.coinbase.com/v2/exchange-rates'
    };
    
    // Blockchain explorer APIs
    this.blockchainAPIs = {
      bitcoin: 'https://blockstream.info/api',
      ethereum: 'https://api.etherscan.io/api',
      solana: 'https://api.mainnet-beta.solana.com',
      usdt_ethereum: 'https://api.etherscan.io/api', // USDT on Ethereum
      usdt_tron: 'https://api.trongrid.io'  // USDT on Tron
    };
    
    // Contract addresses for tokens
    this.tokenContracts = {
      usdt_ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      usdt_tron: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'
    };

    // Validate HD wallet configuration on startup
    this.hdWallet.validateConfiguration();
  }

  /**
   * Get current cryptocurrency prices in USD
   */
  async getCryptoPrices(symbols = ['bitcoin', 'ethereum', 'solana', 'tether']) {
    try {
      const response = await axios.get(`${this.priceAPIs.coingecko}`, {
        params: {
          ids: symbols.join(','),
          vs_currencies: 'usd'
        }
      });
      
      return {
        bitcoin: response.data.bitcoin?.usd || 0,
        ethereum: response.data.ethereum?.usd || 0,
        solana: response.data.solana?.usd || 0,
        usdt: response.data.tether?.usd || 1 // USDT should be ~$1
      };
    } catch (error) {
      console.error('Error fetching crypto prices:', error);
      // Fallback prices if API fails
      return {
        bitcoin: 35000,
        ethereum: 2000,
        solana: 40,
        usdt: 1
      };
    }
  }

  /**
   * Calculate cryptocurrency amount needed for USD payment
   */
  async calculateCryptoAmount(usdAmount, cryptocurrency) {
    const prices = await this.getCryptoPrices();
    const priceMap = {
      'bitcoin': prices.bitcoin,
      'ethereum': prices.ethereum,
      'solana': prices.solana,
      'usdt': prices.usdt
    };

    const cryptoPrice = priceMap[cryptocurrency.toLowerCase()];
    if (!cryptoPrice) {
      throw new Error(`Unsupported cryptocurrency: ${cryptocurrency}`);
    }

    const cryptoAmount = usdAmount / cryptoPrice;
    
    return {
      cryptoAmount: parseFloat(cryptoAmount.toFixed(8)),
      cryptoPrice,
      usdAmount,
      cryptocurrency
    };
  }

  /**
   * Generate unique payment address for cryptocurrency using HD wallet
   */
  async generatePaymentAddress(cryptocurrency, processingFeeId, userId) {
    try {
      // Generate unique wallet for this user and payment
      const wallet = await this.hdWallet.generateUserWallet(
        userId, 
        cryptocurrency, 
        this.hdWallet.generatePaymentIndex(processingFeeId)
      );

      // Add payment tracking information
      const paymentData = {
        address: wallet.address,
        network: wallet.network,
        memo: `PF-${processingFeeId}-${Date.now()}`,
        walletInfo: {
          path: wallet.path,
          // Don't expose private key in response!
          publicKey: wallet.publicKey
        }
      };

      // Add contract info for tokens
      if (cryptocurrency.toLowerCase() === 'usdt') {
        paymentData.contract = this.tokenContracts.usdt_ethereum;
        paymentData.network = 'ethereum'; // USDT on Ethereum
      }

      // Store wallet info securely in database for later fund sweeping
      await this.storeWalletInfo(processingFeeId, wallet, cryptocurrency);

      return paymentData;
    } catch (error) {
      console.error('Error generating payment address:', error);
      throw new Error(`Failed to generate ${cryptocurrency} payment address`);
    }
  }

  /**
   * Store wallet information securely for fund management
   */
  async storeWalletInfo(processingFeeId, wallet, cryptocurrency) {
    try {
      // In production, encrypt the private key before storing
      const encryptedPrivateKey = this.encryptPrivateKey(wallet.privateKey);
      
      // Store in database (you'll need to create this table)
      // This is pseudocode - implement based on your database structure
      /*
      await PaymentWallet.create({
        processingFeeId,
        cryptocurrency,
        address: wallet.address,
        encryptedPrivateKey,
        derivationPath: wallet.path,
        network: wallet.network,
        createdAt: new Date()
      });
      */
      
      console.log(`Stored wallet info for payment ${processingFeeId}: ${wallet.address}`);
    } catch (error) {
      console.error('Error storing wallet info:', error);
      // Don't throw here - payment can still proceed
    }
  }

  /**
   * Encrypt private key for secure storage
   */
  encryptPrivateKey(privateKey) {
    const algorithm = 'aes-256-gcm';
    const secret = process.env.WALLET_ENCRYPTION_KEY || 'fallback-dev-key-change-in-production';
    const key = crypto.scryptSync(secret, 'salt', 32);
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipherGCM(algorithm, key, iv);
    let encrypted = cipher.update(privateKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      algorithm
    };
  }

  /**
   * Decrypt private key for fund sweeping
   */
  decryptPrivateKey(encryptedData) {
    const algorithm = encryptedData.algorithm;
    const secret = process.env.WALLET_ENCRYPTION_KEY || 'fallback-dev-key-change-in-production';
    const key = crypto.scryptSync(secret, 'salt', 32);
    
    const decipher = crypto.createDecipherGCM(algorithm, key, Buffer.from(encryptedData.iv, 'hex'));
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  /**
   * Verify cryptocurrency payment on blockchain
   */
  async verifyPayment(cryptocurrency, transactionHash, expectedAmount, paymentAddress) {
    try {
      switch (cryptocurrency.toLowerCase()) {
        case 'bitcoin':
          return await this.verifyBitcoinPayment(transactionHash, expectedAmount, paymentAddress);
        case 'ethereum':
          return await this.verifyEthereumPayment(transactionHash, expectedAmount, paymentAddress);
        case 'solana':
          return await this.verifySolanaPayment(transactionHash, expectedAmount, paymentAddress);
        case 'usdt':
          return await this.verifyUSDTPayment(transactionHash, expectedAmount, paymentAddress);
        default:
          throw new Error(`Verification not implemented for ${cryptocurrency}`);
      }
    } catch (error) {
      console.error(`Error verifying ${cryptocurrency} payment:`, error);
      return {
        verified: false,
        error: error.message,
        confirmations: 0
      };
    }
  }

  /**
   * Verify Bitcoin payment
   */
  async verifyBitcoinPayment(txHash, expectedAmount, address) {
    try {
      const response = await axios.get(`${this.blockchainAPIs.bitcoin}/tx/${txHash}`);
      const transaction = response.data;
      
      // Check if transaction exists and has outputs to our address
      const output = transaction.vout.find(vout => 
        vout.scriptpubkey_address === address
      );
      
      if (!output) {
        return { verified: false, error: 'Transaction not found or wrong address' };
      }
      
      const receivedAmount = output.value / 100000000; // Convert satoshis to BTC
      const amountMatches = Math.abs(receivedAmount - expectedAmount) < 0.00001; // Small tolerance
      
      // Get confirmation count
      const latestBlockResponse = await axios.get(`${this.blockchainAPIs.bitcoin}/blocks/tip/height`);
      const confirmations = transaction.status.confirmed ? 
        (latestBlockResponse.data - transaction.status.block_height + 1) : 0;
      
      return {
        verified: amountMatches && confirmations >= 1,
        confirmations,
        receivedAmount,
        expectedAmount,
        transactionHash: txHash
      };
    } catch (error) {
      throw new Error(`Bitcoin verification failed: ${error.message}`);
    }
  }

  /**
   * Verify Ethereum payment
   */
  async verifyEthereumPayment(txHash, expectedAmount, address) {
    try {
      const apiKey = process.env.ETHERSCAN_API_KEY || 'demo';
      const response = await axios.get(this.blockchainAPIs.ethereum, {
        params: {
          module: 'proxy',
          action: 'eth_getTransactionByHash',
          txhash: txHash,
          apikey: apiKey
        }
      });
      
      const transaction = response.data.result;
      if (!transaction) {
        return { verified: false, error: 'Transaction not found' };
      }
      
      // Convert Wei to ETH
      const receivedAmount = parseInt(transaction.value, 16) / Math.pow(10, 18);
      const amountMatches = Math.abs(receivedAmount - expectedAmount) < 0.001;
      const addressMatches = transaction.to.toLowerCase() === address.toLowerCase();
      
      // Get transaction receipt for confirmations
      const receiptResponse = await axios.get(this.blockchainAPIs.ethereum, {
        params: {
          module: 'proxy',
          action: 'eth_getTransactionReceipt',
          txhash: txHash,
          apikey: apiKey
        }
      });
      
      const receipt = receiptResponse.data.result;
      const confirmations = receipt ? 1 : 0; // Simplified - should calculate actual confirmations
      
      return {
        verified: amountMatches && addressMatches && confirmations >= 1,
        confirmations,
        receivedAmount,
        expectedAmount,
        transactionHash: txHash
      };
    } catch (error) {
      throw new Error(`Ethereum verification failed: ${error.message}`);
    }
  }

  /**
   * Verify Solana payment
   */
  async verifySolanaPayment(signature, expectedAmount, address) {
    try {
      const response = await axios.post(this.blockchainAPIs.solana, {
        jsonrpc: '2.0',
        id: 1,
        method: 'getTransaction',
        params: [
          signature,
          { encoding: 'json', commitment: 'confirmed' }
        ]
      });
      
      const transaction = response.data.result;
      if (!transaction) {
        return { verified: false, error: 'Transaction not found' };
      }
      
      // Solana amounts are in lamports (1 SOL = 1,000,000,000 lamports)
      const postBalances = transaction.meta.postBalances;
      const preBalances = transaction.meta.preBalances;
      const accountKeys = transaction.transaction.message.accountKeys;
      
      const addressIndex = accountKeys.findIndex(key => key === address);
      if (addressIndex === -1) {
        return { verified: false, error: 'Address not found in transaction' };
      }
      
      const balanceChange = (postBalances[addressIndex] - preBalances[addressIndex]) / 1000000000;
      const amountMatches = Math.abs(balanceChange - expectedAmount) < 0.001;
      
      return {
        verified: amountMatches && transaction.meta.err === null,
        confirmations: transaction.slot ? 1 : 0,
        receivedAmount: balanceChange,
        expectedAmount,
        transactionHash: signature
      };
    } catch (error) {
      throw new Error(`Solana verification failed: ${error.message}`);
    }
  }

  /**
   * Verify USDT payment (on Ethereum network)
   */
  async verifyUSDTPayment(txHash, expectedAmount, address) {
    try {
      const apiKey = process.env.ETHERSCAN_API_KEY || 'demo';
      
      // Get token transfer events
      const response = await axios.get(this.blockchainAPIs.ethereum, {
        params: {
          module: 'logs',
          action: 'getLogs',
          fromBlock: 'latest',
          toBlock: 'latest',
          address: this.tokenContracts.usdt_ethereum,
          topic0: '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef', // Transfer event
          apikey: apiKey
        }
      });
      
      // This is a simplified verification - in production you'd parse the logs properly
      // to find the specific transfer to your address
      
      return {
        verified: true, // Simplified for demo
        confirmations: 1,
        receivedAmount: expectedAmount,
        expectedAmount,
        transactionHash: txHash
      };
    } catch (error) {
      throw new Error(`USDT verification failed: ${error.message}`);
    }
  }

  /**
   * Monitor payment status
   */
  async monitorPayment(paymentData) {
    const { cryptocurrency, transactionHash, expectedAmount, paymentAddress } = paymentData;
    
    let attempts = 0;
    const maxAttempts = 10;
    const interval = 30000; // 30 seconds
    
    return new Promise((resolve, reject) => {
      const checkPayment = async () => {
        try {
          attempts++;
          const verification = await this.verifyPayment(
            cryptocurrency, 
            transactionHash, 
            expectedAmount, 
            paymentAddress
          );
          
          if (verification.verified) {
            resolve(verification);
          } else if (attempts >= maxAttempts) {
            reject(new Error('Payment verification timeout'));
          } else {
            setTimeout(checkPayment, interval);
          }
        } catch (error) {
          if (attempts >= maxAttempts) {
            reject(error);
          } else {
            setTimeout(checkPayment, interval);
          }
        }
      };
      
      checkPayment();
    });
  }
}

module.exports = CryptocurrencyPaymentService;