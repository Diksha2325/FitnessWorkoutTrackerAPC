require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function debugLogin() {
    try {
        console.log('🔍 Debugging login credentials...');
        
        // Check what's in the database
        const result = await pool.query('SELECT id, email, password, username, name FROM users');
        
        if (result.rows.length === 0) {
            console.log('❌ No users found in database');
            return;
        }
        
        console.log('👥 Users in database:');
        result.rows.forEach(user => {
            console.log(`   ID: ${user.id}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Password: "${user.password}"`);
            console.log(`   Username: ${user.username}`);
            console.log(`   Name: ${user.name}`);
            console.log('   ---');
        });
        
        // Test login with the credentials you're using
        const testEmail = 'ndiksha382@gmail.com';
        const testPassword = '2325@diksha';
        
        console.log(`🧪 Testing login with:`);
        console.log(`   Email: "${testEmail}"`);
        console.log(`   Password: "${testPassword}"`);
        
        const user = result.rows.find(u => u.email === testEmail);
        if (user) {
            console.log(`✅ User found in database`);
            console.log(`   Stored password: "${user.password}"`);
            console.log(`   Test password: "${testPassword}"`);
            console.log(`   Passwords match: ${user.password === testPassword}`);
            
            if (user.password !== testPassword) {
                console.log('❌ Password mismatch detected!');
                console.log(`   Expected: "${testPassword}"`);
                console.log(`   Actual: "${user.password}"`);
                console.log(`   Length difference: ${user.password.length} vs ${testPassword.length}`);
                
                // Check for hidden characters
                console.log('🔍 Character analysis:');
                for (let i = 0; i < Math.max(user.password.length, testPassword.length); i++) {
                    const dbChar = user.password[i] || 'undefined';
                    const testChar = testPassword[i] || 'undefined';
                    const match = dbChar === testChar;
                    console.log(`   [${i}]: "${dbChar}" vs "${testChar}" ${match ? '✅' : '❌'}`);
                }
            } else {
                console.log('✅ Passwords match perfectly!');
            }
        } else {
            console.log('❌ User not found with that email');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

debugLogin();
