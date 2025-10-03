const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '2325',
    database: process.env.DB_NAME || 'FitnessTracker',
    port: process.env.DB_PORT || 5432
});

async function setupDatabase() {
    try {
        console.log('🚀 Setting up database tables...');
        
        // Test connection
        const testResult = await pool.query('SELECT NOW()');
        console.log('✅ Database connected at:', testResult.rows[0].now);
        
        // Create users table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE,
                name VARCHAR(100),
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                age INTEGER,
                weight DECIMAL(5,2),
                height DECIMAL(5,2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Users table created');
        
        // Create activities table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS activities (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                type VARCHAR(50) NOT NULL,
                duration INTEGER,
                calories INTEGER DEFAULT 0,
                distance DECIMAL(8,2),
                activity_date DATE DEFAULT CURRENT_DATE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Activities table created');
        
        // Create goals table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS goals (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR(200) NOT NULL,
                description TEXT,
                target_value DECIMAL(10,2),
                current_value DECIMAL(10,2) DEFAULT 0,
                unit VARCHAR(20),
                achieved BOOLEAN DEFAULT FALSE,
                target_date DATE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Goals table created');
        
        // Create workouts table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS workouts (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                name VARCHAR(100) NOT NULL,
                type VARCHAR(50),
                sets INTEGER,
                reps INTEGER,
                weight DECIMAL(6,2),
                calories INTEGER DEFAULT 0,
                notes TEXT,
                workout_date DATE DEFAULT CURRENT_DATE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Workouts table created');
        
        // Create food_intake table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS food_intake (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                food_name VARCHAR(200) NOT NULL,
                calories INTEGER NOT NULL,
                quantity DECIMAL(6,2) DEFAULT 1,
                unit VARCHAR(20) DEFAULT 'serving',
                meal_type VARCHAR(20) DEFAULT 'other',
                intake_date DATE DEFAULT CURRENT_DATE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Food intake table created');
        
        // Insert user if not exists
        const userResult = await pool.query(`
            INSERT INTO users (username, name, email, password) 
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (email) DO NOTHING
            RETURNING id
        `, ['diksha', 'Diksha', 'ndiksha382@gmail.com', '2325@diksha']);
        
        if (userResult.rows.length > 0) {
            console.log('✅ User created with ID:', userResult.rows[0].id);
        } else {
            // Get existing user ID
            const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', ['ndiksha382@gmail.com']);
            console.log('✅ User already exists with ID:', existingUser.rows[0].id);
        }
        
        // Check all tables
        const tablesResult = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('📋 All tables:', tablesResult.rows.map(row => row.table_name));
        
        console.log('🎉 Database setup complete!');
        
    } catch (error) {
        console.error('❌ Database setup failed:', error);
    } finally {
        await pool.end();
    }
}

setupDatabase();
