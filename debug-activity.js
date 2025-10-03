require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function debugActivity() {
    try {
        console.log('🔍 Debugging activity logging issue...');
        
        // Check users table
        const users = await pool.query('SELECT id, email FROM users');
        console.log('👥 Users in database:', users.rows);
        
        // Check activities table structure
        const tableInfo = await pool.query(`
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'activities'
        `);
        console.log('📋 Activities table structure:', tableInfo.rows);
        
        // Test inserting an activity with user ID 1
        console.log('🧪 Testing activity insertion...');
        const testActivity = await pool.query(`
            INSERT INTO activities (user_id, type, duration, calories, distance, activity_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [1, 'Running', 30, 300, 5.0, '2025-10-03']);
        
        console.log('✅ Test activity created:', testActivity.rows[0]);
        
        // Clean up test data
        await pool.query('DELETE FROM activities WHERE type = $1 AND duration = $2', ['Running', 30]);
        console.log('🧹 Test data cleaned up');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

debugActivity();
