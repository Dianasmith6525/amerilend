const bcrypt = require('bcrypt');
const { User } = require('./server/models');

async function createAdminUser() {
    try {
        console.log('🔧 Creating admin user...');
        
        // Check if admin already exists
        const existingAdmin = await User.findOne({
            where: { email: 'admin@amerilend.net' }
        });
        
        if (existingAdmin) {
            console.log('ℹ️  Admin user already exists, updating password...');
            const hashedPassword = await bcrypt.hash('Admin123!', 12);
            await existingAdmin.update({ password: hashedPassword });
            console.log('✅ Admin password updated successfully!');
            return;
        }
        
        // Create new admin user
        const hashedPassword = await bcrypt.hash('Admin123!', 12);
        
        const adminUser = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@amerilend.net',
            password: hashedPassword,
            phone: '+1234567890',
            ssn: '123-45-6789',
            dateOfBirth: '1990-01-01',
            address: {
                street: '123 Admin Street',
                city: 'Admin City',
                state: 'AC',
                zipCode: '12345'
            },
            role: 'admin',
            isVerified: true,
            isActive: true,
            employmentStatus: 'employed',
            annualIncome: 100000
        });
        
        console.log('✅ Admin user created successfully!');
        console.log('   ID:', adminUser.id);
        console.log('   Email:', adminUser.email);
        console.log('   Role:', adminUser.role);
        console.log('');
        console.log('🔐 Admin Credentials:');
        console.log('   Email: admin@amerilend.net');
        console.log('   Password: Admin123!');
        
    } catch (error) {
        console.error('❌ Error creating admin user:', error.message);
    } finally {
        process.exit(0);
    }
}

createAdminUser();