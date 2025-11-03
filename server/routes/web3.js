const express = require('express');
const { LoanApplication } = require('../models');
const { authenticateToken, auditLog } = require('../middleware/auth');
const Web3LoanService = require('../services/web3LoanService');

const router = express.Router();
const web3Service = new Web3LoanService();

/**
 * Get supported cryptocurrencies and current prices
 * GET /api/web3/crypto-prices
 */
router.get('/crypto-prices', async (req, res) => {
    try {
        const prices = await web3Service.getCryptoPrices();
        
        if (!prices.success) {
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch cryptocurrency prices'
            });
        }

        res.json({
            success: true,
            data: prices.data,
            timestamp: prices.timestamp
        });
    } catch (error) {
        console.error('Error fetching crypto prices:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

/**
 * Calculate Web3 loan terms
 * POST /api/web3/calculate-terms
 */
router.post('/calculate-terms', 
    authenticateToken,
    async (req, res) => {
        try {
            const {
                loanType,
                amount,
                collateralType,
                collateralValue,
                term,
                walletAddress,
                network
            } = req.body;

            // Validate required fields
            if (!loanType || !amount || !collateralType || !collateralValue || !term) {
                return res.status(400).json({
                    success: false,
                    message: 'Missing required fields: loanType, amount, collateralType, collateralValue, term'
                });
            }

            // Validate Web3 loan types
            const validWeb3LoanTypes = [
                'crypto_backed',
                'bitcoin_loan', 
                'defi_yield',
                'nft_collateral',
                'stablecoin_loan',
                'web3_business'
            ];

            if (!validWeb3LoanTypes.includes(loanType)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Web3 loan type',
                    supportedTypes: validWeb3LoanTypes
                });
            }

            const loanTerms = web3Service.generateWeb3LoanTerms({
                loanType,
                amount: parseFloat(amount),
                collateralType,
                collateralValue: parseFloat(collateralValue),
                term: parseInt(term),
                walletAddress,
                network
            });

            res.json({
                success: true,
                loanTerms,
                calculatedAt: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error calculating Web3 loan terms:', error);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
);

/**
 * Submit Web3 loan application
 * POST /api/web3/apply
 */
router.post('/apply',
    authenticateToken,
    auditLog('CREATE', 'Web3LoanApplication'),
    async (req, res) => {
        try {
            const {
                loanType,
                requestedAmount,
                loanPurpose,
                term,
                cryptoCollateralType,
                walletAddress,
                cryptoCollateralValue,
                cryptoCollateralAmount,
                blockchainNetwork,
                defiProtocol,
                smartContractAddress
            } = req.body;

            // Validate Web3-specific requirements
            if (!cryptoCollateralType || !walletAddress || !cryptoCollateralValue) {
                return res.status(400).json({
                    success: false,
                    message: 'Web3 loans require cryptoCollateralType, walletAddress, and cryptoCollateralValue'
                });
            }

            // Validate wallet address
            const isValidWallet = web3Service.validateWalletAddress(walletAddress, blockchainNetwork);
            if (!isValidWallet) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid wallet address for the specified blockchain network'
                });
            }

            // Calculate LTV and validate
            const ltvAnalysis = web3Service.calculateLTV(
                parseFloat(requestedAmount), 
                parseFloat(cryptoCollateralValue), 
                cryptoCollateralType
            );

            if (!ltvAnalysis.isValid) {
                return res.status(400).json({
                    success: false,
                    message: `Loan-to-value ratio too high. Maximum ${ltvAnalysis.maxLTV}% for ${cryptoCollateralType}`,
                    ltvAnalysis
                });
            }

            // Get market risk data
            const marketData = await web3Service.getMarketRiskData(cryptoCollateralType);

            // Create loan application
            const application = await LoanApplication.create({
                userId: req.user.id,
                loanType,
                requestedAmount: parseFloat(requestedAmount),
                loanPurpose,
                term: parseInt(term),
                cryptoCollateralType,
                walletAddress,
                cryptoCollateralValue: parseFloat(cryptoCollateralValue),
                cryptoCollateralAmount: parseFloat(cryptoCollateralAmount),
                loanToValueRatio: ltvAnalysis.currentLTV,
                blockchainNetwork,
                defiProtocol,
                smartContractAddress,
                liquidationThreshold: ltvAnalysis.maxLTV + 10,
                status: 'submitted',
                submittedAt: new Date(),
                applicationData: {
                    web3LoanType: true,
                    marketDataAtSubmission: marketData,
                    ltvAnalysis,
                    riskAssessment: marketData?.riskLevel || 'unknown'
                }
            });

            // Generate loan terms for response
            const loanTerms = web3Service.generateWeb3LoanTerms({
                loanType,
                amount: parseFloat(requestedAmount),
                collateralType: cryptoCollateralType,
                collateralValue: parseFloat(cryptoCollateralValue),
                term: parseInt(term),
                walletAddress,
                network: blockchainNetwork
            });

            res.status(201).json({
                success: true,
                message: 'Web3 loan application submitted successfully',
                applicationId: application.id,
                status: application.status,
                loanTerms,
                nextSteps: [
                    'Your application is under review',
                    'We will verify your crypto collateral',
                    'Smart contract will be deployed upon approval',
                    'Funds will be released after collateral confirmation'
                ]
            });

        } catch (error) {
            console.error('Error submitting Web3 loan application:', error);
            res.status(500).json({
                success: false,
                message: 'Error processing Web3 loan application',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }
);

/**
 * Get DeFi protocols by network
 * GET /api/web3/defi-protocols/:network
 */
router.get('/defi-protocols/:network', async (req, res) => {
    try {
        const { network } = req.params;
        const protocols = web3Service.getSupportedDeFiProtocols();
        
        if (!protocols[network]) {
            return res.status(404).json({
                success: false,
                message: 'Network not supported',
                supportedNetworks: Object.keys(protocols)
            });
        }

        res.json({
            success: true,
            network,
            protocols: protocols[network]
        });
    } catch (error) {
        console.error('Error fetching DeFi protocols:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

/**
 * Validate wallet address
 * POST /api/web3/validate-wallet
 */
router.post('/validate-wallet', async (req, res) => {
    try {
        const { address, network } = req.body;
        
        if (!address || !network) {
            return res.status(400).json({
                success: false,
                message: 'Address and network are required'
            });
        }

        const isValid = web3Service.validateWalletAddress(address, network);
        
        res.json({
            success: true,
            isValid,
            address,
            network
        });
    } catch (error) {
        console.error('Error validating wallet:', error);
        res.status(500).json({
            success: false,
            message: 'Error validating wallet address'
        });
    }
});

/**
 * Get Web3 loan products information
 * GET /api/web3/loan-products
 */
router.get('/loan-products', async (req, res) => {
    try {
        const products = {
            crypto_backed: {
                name: 'Crypto-Backed Loans',
                description: 'Use your cryptocurrency as collateral for instant liquidity',
                minAmount: 5000,
                maxAmount: 1000000,
                maxLTV: 70,
                baseRate: 8.5,
                terms: [6, 12, 18, 24, 36],
                supportedCollateral: ['bitcoin', 'ethereum', 'stablecoin'],
                features: [
                    'Instant approval',
                    'No credit check required',
                    'Keep your crypto exposure',
                    'Flexible repayment terms'
                ]
            },
            bitcoin_loan: {
                name: 'Bitcoin Loans',
                description: 'Premium loans backed by Bitcoin with competitive rates',
                minAmount: 10000,
                maxAmount: 2000000,
                maxLTV: 70,
                baseRate: 7.5,
                terms: [12, 24, 36, 48],
                supportedCollateral: ['bitcoin'],
                features: [
                    'Lowest rates for Bitcoin collateral',
                    'Institutional-grade custody',
                    'No early repayment penalties',
                    'Collateral insurance available'
                ]
            },
            defi_yield: {
                name: 'DeFi Yield Loans',
                description: 'Leverage your DeFi positions for additional capital',
                minAmount: 25000,
                maxAmount: 500000,
                maxLTV: 60,
                baseRate: 12.0,
                terms: [6, 12, 18, 24],
                supportedCollateral: ['defi_tokens', 'yield_farming'],
                features: [
                    'Use yield farming as collateral',
                    'Smart contract automation',
                    'Access to exclusive DeFi opportunities',
                    'Variable rate adjustments'
                ]
            },
            nft_collateral: {
                name: 'NFT Collateral Loans',
                description: 'Unlock liquidity from your NFT collection',
                minAmount: 1000,
                maxAmount: 500000,
                maxLTV: 40,
                baseRate: 15.0,
                terms: [3, 6, 12, 18],
                supportedCollateral: ['nft'],
                features: [
                    'Blue-chip NFT collections supported',
                    'Floor price monitoring',
                    'Keep NFT utility rights',
                    'Option to substitute NFTs'
                ]
            },
            stablecoin_loan: {
                name: 'Stablecoin Loans',
                description: 'Low-risk loans with stablecoin collateral',
                minAmount: 1000,
                maxAmount: 5000000,
                maxLTV: 90,
                baseRate: 6.0,
                terms: [6, 12, 18, 24, 36, 48],
                supportedCollateral: ['stablecoin'],
                features: [
                    'Lowest interest rates',
                    'High loan-to-value ratios',
                    'Immediate funding',
                    'Fixed rate guarantee'
                ]
            },
            web3_business: {
                name: 'Web3 Business Loans',
                description: 'Capital for Web3 startups and blockchain businesses',
                minAmount: 50000,
                maxAmount: 10000000,
                maxLTV: 65,
                baseRate: 10.0,
                terms: [12, 24, 36, 48, 60],
                supportedCollateral: ['bitcoin', 'ethereum', 'stablecoin', 'defi_tokens'],
                features: [
                    'Flexible business terms',
                    'DAO and protocol funding',
                    'Revenue-based repayment options',
                    'Web3 industry expertise'
                ]
            }
        };

        res.json({
            success: true,
            products,
            totalProducts: Object.keys(products).length
        });
    } catch (error) {
        console.error('Error fetching Web3 loan products:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;