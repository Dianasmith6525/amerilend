const crypto = require('crypto');
const bitcoin = require('bitcoinjs-lib');
const { BIP32Factory } = require('bip32');
const ecc = require('tiny-secp256k1');
const bip39 = require('bip39');
const ethers = require('ethers');

// Initialize BIP32 with secp256k1
const bip32 = BIP32Factory(ecc);

class HDWalletService {
  constructor() {
    // Store these securely in environment variables
    this.masterSeed = process.env.HD_WALLET_SEED || this.generateMasterSeed();
    this.networks = {
      bitcoin: bitcoin.networks.bitcoin,
      ethereum: 'ethereum', // ETH network identifier
      solana: 'solana' // SOL network identifier
    };
  }

  /**
   * Generate a master seed (do this once and store securely)
   */
  generateMasterSeed() {
    const mnemonic = bip39.generateMnemonic(256); // 24 words
    console.log('🔐 CRITICAL: Store this mnemonic securely:', mnemonic);
    console.log('🔐 Add HD_WALLET_SEED to your environment variables');
    return bip39.mnemonicToSeedSync(mnemonic);
  }

  /**
   * Generate unique wallet address for a user/payment
   * @param {string} userId - User identifier
   * @param {string} cryptocurrency - 'bitcoin', 'ethereum', 'usdt', 'solana'
   * @param {number} index - Payment index for this user (optional)
   */
  async generateUserWallet(userId, cryptocurrency, index = 0) {
    try {
      const userHash = crypto.createHash('sha256').update(userId).digest('hex');
      const derivationIndex = parseInt(userHash.substring(0, 8), 16) % 2147483647; // Max BIP32 index
      const paymentIndex = index || 0;

      switch (cryptocurrency.toLowerCase()) {
        case 'bitcoin':
          return this.generateBitcoinWallet(derivationIndex, paymentIndex);
        
        case 'ethereum':
        case 'usdt': // USDT on Ethereum
          return this.generateEthereumWallet(derivationIndex, paymentIndex);
        
        case 'solana':
          return this.generateSolanaWallet(derivationIndex, paymentIndex);
        
        default:
          throw new Error(`Unsupported cryptocurrency: ${cryptocurrency}`);
      }
    } catch (error) {
      console.error('Error generating user wallet:', error);
      throw error;
    }
  }

  /**
   * Generate Bitcoin wallet address
   */
  generateBitcoinWallet(userIndex, paymentIndex) {
    const root = bip32.fromSeed(this.masterSeed);
    // BIP44 path: m/44'/0'/userIndex'/0/paymentIndex
    const path = `m/44'/0'/${userIndex}'/0/${paymentIndex}`;
    const child = root.derivePath(path);
    
    const { address } = bitcoin.payments.p2wpkh({ 
      pubkey: child.publicKey, 
      network: this.networks.bitcoin 
    });

    return {
      address,
      privateKey: child.privateKey.toString('hex'),
      publicKey: child.publicKey.toString('hex'),
      path,
      network: 'bitcoin'
    };
  }

  /**
   * Generate Ethereum wallet address (also works for USDT)
   */
  generateEthereumWallet(userIndex, paymentIndex) {
    const root = bip32.fromSeed(this.masterSeed);
    // BIP44 path: m/44'/60'/userIndex'/0/paymentIndex (60 = ETH coin type)
    const path = `m/44'/60'/${userIndex}'/0/${paymentIndex}`;
    const child = root.derivePath(path);
    
    const wallet = new ethers.Wallet(child.privateKey);

    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      publicKey: wallet.publicKey,
      path,
      network: 'ethereum'
    };
  }

  /**
   * Generate Solana wallet address
   */
  generateSolanaWallet(userIndex, paymentIndex) {
    const { Keypair } = require('@solana/web3.js');
    const root = bip32.fromSeed(this.masterSeed);
    // BIP44 path: m/44'/501'/userIndex'/0/paymentIndex (501 = SOL coin type)
    const path = `m/44'/501'/${userIndex}'/0/${paymentIndex}`;
    const child = root.derivePath(path);
    
    // Create Solana keypair from derived private key
    const keypair = Keypair.fromSeed(child.privateKey.slice(0, 32));

    return {
      address: keypair.publicKey.toString(),
      privateKey: keypair.secretKey.toString('hex'),
      publicKey: keypair.publicKey.toString(),
      path,
      network: 'solana'
    };
  }

  /**
   * Get wallet for existing payment (recreate from user/payment data)
   */
  async getExistingWallet(userId, cryptocurrency, paymentId) {
    // You can use paymentId as index or store the index in database
    const paymentIndex = this.generatePaymentIndex(paymentId);
    return this.generateUserWallet(userId, cryptocurrency, paymentIndex);
  }

  /**
   * Generate consistent payment index from payment ID
   */
  generatePaymentIndex(paymentId) {
    const hash = crypto.createHash('sha256').update(paymentId).digest('hex');
    return parseInt(hash.substring(0, 8), 16) % 1000; // Limit to 1000 addresses per user
  }

  /**
   * Sweep funds from user wallet to main treasury
   * Call this after payment confirmation
   */
  async sweepWalletFunds(wallet, treasuryAddress, cryptocurrency) {
    try {
      switch (cryptocurrency.toLowerCase()) {
        case 'bitcoin':
          return await this.sweepBitcoinWallet(wallet, treasuryAddress);
        
        case 'ethereum':
        case 'usdt':
          return await this.sweepEthereumWallet(wallet, treasuryAddress, cryptocurrency);
        
        case 'solana':
          return await this.sweepSolanaWallet(wallet, treasuryAddress);
        
        default:
          throw new Error(`Sweep not implemented for: ${cryptocurrency}`);
      }
    } catch (error) {
      console.error('Error sweeping wallet funds:', error);
      throw error;
    }
  }

  /**
   * Bitcoin fund sweeping
   */
  async sweepBitcoinWallet(wallet, treasuryAddress) {
    // Implementation for Bitcoin fund sweeping
    // This would use bitcoinjs-lib to create and broadcast transaction
    console.log(`Sweeping Bitcoin from ${wallet.address} to ${treasuryAddress}`);
    // TODO: Implement actual Bitcoin transaction
    return { txHash: 'btc_sweep_tx_hash', success: true };
  }

  /**
   * Ethereum fund sweeping
   */
  async sweepEthereumWallet(wallet, treasuryAddress, cryptocurrency) {
    // Implementation for Ethereum/USDT fund sweeping
    console.log(`Sweeping ${cryptocurrency} from ${wallet.address} to ${treasuryAddress}`);
    // TODO: Implement actual Ethereum transaction
    return { txHash: 'eth_sweep_tx_hash', success: true };
  }

  /**
   * Solana fund sweeping
   */
  async sweepSolanaWallet(wallet, treasuryAddress) {
    // Implementation for Solana fund sweeping
    console.log(`Sweeping SOL from ${wallet.address} to ${treasuryAddress}`);
    // TODO: Implement actual Solana transaction
    return { txHash: 'sol_sweep_tx_hash', success: true };
  }

  /**
   * Get treasury/main wallet addresses
   */
  getTreasuryAddresses() {
    return {
      bitcoin: process.env.BITCOIN_TREASURY_ADDRESS || 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      ethereum: process.env.ETHEREUM_TREASURY_ADDRESS || '0x742d35Cc6634C0532925a3b8D5C9E3c30F5c6DD3',
      usdt: process.env.USDT_TREASURY_ADDRESS || '0x742d35Cc6634C0532925a3b8D5C9E3c30F5c6DD3',
      solana: process.env.SOLANA_TREASURY_ADDRESS || '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'
    };
  }

  /**
   * Validate wallet configuration
   */
  validateConfiguration() {
    const requiredEnvVars = [
      'HD_WALLET_SEED',
      'BITCOIN_TREASURY_ADDRESS',
      'ETHEREUM_TREASURY_ADDRESS',
      'SOLANA_TREASURY_ADDRESS'
    ];

    const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
    
    if (missing.length > 0) {
      console.warn('⚠️  Missing environment variables:', missing);
      console.warn('⚠️  Using default/generated values for development');
    }

    return missing.length === 0;
  }
}

module.exports = HDWalletService;