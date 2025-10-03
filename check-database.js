require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function checkDatabase() {
    try {
        console.log('🔍 Checking database configuration...');
        console.log(`📍 Host: ${process.env.DB_HOST}`);
        console.log(`👤 User: ${process.env.DB_USER}`);
        console.log(`🗄️ Database: ${process.env.DB_NAME}`);
        console.log(`🔌 Port: ${process.env.DB_PORT}`);
        console.log('');
        
        // Test connection
        console.log('🔗 Testing database connection...');
        await pool.query('SELECT NOW()');
        console.log('✅ Database connection successful!');
        console.log('');
        
        // List all tables
        console.log('📋 Checking existing tables...');
        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `);
        
        if (tables.rows.length === 0) {
            console.log('❌ No tables found in database');
        } else {
            console.log(`✅ Found ${tables.rows.length} tables:`);
            tables.rows.forEach(row => {
                console.log(`   📄 ${row.table_name}`);
            });
        }
        console.log('');
        
        // Check each table structure and data
        for (const table of tables.rows) {
            const tableName = table.table_name;
            console.log(`🔍 Table: ${tableName}`);
            
            // Get table structure
            const columns = await pool.query(`
                SELECT column_name, data_type, is_nullable, column_default
                FROM information_schema.columns 
                WHERE table_name = $1
                ORDER BY ordinal_position
            `, [tableName]);
            
            console.log('   📊 Structure:');
            columns.rows.forEach(col => {
                console.log(`      ${col.column_name} (${col.data_type}) ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'}`);
            });
            
            // Get row count
            const count = await pool.query(`SELECT COUNT(*) FROM ${tableName}`);
            console.log(`   📈 Records: ${count.rows[0].count}`);
            
            // Show sample data for small tables
            if (parseInt(count.rows[0].count) > 0 && parseInt(count.rows[0].count) <= 10) {
                const sample = await pool.query(`SELECT * FROM ${tableName} LIMIT 5`);
                console.log('   📋 Sample data:');
                sample.rows.forEach((row, index) => {
                    console.log(`      ${index + 1}:`, JSON.stringify(row, null, 2).replace(/\n/g, ' '));
                });
            }
            console.log('');
        }
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('💡 Suggestion: Make sure PostgreSQL is running on your system');
        } else if (error.code === '3D000') {
            console.log('💡 Suggestion: Database "FitnessTracker" does not exist. Create it first.');
        } else if (error.code === '28P01') {
            console.log('💡 Suggestion: Check your database password in .env file');
        }
    } finally {
        await pool.end();
    }
}

checkDatabase();
