# AmeriLend - Simplified Deployment on Render

## Cleanup Plan

### Step 1: Remove Unnecessary Dependencies
- Strip out: Stripe, Web3, Solana, crypto libraries, Supabase
- Keep: Core Express, PostgreSQL, JWT, bcrypt, Plaid, Experian, Twilio

### Step 2: Clean File Structure
- Remove all test/demo files
- Remove all deployment guides for other platforms
- Keep only essential server and client code
- Remove unnecessary scripts

### Step 3: Simplify Environment Variables
- PostgreSQL connection
- JWT secret
- API keys (Plaid, Experian, Twilio) - input on Render dashboard
- Basic CORS settings

### Step 4: Create Render Configuration
- render.yaml for automated deployment
- Procfile with simple start command
- Environment setup guide

### Step 5: Minimal Client Setup
- Clean React app with core features only
- Loan application form
- Admin dashboard
- User authentication

## Current Status
- Project root: c:\Users\USER\Amerilend
- Server: Node.js/Express
- Client: React
- Database: PostgreSQL

## Next Steps
1. Remove unused npm packages
2. Clean up server code
3. Simplify client components
4. Create Render-specific configuration
