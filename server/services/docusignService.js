const docusign = require('docusign-esign');
const path = require('path');
const fs = require('fs');

class DocuSignService {
    constructor() {
        this.apiClient = new docusign.ApiClient();
        this.apiClient.setBasePath(process.env.DOCUSIGN_BASE_PATH || 'https://demo.docusign.net/restapi');
        
        this.integrationKey = process.env.DOCUSIGN_INTEGRATION_KEY;
        this.userId = process.env.DOCUSIGN_USER_ID;
        this.accountId = process.env.DOCUSIGN_ACCOUNT_ID;
        this.privateKey = process.env.DOCUSIGN_PRIVATE_KEY;
        
        this.envelopesApi = new docusign.EnvelopesApi(this.apiClient);
        this.accountsApi = new docusign.AccountsApi(this.apiClient);
        
        this.isConfigured = !!(this.integrationKey && this.userId && this.privateKey);
        
        if (!this.isConfigured) {
            throw new Error('DocuSign credentials not configured. Please set DOCUSIGN_INTEGRATION_KEY, DOCUSIGN_USER_ID, and DOCUSIGN_PRIVATE_KEY environment variables.');
            console.warn('⚠️ DocuSign not configured - using mock mode');
        }
    }

    async authenticate() {
        if (!this.isConfigured) {
            return this.createMockAuth();
        }

        try {
            const jwtLifeSec = 10 * 60; // 10 minutes
            const scopes = "signature impersonation";

            const token = await this.apiClient.requestJWTUserToken(
                this.integrationKey,
                this.userId,
                scopes,
                this.privateKey,
                jwtLifeSec
            );

            this.apiClient.addDefaultHeader('Authorization', 'Bearer ' + token.body.access_token);
            
            if (!this.accountId) {
                const userInfo = await this.apiClient.getUserInfo(token.body.access_token);
                this.accountId = userInfo.accounts[0].accountId;
            }

            return {
                success: true,
                accessToken: token.body.access_token,
                accountId: this.accountId,
                expiresIn: token.body.expires_in
            };
        } catch (error) {
            console.error('DocuSign authentication failed:', error.message);
            return this.createMockAuth();
        }
    }

    createMockAuth() {
        return {
            success: true,
            accessToken: 'mock-access-token',
            accountId: 'mock-account-id',
            expiresIn: 3600,
            mock: true
        };
    }

    async createLoanAgreementEnvelope(loanData, signerInfo) {
        try {
            const auth = await this.authenticate();
            
            if (auth.mock) {
                return this.createMockEnvelope(loanData, signerInfo);
            }

            // Create envelope definition
            const envelopeDefinition = this.buildLoanAgreementEnvelope(loanData, signerInfo);
            
            // Create and send envelope
            const results = await this.envelopesApi.createEnvelope(auth.accountId, {
                envelopeDefinition: envelopeDefinition
            });

            return {
                success: true,
                envelopeId: results.envelopeId,
                status: results.status,
                signingUrl: await this.getSigningUrl(auth.accountId, results.envelopeId, signerInfo.email),
                trackingUrl: `https://demo.docusign.net/documents/details/${results.envelopeId}`
            };

        } catch (error) {
            console.error('DocuSign envelope creation failed:', error.message);
            return this.createMockEnvelope(loanData, signerInfo);
        }
    }

    buildLoanAgreementEnvelope(loanData, signerInfo) {
        // Create document from template
        const document = this.createLoanDocument(loanData);
        
        // Define signers
        const signer = {
            email: signerInfo.email,
            name: signerInfo.name,
            recipientId: "1",
            routingOrder: "1"
        };

        // Define signature tabs
        const signHere = {
            documentId: "1",
            pageNumber: "3", // Signature page
            recipientId: "1",
            tabLabel: "SignHereTab",
            xPosition: "100",
            yPosition: "200"
        };

        const dateSigned = {
            documentId: "1",
            pageNumber: "3",
            recipientId: "1",
            tabLabel: "DateSignedTab",
            xPosition: "300",
            yPosition: "200"
        };

        signer.tabs = {
            signHereTabs: [signHere],
            dateSignedTabs: [dateSigned]
        };

        return {
            emailSubject: `AmeriLend Loan Agreement - ${loanData.loanAmount} Loan`,
            emailBlurb: "Please review and sign your loan agreement documents.",
            documents: [document],
            recipients: {
                signers: [signer]
            },
            status: "sent"
        };
    }

    createLoanDocument(loanData) {
        const documentContent = this.generateLoanAgreementHTML(loanData);
        const documentBase64 = Buffer.from(documentContent).toString('base64');

        return {
            documentBase64: documentBase64,
            name: `Loan_Agreement_${loanData.applicationId}.html`,
            fileExtension: "html",
            documentId: "1"
        };
    }

    generateLoanAgreementHTML(loanData) {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>AmeriLend Loan Agreement</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .header { text-align: center; margin-bottom: 40px; }
        .section { margin: 20px 0; }
        .terms { background: #f9f9f9; padding: 20px; border-left: 4px solid #1a237e; }
        .signature-section { margin-top: 60px; padding-top: 40px; border-top: 2px solid #ccc; }
        .amount { font-size: 1.2em; font-weight: bold; color: #1a237e; }
    </style>
</head>
<body>
    <div class="header">
        <h1>AmeriLend Personal Loan Agreement</h1>
        <p><strong>Agreement ID:</strong> ${loanData.applicationId}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
    </div>

    <div class="section">
        <h2>Loan Details</h2>
        <p><strong>Loan Amount:</strong> <span class="amount">$${loanData.loanAmount?.toLocaleString()}</span></p>
        <p><strong>Interest Rate:</strong> ${loanData.interestRate || '12.99'}% APR</p>
        <p><strong>Loan Term:</strong> ${loanData.loanTerm || '36'} months</p>
        <p><strong>Monthly Payment:</strong> $${loanData.monthlyPayment || '0'}</p>
        <p><strong>Total Amount:</strong> $${(loanData.loanAmount * 1.3)?.toLocaleString()}</p>
    </div>

    <div class="section">
        <h2>Borrower Information</h2>
        <p><strong>Name:</strong> ${loanData.firstName} ${loanData.lastName}</p>
        <p><strong>Email:</strong> ${loanData.email}</p>
        <p><strong>Phone:</strong> ${loanData.phone}</p>
        <p><strong>Address:</strong> ${loanData.address || 'On file'}</p>
    </div>

    <div class="terms">
        <h2>Terms and Conditions</h2>
        <ol>
            <li><strong>Repayment:</strong> The borrower agrees to repay the loan amount plus interest in equal monthly installments.</li>
            <li><strong>Interest Rate:</strong> The annual percentage rate (APR) is fixed for the duration of the loan.</li>
            <li><strong>Late Payments:</strong> Late payments may incur additional fees as outlined in the fee schedule.</li>
            <li><strong>Prepayment:</strong> The borrower may prepay the loan in full or in part without penalty.</li>
            <li><strong>Default:</strong> Failure to make payments may result in collection activities and credit reporting.</li>
            <li><strong>Governing Law:</strong> This agreement is governed by the laws of the United States.</li>
        </ol>
    </div>

    <div class="signature-section">
        <h2>Electronic Signatures</h2>
        <p>By signing below, you acknowledge that you have read, understood, and agree to the terms of this loan agreement.</p>
        
        <div style="margin-top: 40px;">
            <p><strong>Borrower Signature:</strong></p>
            <div style="border-bottom: 2px solid #000; width: 300px; margin: 20px 0;"></div>
            <p>Date: _______________</p>
        </div>

        <div style="margin-top: 40px;">
            <p><strong>AmeriLend Representative:</strong></p>
            <div style="border-bottom: 2px solid #000; width: 300px; margin: 20px 0;"></div>
            <p>Date: _______________</p>
        </div>
    </div>

    <div class="section" style="margin-top: 40px; font-size: 0.9em; color: #666;">
        <p><em>This document was generated electronically by AmeriLend and is legally binding when signed through DocuSign.</em></p>
    </div>
</body>
</html>
        `;
    }

    async getSigningUrl(accountId, envelopeId, signerEmail) {
        try {
            const recipientView = {
                authenticationMethod: 'email',
                email: signerEmail,
                returnUrl: `${process.env.BASE_URL || 'http://localhost:5000'}/api/integrations/docusign/callback`,
                userName: signerEmail
            };

            const results = await this.envelopesApi.createRecipientView(accountId, envelopeId, {
                recipientViewRequest: recipientView
            });

            return results.url;
        } catch (error) {
            console.error('Failed to get signing URL:', error.message);
            return `${process.env.BASE_URL || 'http://localhost:5000'}/mock-signing?envelope=${envelopeId}`;
        }
    }

    async getEnvelopeStatus(envelopeId) {
        try {
            const auth = await this.authenticate();
            
            if (auth.mock) {
                return {
                    envelopeId: envelopeId,
                    status: 'completed',
                    completed: new Date().toISOString(),
                    mock: true
                };
            }

            const envelope = await this.envelopesApi.getEnvelope(auth.accountId, envelopeId);
            
            return {
                envelopeId: envelope.envelopeId,
                status: envelope.status,
                sent: envelope.sentDateTime,
                completed: envelope.completedDateTime,
                recipients: envelope.recipients
            };
        } catch (error) {
            console.error('Failed to get envelope status:', error.message);
            return {
                envelopeId: envelopeId,
                status: 'error',
                error: error.message
            };
        }
    }

    async downloadSignedDocument(envelopeId) {
        try {
            const auth = await this.authenticate();
            
            if (auth.mock) {
                return {
                    success: true,
                    document: 'Mock signed document content',
                    filename: `signed_loan_agreement_${envelopeId}.pdf`,
                    mock: true
                };
            }

            const documents = await this.envelopesApi.getDocument(auth.accountId, envelopeId, 'combined');
            
            return {
                success: true,
                document: documents,
                filename: `signed_loan_agreement_${envelopeId}.pdf`
            };
        } catch (error) {
            console.error('Failed to download document:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    createMockEnvelope(loanData, signerInfo) {
        const mockEnvelopeId = `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        return {
            success: true,
            envelopeId: mockEnvelopeId,
            status: 'sent',
            signingUrl: `${process.env.BASE_URL || 'http://localhost:5000'}/mock-signing?envelope=${mockEnvelopeId}`,
            trackingUrl: `${process.env.BASE_URL || 'http://localhost:5000'}/mock-tracking?envelope=${mockEnvelopeId}`,
            mock: true,
            loanData: loanData,
            signerInfo: signerInfo
        };
    }

    // Template management
    async createLoanTemplate() {
        try {
            const auth = await this.authenticate();
            
            if (auth.mock) {
                return {
                    success: true,
                    templateId: 'mock-template-id',
                    mock: true
                };
            }

            // Create reusable template for loan agreements
            const templateDefinition = {
                name: "AmeriLend Loan Agreement Template",
                description: "Standard loan agreement template for AmeriLend",
                shared: "false",
                emailSubject: "AmeriLend Loan Agreement",
                emailBlurb: "Please review and sign your loan agreement.",
                documents: [this.createTemplateDocument()],
                recipients: this.createTemplateRecipients()
            };

            const templatesApi = new docusign.TemplatesApi(this.apiClient);
            const results = await templatesApi.createTemplate(auth.accountId, {
                envelopeTemplate: templateDefinition
            });

            return {
                success: true,
                templateId: results.templateId
            };
        } catch (error) {
            console.error('Failed to create template:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    createTemplateDocument() {
        return {
            documentBase64: Buffer.from(this.generateTemplateHTML()).toString('base64'),
            name: "Loan_Agreement_Template.html",
            fileExtension: "html",
            documentId: "1"
        };
    }

    createTemplateRecipients() {
        return {
            signers: [{
                email: "",
                name: "",
                recipientId: "1",
                routingOrder: "1",
                roleName: "Borrower",
                tabs: {
                    signHereTabs: [{
                        documentId: "1",
                        pageNumber: "3",
                        recipientId: "1",
                        tabLabel: "BorrowerSignature",
                        xPosition: "100",
                        yPosition: "200"
                    }],
                    dateSignedTabs: [{
                        documentId: "1",
                        pageNumber: "3",
                        recipientId: "1",
                        tabLabel: "DateSigned",
                        xPosition: "300",
                        yPosition: "200"
                    }],
                    textTabs: [{
                        documentId: "1",
                        pageNumber: "1",
                        recipientId: "1",
                        tabLabel: "LoanAmount",
                        xPosition: "200",
                        yPosition: "150"
                    }]
                }
            }]
        };
    }

    generateTemplateHTML() {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>AmeriLend Loan Agreement Template</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .header { text-align: center; margin-bottom: 40px; }
        .signature-section { margin-top: 60px; padding-top: 40px; border-top: 2px solid #ccc; }
    </style>
</head>
<body>
    <div class="header">
        <h1>AmeriLend Personal Loan Agreement</h1>
    </div>
    
    <div class="signature-section">
        <h2>Electronic Signatures</h2>
        <p>By signing below, you acknowledge that you have read, understood, and agree to the terms of this loan agreement.</p>
    </div>
</body>
</html>
        `;
    }
}

// Export both the class and an instance for easy use
const docusignService = new DocuSignService();

module.exports = {
    DocuSignService,
    createLoanAgreementEnvelope: (loanData, signerInfo) => docusignService.createLoanAgreementEnvelope(loanData, signerInfo),
    getEnvelopeStatus: (envelopeId) => docusignService.getEnvelopeStatus(envelopeId),
    downloadSignedDocument: (envelopeId, documentId) => docusignService.downloadSignedDocument(envelopeId, documentId),
    createTemplate: () => docusignService.createTemplate(),
    generateLoanAgreementHTML: (loanData) => docusignService.generateLoanAgreementHTML(loanData),
    default: docusignService
};