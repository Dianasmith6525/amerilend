require('dotenv').config();
const { sequelize, User, Loan, LoanApplication, Document, CreditReport, IncomeVerification, AuditLog } = require('../server/models');

async function setupDatabase() {
  try {
    console.log('🚀 Starting database setup...\n');

    // Test connection
    console.log('📡 Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful!\n');

    // Sync all models (creates tables if they don't exist)
    console.log('📋 Creating database tables...');
    await sequelize.sync({ alter: true }); // Use 'alter' to update existing tables
    console.log('✅ All tables created successfully!\n');

    // Create default admin user
    console.log('👤 Creating default admin user...');
    const bcrypt = require('bcryptjs');
    // ✅ SECURITY FIX: Use 12 rounds for stronger password hashing
    const hashedPassword = await bcrypt.hash('Admin123!', parseInt(process.env.BCRYPT_ROUNDS) || 12);

    const [admin, created] = await User.findOrCreate({
      where: { email: 'admin@amerilend.net' },
      defaults: {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@amerilend.net',
        password: hashedPassword,
        phone: '1234567890',
        ssn: '000-00-0000',
        dateOfBirth: new Date('1990-01-01'),
        address: {
          street: '123 Admin Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        role: 'admin',
        isVerified: true,
        isActive: true,
        employmentStatus: 'employed',
        annualIncome: 100000
      }
    });

    if (created) {
      console.log('✅ Admin user created successfully!');
      console.log('   Email: admin@amerilend.net');
      console.log('   Password: Admin123!\n');
    } else {
      console.log('ℹ️  Admin user already exists\n');
    }

    // Display table information
    console.log('📊 Database Tables Created:');
    console.log('   ✓ Users');
    console.log('   ✓ Loans');
    console.log('   ✓ LoanApplications');
    console.log('   ✓ Documents');
    console.log('   ✓ CreditReports');
    console.log('   ✓ IncomeVerifications');
    console.log('   ✓ AuditLogs\n');

    console.log('🎉 Database setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.error('\nError details:', error);
  } finally {
    await sequelize.close();
  }
}

setupDatabase();
