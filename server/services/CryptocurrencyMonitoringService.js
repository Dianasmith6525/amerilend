const { ProcessingFee } = require('../models');
const CryptocurrencyPaymentService = require('./CryptocurrencyPaymentService');

class CryptocurrencyMonitoringService {
  constructor() {
    this.cryptoService = new CryptocurrencyPaymentService();
    this.monitoringInterval = null;
    this.checkInterval = 30000; // 30 seconds
  }

  /**
   * Start monitoring pending cryptocurrency payments
   */
  start() {
    console.log('🔍 Starting cryptocurrency payment monitoring...');
    
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.checkPendingPayments();
      } catch (error) {
        console.error('Error in crypto monitoring:', error);
      }
    }, this.checkInterval);
  }

  /**
   * Stop monitoring
   */
  stop() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      console.log('🛑 Cryptocurrency payment monitoring stopped');
    }
  }

  /**
   * Check all pending cryptocurrency payments
   */
  async checkPendingPayments() {
    try {
      // Find all processing fees with crypto payment methods and pending status
      const pendingCryptoFees = await ProcessingFee.findAll({
        where: {
          status: 'pending',
          paymentMethod: ['bitcoin', 'ethereum', 'usdt', 'solana'],
          cryptoTransactionHash: { [require('sequelize').Op.ne]: null }
        }
      });

      console.log(`🔍 Checking ${pendingCryptoFees.length} pending crypto payments...`);

      for (const fee of pendingCryptoFees) {
        try {
          await this.verifyAndUpdatePayment(fee);
        } catch (error) {
          console.error(`Error checking payment for fee ${fee.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error fetching pending crypto payments:', error);
    }
  }

  /**
   * Verify and update a specific payment
   */
  async verifyAndUpdatePayment(processingFee) {
    try {
      // Skip if no transaction hash
      if (!processingFee.cryptoTransactionHash) {
        return;
      }

      // Verify payment on blockchain
      const verification = await this.cryptoService.verifyPayment(
        processingFee.paymentMethod,
        processingFee.cryptoTransactionHash,
        processingFee.cryptoAmount,
        processingFee.cryptoWalletAddress
      );

      // Update confirmations
      await processingFee.update({
        cryptoConfirmations: verification.confirmations
      });

      // Check if payment is now verified
      if (verification.verified && processingFee.status === 'pending') {
        await processingFee.update({
          status: 'paid',
          paidAt: new Date(),
          paymentTransactionId: processingFee.cryptoTransactionHash,
          metadata: {
            ...processingFee.metadata,
            automaticallyVerified: true,
            verifiedAt: new Date(),
            finalConfirmations: verification.confirmations
          }
        });

        console.log(`✅ Payment verified for processing fee ${processingFee.id} - ${processingFee.paymentMethod} transaction ${processingFee.cryptoTransactionHash}`);
        
        // Send notification (integrate with your notification system)
        await this.sendPaymentConfirmationNotification(processingFee);
      } else if (verification.confirmations > 0) {
        console.log(`⏳ Payment ${processingFee.id} has ${verification.confirmations} confirmations, waiting for more...`);
      }
    } catch (error) {
      console.error(`Error verifying payment for fee ${processingFee.id}:`, error);
    }
  }

  /**
   * Send payment confirmation notification
   */
  async sendPaymentConfirmationNotification(processingFee) {
    try {
      // You can integrate this with your SMS/email notification system
      console.log(`📧 Sending payment confirmation for fee ${processingFee.id}`);
      
      // Example: Send SMS via Twilio
      if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        
        // Get user phone number from database
        const { User } = require('../models');
        const user = await User.findByPk(processingFee.userId);
        
        if (user && user.phone) {
          await twilio.messages.create({
            body: `✅ Your AmeriLend processing fee payment of $${processingFee.feeAmount} has been confirmed via ${processingFee.paymentMethod.toUpperCase()}. Your loan application will now proceed to funding.`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: user.phone
          });
        }
      }
    } catch (error) {
      console.error('Error sending payment confirmation notification:', error);
    }
  }

  /**
   * Check for expired payments and update status
   */
  async checkExpiredPayments() {
    try {
      const expiredFees = await ProcessingFee.findAll({
        where: {
          status: 'pending',
          dueDate: { [require('sequelize').Op.lt]: new Date() }
        }
      });

      for (const fee of expiredFees) {
        await fee.update({
          status: 'expired',
          metadata: {
            ...fee.metadata,
            expiredAt: new Date(),
            expiredReason: 'Payment deadline exceeded'
          }
        });

        console.log(`⏰ Processing fee ${fee.id} expired`);
      }
    } catch (error) {
      console.error('Error checking expired payments:', error);
    }
  }

  /**
   * Update cryptocurrency rates for pending payments
   */
  async updateCryptoRates() {
    try {
      const cryptoPrices = await this.cryptoService.getCryptoPrices();
      
      const pendingCryptoFees = await ProcessingFee.findAll({
        where: {
          status: 'pending',
          paymentMethod: ['bitcoin', 'ethereum', 'usdt', 'solana'],
          cryptoTransactionHash: null // Only update rates for payments not yet made
        }
      });

      for (const fee of pendingCryptoFees) {
        const cryptoType = fee.paymentMethod;
        const newRate = cryptoPrices[cryptoType];
        
        if (newRate && newRate !== fee.cryptoRate) {
          // Recalculate crypto amount with new rate
          const newCryptoAmount = fee.feeAmount / newRate;
          
          await fee.update({
            cryptoRate: newRate,
            cryptoAmount: parseFloat(newCryptoAmount.toFixed(8))
          });

          console.log(`💱 Updated ${cryptoType} rate for fee ${fee.id}: $${newRate}`);
        }
      }
    } catch (error) {
      console.error('Error updating crypto rates:', error);
    }
  }

  /**
   * Get monitoring statistics
   */
  async getMonitoringStats() {
    try {
      const stats = await ProcessingFee.findAll({
        attributes: [
          'paymentMethod',
          'status',
          [require('sequelize').fn('COUNT', '*'), 'count'],
          [require('sequelize').fn('SUM', require('sequelize').col('fee_amount')), 'totalAmount']
        ],
        where: {
          paymentMethod: ['bitcoin', 'ethereum', 'usdt', 'solana']
        },
        group: ['paymentMethod', 'status'],
        raw: true
      });

      return stats;
    } catch (error) {
      console.error('Error getting monitoring stats:', error);
      return [];
    }
  }
}

module.exports = CryptocurrencyMonitoringService;