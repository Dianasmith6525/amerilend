const axios = require('axios');
const { ethers } = require('ethers');

class Web3LoanService {
    constructor() {
        this.cryptoApiKey = process.env.COINGECKO_API_KEY || 'demo-key';
        this.ethProvider = process.env.ETH_RPC_URL ? new ethers.JsonRpcProvider(process.env.ETH_RPC_URL) : null;
        this.supportedCryptos = [
            'bitcoin',
            'ethereum',
            'tether',
            'binancecoin',
            'cardano',
            'solana',
            'polkadot',
            'avalanche-2',
            'chainlink',
            'polygon'
        ];
    }

    /**
     * Get real-time cryptocurrency prices
     */
    async getCryptoPrices(cryptocurrencies = this.supportedCryptos) {
        try {
            const cryptoList = cryptocurrencies.join(',');
            const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price`, {
                params: {
                    ids: cryptoList,
                    vs_currencies: 'usd',
                    include_24hr_change: true,
                    include_market_cap: true,
                    include_24hr_vol: true
                },
                headers: this.cryptoApiKey !== 'demo-key' ? {
                    'X-CG-Demo-API-Key': this.cryptoApiKey
                } : {}
            });

            return {
                success: true,
                data: response.data,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error fetching crypto prices:', error.message);
            return {
                success: false,
                message: 'Failed to fetch cryptocurrency prices',
                error: error.message
            };
        }
    }

    /**
     * Calculate loan-to-value ratio for crypto collateral
     */
    calculateLTV(loanAmount, collateralValue, cryptoType = 'bitcoin') {
        // Conservative LTV ratios for different crypto types
        const maxLTVRatios = {
            bitcoin: 70,      // 70% LTV for Bitcoin
            ethereum: 65,     // 65% LTV for Ethereum
            stablecoin: 90,   // 90% LTV for stablecoins
            altcoins: 50,     // 50% LTV for altcoins
            nft: 40,          // 40% LTV for NFTs
            defi_tokens: 45   // 45% LTV for DeFi tokens
        };

        const currentLTV = (loanAmount / collateralValue) * 100;
        const maxLTV = maxLTVRatios[cryptoType] || 50;
        
        return {
            currentLTV: parseFloat(currentLTV.toFixed(2)),
            maxLTV,
            isValid: currentLTV <= maxLTV,
            requiredCollateral: loanAmount / (maxLTV / 100)
        };
    }

    /**
     * Validate wallet address for different blockchains
     */
    validateWalletAddress(address, network = 'ethereum') {
        try {
            switch (network.toLowerCase()) {
                case 'bitcoin':
                    // Basic Bitcoin address validation
                    return /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/.test(address);
                
                case 'ethereum':
                case 'polygon':
                case 'binance_smart_chain':
                    // Ethereum-compatible address validation
                    return ethers.isAddress(address);
                
                case 'solana':
                    // Solana address validation (Base58, 32-44 chars)
                    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
                
                default:
                    return false;
            }
        } catch (error) {
            console.error('Wallet validation error:', error.message);
            return false;
        }
    }

    /**
     * Get supported DeFi protocols
     */
    getSupportedDeFiProtocols() {
        return {
            ethereum: [
                'Compound',
                'Aave',
                'MakerDAO',
                'Uniswap',
                'SushiSwap',
                'Curve Finance',
                'Yearn Finance'
            ],
            polygon: [
                'QuickSwap',
                'SushiSwap Polygon',
                'Curve Polygon',
                'Aave Polygon'
            ],
            binance_smart_chain: [
                'PancakeSwap',
                'Venus Protocol',
                'BakerySwap'
            ],
            solana: [
                'Raydium',
                'Serum',
                'Marinade Finance'
            ]
        };
    }

    /**
     * Calculate interest rates for Web3 loans
     */
    calculateWeb3InterestRate(loanType, collateralType, ltvRatio, term) {
        // Base rates for different Web3 loan types
        const baseRates = {
            crypto_backed: 8.5,    // 8.5% base for crypto-backed loans
            bitcoin_loan: 7.5,     // 7.5% base for Bitcoin loans
            defi_yield: 12.0,      // 12% base for DeFi yield loans
            nft_collateral: 15.0,  // 15% base for NFT collateral
            stablecoin_loan: 6.0,  // 6% base for stablecoin loans
            web3_business: 10.0    // 10% base for Web3 business loans
        };

        // Risk adjustments based on collateral type
        const collateralRiskAdjustments = {
            bitcoin: 0,           // No adjustment for Bitcoin
            ethereum: 0.5,        // +0.5% for Ethereum
            stablecoin: -1.0,     // -1% for stablecoins
            altcoins: 2.0,        // +2% for altcoins
            nft: 3.0,             // +3% for NFTs
            defi_tokens: 1.5      // +1.5% for DeFi tokens
        };

        // LTV risk adjustment
        let ltvAdjustment = 0;
        if (ltvRatio > 60) ltvAdjustment += 1.0;
        if (ltvRatio > 70) ltvAdjustment += 1.5;
        if (ltvRatio > 80) ltvAdjustment += 2.0;

        // Term adjustment
        const termAdjustment = term > 24 ? 0.5 : 0;

        const baseRate = baseRates[loanType] || 12.0;
        const collateralAdjustment = collateralRiskAdjustments[collateralType] || 1.0;
        
        const finalRate = baseRate + collateralAdjustment + ltvAdjustment + termAdjustment;
        
        return {
            baseRate,
            collateralAdjustment,
            ltvAdjustment,
            termAdjustment,
            finalRate: parseFloat(finalRate.toFixed(2))
        };
    }

    /**
     * Generate loan terms for Web3 loans
     */
    generateWeb3LoanTerms(loanData) {
        const {
            loanType,
            amount,
            collateralType,
            collateralValue,
            term,
            walletAddress,
            network
        } = loanData;

        // Validate inputs
        if (!this.validateWalletAddress(walletAddress, network)) {
            throw new Error('Invalid wallet address for the specified network');
        }

        const ltvAnalysis = this.calculateLTV(amount, collateralValue, collateralType);
        if (!ltvAnalysis.isValid) {
            throw new Error(`Loan-to-value ratio too high. Maximum ${ltvAnalysis.maxLTV}% for ${collateralType}`);
        }

        const interestRate = this.calculateWeb3InterestRate(loanType, collateralType, ltvAnalysis.currentLTV, term);
        
        // Calculate monthly payment
        const monthlyRate = interestRate.finalRate / 100 / 12;
        const monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) / 
                              (Math.pow(1 + monthlyRate, term) - 1);

        return {
            loanAmount: amount,
            interestRate: interestRate.finalRate,
            term: term,
            monthlyPayment: parseFloat(monthlyPayment.toFixed(2)),
            totalPayment: parseFloat((monthlyPayment * term).toFixed(2)),
            totalInterest: parseFloat((monthlyPayment * term - amount).toFixed(2)),
            collateralRequired: collateralValue,
            ltvRatio: ltvAnalysis.currentLTV,
            liquidationThreshold: ltvAnalysis.maxLTV + 10, // 10% buffer above max LTV
            rateBreakdown: interestRate,
            specialTerms: this.getSpecialWeb3Terms(loanType, collateralType)
        };
    }

    /**
     * Get special terms for different Web3 loan types
     */
    getSpecialWeb3Terms(loanType, collateralType) {
        const terms = {
            crypto_backed: [
                'Collateral held in secure multi-signature wallet',
                'Daily price monitoring with liquidation alerts',
                'Option to add additional collateral to maintain LTV',
                'Partial collateral release upon payment milestones'
            ],
            bitcoin_loan: [
                'Bitcoin collateral stored in institutional-grade custody',
                'No early repayment penalties',
                'Option to refinance if Bitcoin price increases significantly',
                'Collateral insurance available'
            ],
            defi_yield: [
                'Yield farming rewards can be applied to loan payments',
                'Smart contract automation for payment processing',
                'Access to exclusive DeFi investment opportunities',
                'Variable rate adjustments based on protocol performance'
            ],
            nft_collateral: [
                'NFT held in verified escrow smart contract',
                'Floor price monitoring and liquidation protection',
                'Option to substitute NFTs of equal or greater value',
                'Rights to NFT utility during loan term (where applicable)'
            ],
            stablecoin_loan: [
                'Lowest interest rates due to stable collateral',
                'Option for immediate funding upon collateral deposit',
                'Fixed rate guarantee throughout loan term',
                'Automated payment processing via smart contracts'
            ]
        };

        return terms[loanType] || [
            'Standard Web3 loan terms apply',
            'Blockchain-verified collateral management',
            'Transparent, immutable loan agreement'
        ];
    }

    /**
     * Get market data for risk assessment
     */
    async getMarketRiskData(cryptoType) {
        try {
            const priceData = await this.getCryptoPrices([cryptoType]);
            if (!priceData.success) {
                throw new Error('Failed to fetch market data');
            }

            const data = priceData.data[cryptoType];
            const volatility = Math.abs(data.usd_24h_change || 0);
            
            // Risk categorization based on 24h volatility
            let riskLevel = 'low';
            if (volatility > 10) riskLevel = 'high';
            else if (volatility > 5) riskLevel = 'medium';

            return {
                price: data.usd,
                change24h: data.usd_24h_change,
                marketCap: data.usd_market_cap,
                volume24h: data.usd_24h_vol,
                volatility,
                riskLevel,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error fetching market risk data:', error.message);
            return null;
        }
    }
}

module.exports = Web3LoanService;