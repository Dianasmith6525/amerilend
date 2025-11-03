import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export interface CryptoPaymentDetails {
  paymentAddress: string;
  cryptoAmount: number;
  cryptoPrice: number;
  cryptocurrency: string;
  network: string;
  memo?: string;
  qrCode: string;
  expiresAt: string;
  instructions: string;
}

export interface PaymentMethod {
  available: boolean;
  name: string;
  symbol: string;
  amount: number;
  price: number;
  network: string;
  processingFee: string;
}

export interface PaymentMethods {
  fiat: {
    authorize_net: PaymentMethod;
  };
  cryptocurrency: {
    bitcoin: PaymentMethod;
    ethereum: PaymentMethod;
    usdt: PaymentMethod;
    solana: PaymentMethod;
  };
}

export interface ProcessingFeeDetails {
  id: string;
  amount: number;
  currency: string;
  status: string;
  dueDate: string;
}

export interface PaymentMethodsResponse {
  processingFee: ProcessingFeeDetails;
  paymentMethods: PaymentMethods;
  recommendations: {
    fastest: string;
    cheapest: string;
    mostPrivate: string;
  };
}

export interface CryptoPaymentVerification {
  verified: boolean;
  confirmations: number;
  transactionHash: string;
  error?: string;
}

class CryptoPaymentService {
  private authToken: string | null = null;

  constructor() {
    this.authToken = localStorage.getItem('authToken');
  }

  private getAuthHeaders() {
    return {
      'Authorization': `Bearer ${this.authToken}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Get available payment methods for a processing fee
   */
  async getPaymentMethods(feeId: string): Promise<PaymentMethodsResponse> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/processing-fees/${feeId}/payment-methods`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw new Error('Failed to fetch payment methods');
    }
  }

  /**
   * Create cryptocurrency payment address
   */
  async createCryptoPayment(feeId: string, cryptocurrency: string): Promise<CryptoPaymentDetails> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/processing-fees/${feeId}/create-crypto-payment`,
        { cryptocurrency },
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error creating crypto payment:', error);
      throw new Error('Failed to create cryptocurrency payment');
    }
  }

  /**
   * Verify cryptocurrency payment
   */
  async verifyCryptoPayment(feeId: string, transactionHash: string): Promise<CryptoPaymentVerification> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/processing-fees/${feeId}/verify-crypto-payment`,
        { transactionHash },
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error verifying crypto payment:', error);
      throw new Error('Failed to verify cryptocurrency payment');
    }
  }

  /**
   * Get processing fee status
   */
  async getPaymentStatus(feeId: string): Promise<{
    id: string;
    status: string;
    amount: number;
    paidAt?: string;
    dueDate: string;
    paymentMethod?: string;
    isExpired: boolean;
    canPay: boolean;
  }> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/processing-fees/${feeId}/status`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching payment status:', error);
      throw new Error('Failed to fetch payment status');
    }
  }

  /**
   * Get user's processing fees
   */
  async getUserProcessingFees(): Promise<any[]> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/processing-fees/my-fees`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching user processing fees:', error);
      throw new Error('Failed to fetch processing fees');
    }
  }

  /**
   * Monitor payment until verified
   */
  async monitorPayment(
    feeId: string, 
    transactionHash: string, 
    onUpdate: (verification: CryptoPaymentVerification) => void,
    maxAttempts: number = 20
  ): Promise<CryptoPaymentVerification> {
    let attempts = 0;
    
    return new Promise((resolve, reject) => {
      const checkPayment = async () => {
        try {
          attempts++;
          const verification = await this.verifyCryptoPayment(feeId, transactionHash);
          
          onUpdate(verification);
          
          if (verification.verified) {
            resolve(verification);
          } else if (attempts >= maxAttempts) {
            reject(new Error('Payment verification timeout'));
          } else {
            // Check again in 30 seconds
            setTimeout(checkPayment, 30000);
          }
        } catch (error) {
          if (attempts >= maxAttempts) {
            reject(error);
          } else {
            // Retry on error
            setTimeout(checkPayment, 30000);
          }
        }
      };
      
      checkPayment();
    });
  }

  /**
   * Copy text to clipboard
   */
  async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }

  /**
   * Format cryptocurrency amount with proper decimals
   */
  formatCryptoAmount(amount: number, currency: string): string {
    const decimals = {
      bitcoin: 8,
      ethereum: 6,
      usdt: 2,
      solana: 4
    };
    
    const decimal = decimals[currency.toLowerCase() as keyof typeof decimals] || 8;
    return amount.toFixed(decimal);
  }

  /**
   * Get cryptocurrency icon URL
   */
  getCryptoIcon(currency: string): string {
    const icons = {
      bitcoin: '₿',
      ethereum: 'Ξ',
      usdt: '₮',
      solana: '◎'
    };
    
    return icons[currency.toLowerCase() as keyof typeof icons] || '🪙';
  }

  /**
   * Get blockchain explorer URL for transaction
   */
  getBlockchainExplorerUrl(currency: string, transactionHash: string): string {
    const explorers = {
      bitcoin: `https://blockstream.info/tx/${transactionHash}`,
      ethereum: `https://etherscan.io/tx/${transactionHash}`,
      usdt: `https://etherscan.io/tx/${transactionHash}`, // USDT on Ethereum
      solana: `https://explorer.solana.com/tx/${transactionHash}`
    };
    
    return explorers[currency.toLowerCase() as keyof typeof explorers] || '#';
  }
}

const cryptoPaymentService = new CryptoPaymentService();
export default cryptoPaymentService;