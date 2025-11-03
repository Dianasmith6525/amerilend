const cron = require('node-cron');
const AuthorizeNetService = require('./authorizeNetService');
const emailService = require('./emailService');

class PaymentScheduler {
  constructor() {
    this.authorizeNet = new AuthorizeNetService();
    this.emailService = emailService;
    this.scheduledPayments = new Map();
    this.autoPayEnrollments = new Map();
    
    // Start daily job to process scheduled payments
    this.startDailyProcessor();
  }

  /**
   * Start daily cron job to process scheduled payments
   * Runs every day at 2:00 AM
   */
  startDailyProcessor() {
    // Run at 2:00 AM every day
    cron.schedule('0 2 * * *', async () => {
      console.log('🔄 Running daily payment processor...');
      await this.processDuePayments();
    });

    console.log('✅ Payment scheduler started - Daily processing at 2:00 AM');
  }

  /**
   * Process all payments due today
   */
  async processDuePayments() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const processed = [];
    const failed = [];

    // Process auto-pay enrollments
    for (const [loanId, enrollment] of this.autoPayEnrollments.entries()) {
      if (!enrollment.active) continue;

      const paymentDue = new Date(enrollment.nextPaymentDate);
      paymentDue.setHours(0, 0, 0, 0);

      if (paymentDue <= today) {
        try {
          const result = await this.processAutoPayment(loanId, enrollment);
          processed.push({ loanId, result });

          // Update next payment date
          enrollment.nextPaymentDate = this.calculateNextPaymentDate(
            enrollment.frequency,
            paymentDue
          );
        } catch (error) {
          failed.push({ loanId, error: error.message });
          
          // Retry logic
          if (enrollment.retryCount < 3) {
            enrollment.retryCount++;
            enrollment.retryDate = new Date(today.getTime() + 24 * 60 * 60 * 1000); // Retry tomorrow
          } else {
            enrollment.active = false; // Disable after 3 failures
            // TODO: Send notification to user
          }
        }
      }
    }

    console.log(`✅ Processed ${processed.length} payments`);
    if (failed.length > 0) {
      console.log(`❌ Failed ${failed.length} payments`);
    }

    return { processed, failed };
  }

  /**
   * Process a single auto-payment
   */
  async processAutoPayment(loanId, enrollment) {
    const { paymentAmount, paymentMethod, userId } = enrollment;

    if (paymentMethod.type === 'credit_card') {
      return await this.authorizeNet.processPayment({
        amount: paymentAmount,
        cardNumber: paymentMethod.cardNumber,
        expirationDate: paymentMethod.expirationDate,
        cardCode: paymentMethod.cardCode,
        firstName: paymentMethod.firstName,
        lastName: paymentMethod.lastName,
        email: paymentMethod.email,
        invoiceNumber: `AUTOPAY-${loanId}-${Date.now()}`,
        description: `Auto-Pay Monthly Payment - Loan #${loanId}`,
      });
    }

    throw new Error('Payment method not supported for auto-pay');
  }

  /**
   * Enroll a loan in auto-pay
   */
  enrollAutoPayment(enrollment) {
    const {
      loanId,
      userId,
      paymentAmount,
      frequency, // 'monthly', 'biweekly', 'weekly'
      startDate,
      paymentMethod,
    } = enrollment;

    this.autoPayEnrollments.set(loanId, {
      userId,
      paymentAmount,
      frequency,
      nextPaymentDate: startDate || new Date(),
      paymentMethod,
      active: true,
      retryCount: 0,
      enrolledAt: new Date(),
    });

    return {
      success: true,
      message: 'Auto-pay enrollment successful',
      nextPaymentDate: startDate || new Date(),
    };
  }

  /**
   * Cancel auto-pay enrollment
   */
  cancelAutoPayment(loanId) {
    const enrollment = this.autoPayEnrollments.get(loanId);
    
    if (!enrollment) {
      throw new Error('Auto-pay enrollment not found');
    }

    enrollment.active = false;
    
    return {
      success: true,
      message: 'Auto-pay cancelled successfully',
    };
  }

  /**
   * Update auto-pay enrollment
   */
  updateAutoPayment(loanId, updates) {
    const enrollment = this.autoPayEnrollments.get(loanId);
    
    if (!enrollment) {
      throw new Error('Auto-pay enrollment not found');
    }

    if (updates.paymentAmount) enrollment.paymentAmount = updates.paymentAmount;
    if (updates.frequency) enrollment.frequency = updates.frequency;
    if (updates.paymentMethod) enrollment.paymentMethod = updates.paymentMethod;
    if (updates.active !== undefined) enrollment.active = updates.active;

    return {
      success: true,
      message: 'Auto-pay updated successfully',
      enrollment,
    };
  }

  /**
   * Get auto-pay status for a loan
   */
  getAutoPayStatus(loanId) {
    const enrollment = this.autoPayEnrollments.get(loanId);
    
    if (!enrollment) {
      return {
        enrolled: false,
        message: 'Not enrolled in auto-pay',
      };
    }

    return {
      enrolled: true,
      active: enrollment.active,
      nextPaymentDate: enrollment.nextPaymentDate,
      paymentAmount: enrollment.paymentAmount,
      frequency: enrollment.frequency,
      retryCount: enrollment.retryCount,
    };
  }

  /**
   * Calculate next payment date based on frequency
   */
  calculateNextPaymentDate(frequency, currentDate) {
    const nextDate = new Date(currentDate);

    switch (frequency) {
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case 'biweekly':
        nextDate.setDate(nextDate.getDate() + 14);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      default:
        nextDate.setMonth(nextDate.getMonth() + 1); // Default to monthly
    }

    return nextDate;
  }

  /**
   * Schedule a one-time payment
   */
  scheduleOneTimePayment(paymentData) {
    const {
      paymentId,
      loanId,
      amount,
      scheduledDate,
      paymentMethod,
      userId,
    } = paymentData;

    this.scheduledPayments.set(paymentId, {
      loanId,
      userId,
      amount,
      scheduledDate: new Date(scheduledDate),
      paymentMethod,
      status: 'scheduled',
      createdAt: new Date(),
    });

    return {
      success: true,
      paymentId,
      message: 'Payment scheduled successfully',
      scheduledDate,
    };
  }

  /**
   * Cancel a scheduled payment
   */
  cancelScheduledPayment(paymentId) {
    const payment = this.scheduledPayments.get(paymentId);
    
    if (!payment) {
      throw new Error('Scheduled payment not found');
    }

    if (payment.status === 'processed') {
      throw new Error('Cannot cancel processed payment');
    }

    this.scheduledPayments.delete(paymentId);
    
    return {
      success: true,
      message: 'Scheduled payment cancelled',
    };
  }

  /**
   * Get all scheduled payments for a loan
   */
  getScheduledPayments(loanId) {
    const payments = [];
    
    for (const [paymentId, payment] of this.scheduledPayments.entries()) {
      if (payment.loanId === loanId) {
        payments.push({
          paymentId,
          ...payment,
        });
      }
    }

    return payments;
  }

  /**
   * Create a payment plan
   */
  createPaymentPlan(planData) {
    const {
      loanId,
      totalAmount,
      numberOfPayments,
      frequency,
      startDate,
      paymentMethod,
      userId,
    } = planData;

    const paymentAmount = (totalAmount / numberOfPayments).toFixed(2);
    const plan = {
      loanId,
      userId,
      totalAmount,
      numberOfPayments,
      frequency,
      paymentAmount: parseFloat(paymentAmount),
      startDate: new Date(startDate),
      paymentMethod,
      payments: [],
      status: 'active',
      createdAt: new Date(),
    };

    // Generate payment schedule
    let currentDate = new Date(startDate);
    for (let i = 0; i < numberOfPayments; i++) {
      const paymentId = `PLAN-${loanId}-${i + 1}`;
      
      plan.payments.push({
        paymentId,
        paymentNumber: i + 1,
        amount: parseFloat(paymentAmount),
        scheduledDate: new Date(currentDate),
        status: 'scheduled',
      });

      // Schedule the payment
      this.scheduleOneTimePayment({
        paymentId,
        loanId,
        amount: parseFloat(paymentAmount),
        scheduledDate: currentDate,
        paymentMethod,
        userId,
      });

      currentDate = this.calculateNextPaymentDate(frequency, currentDate);
    }

    return {
      success: true,
      plan,
      message: `Payment plan created with ${numberOfPayments} payments of $${paymentAmount}`,
    };
  }

  /**
   * Send payment reminders (integrated with email service)
   */
  async sendPaymentReminders() {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    threeDaysFromNow.setHours(0, 0, 0, 0);

    const reminders = [];

    // Check scheduled payments
    for (const [paymentId, payment] of this.scheduledPayments.entries()) {
      const scheduledDate = new Date(payment.scheduledDate);
      scheduledDate.setHours(0, 0, 0, 0);

      if (scheduledDate.getTime() === threeDaysFromNow.getTime()) {
        reminders.push({
          type: 'scheduled_payment',
          paymentId,
          loanId: payment.loanId,
          userId: payment.userId,
          amount: payment.amount,
          dueDate: payment.scheduledDate,
        });
        
        // Send email reminder (user details would come from database in production)
        try {
          await this.emailService.sendPaymentReminderEmail(
            payment.userEmail || 'user@example.com', // Would get from database
            payment.userName || 'Valued Customer',
            {
              amount: payment.amount,
              dueDate: payment.scheduledDate,
              loanId: payment.loanId
            }
          );
          console.log(`📧 Reminder sent for payment ${paymentId}`);
        } catch (error) {
          console.error(`❌ Failed to send reminder for payment ${paymentId}:`, error.message);
        }
      }
    }

    // Check auto-pay enrollments
    for (const [loanId, enrollment] of this.autoPayEnrollments.entries()) {
      const nextPaymentDate = new Date(enrollment.nextPaymentDate);
      nextPaymentDate.setHours(0, 0, 0, 0);

      if (nextPaymentDate.getTime() === threeDaysFromNow.getTime()) {
        reminders.push({
          type: 'auto_payment',
          loanId,
          userId: enrollment.userId,
          amount: enrollment.paymentAmount,
          dueDate: enrollment.nextPaymentDate,
        });
        
        // Send email reminder for auto-pay
        try {
          await this.emailService.sendPaymentReminderEmail(
            enrollment.userEmail || 'user@example.com',
            enrollment.userName || 'Valued Customer',
            {
              amount: enrollment.paymentAmount,
              dueDate: enrollment.nextPaymentDate,
              loanId
            }
          );
          console.log(`📧 Auto-pay reminder sent for loan ${loanId}`);
        } catch (error) {
          console.error(`❌ Failed to send auto-pay reminder for loan ${loanId}:`, error.message);
        }
      }
    }

    console.log(`📧 ${reminders.length} payment reminders processed`);

    
    return reminders;
  }

  /**
   * Get payment statistics
   */
  getPaymentStats() {
    let totalAutoPayEnrollments = 0;
    let activeAutoPayEnrollments = 0;
    let totalScheduledPayments = 0;
    let upcomingPayments = 0;

    for (const enrollment of this.autoPayEnrollments.values()) {
      totalAutoPayEnrollments++;
      if (enrollment.active) activeAutoPayEnrollments++;
    }

    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    for (const payment of this.scheduledPayments.values()) {
      totalScheduledPayments++;
      if (payment.status === 'scheduled' && new Date(payment.scheduledDate) <= nextWeek) {
        upcomingPayments++;
      }
    }

    return {
      totalAutoPayEnrollments,
      activeAutoPayEnrollments,
      totalScheduledPayments,
      upcomingPayments,
    };
  }
}

// Singleton instance
let schedulerInstance = null;

function getSchedulerInstance() {
  if (!schedulerInstance) {
    schedulerInstance = new PaymentScheduler();
  }
  return schedulerInstance;
}

module.exports = getSchedulerInstance;
