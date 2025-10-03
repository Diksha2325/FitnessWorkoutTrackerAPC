const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();
const app = express();
const PORT = 8080;

console.log('🚀 Starting Fitness Tracker Server with Database...');

// Database connection
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '2325',
    database: process.env.DB_NAME || 'FitnessTracker',
    port: process.env.DB_PORT || 5432
});

// Test database connection and check tables
pool.on('connect', async () => {
    console.log('✅ Connected to PostgreSQL database');
    
    try {
        // Check what tables exist
        const tablesQuery = `
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `;
        const result = await pool.query(tablesQuery);
        console.log('📋 Existing tables:', result.rows.map(row => row.table_name));
        
        // Check if users table exists
        const userTableExists = result.rows.some(row => row.table_name === 'users');
        if (!userTableExists) {
            console.log('⚠️ Users table does not exist. Creating it...');
            await createUsersTable();
        }
    } catch (error) {
        console.error('❌ Error checking tables:', error);
    }
});

pool.on('error', (err) => {
    console.error('❌ Database connection error:', err);
});

// Create all necessary tables
async function createTables() {
    try {
        // Users table
        const createUsersTable = `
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
        `;
        
        // Activities table
        const createActivitiesTable = `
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
        `;
        
        // Goals table
        const createGoalsTable = `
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
        `;
        
        // Workouts table
        const createWorkoutsTable = `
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
        `;
        
        // Create all tables
        await pool.query(createUsersTable);
        console.log('✅ Users table created');
        
        await pool.query(createActivitiesTable);
        console.log('✅ Activities table created');
        
        await pool.query(createGoalsTable);
        console.log('✅ Goals table created');
        
        await pool.query(createWorkoutsTable);
        console.log('✅ Workouts table created');
        
        // Insert your user data
        const insertUserQuery = `
            INSERT INTO users (username, name, email, password) 
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (email) DO NOTHING
            RETURNING id
        `;
        
        const userResult = await pool.query(insertUserQuery, [
            'diksha',
            'Diksha',
            'ndiksha382@gmail.com',
            '2325@diksha'
        ]);
        
        console.log('✅ User added to database: ndiksha382@gmail.com');
        
        // Add some sample data for your user
        if (userResult.rows.length > 0) {
            const userId = userResult.rows[0].id;
            
            // Sample activities
            const sampleActivities = [
                { type: 'Running', duration: 30, calories: 350, distance: 5.2 },
                { type: 'Cycling', duration: 45, calories: 400, distance: 12.8 },
                { type: 'Swimming', duration: 25, calories: 200, distance: 1.2 }
            ];
            
            for (const activity of sampleActivities) {
                await pool.query(
                    'INSERT INTO activities (user_id, type, duration, calories, distance) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING',
                    [userId, activity.type, activity.duration, activity.calories, activity.distance]
                );
            }
            
            // Sample goals
            const sampleGoals = [
                { title: 'Run 10km', target_value: 10, unit: 'km', achieved: false },
                { title: 'Lose 5kg', target_value: 5, unit: 'kg', achieved: true },
                { title: 'Gym 3x/week', target_value: 3, unit: 'times/week', achieved: false }
            ];
            
            for (const goal of sampleGoals) {
                await pool.query(
                    'INSERT INTO goals (user_id, title, target_value, unit, achieved) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING',
                    [userId, goal.title, goal.target_value, goal.unit, goal.achieved]
                );
            }
            
            console.log('✅ Sample data added for user');
        }
    } catch (error) {
        console.error('❌ Error creating tables:', error);
    }
}

// Middleware
app.use(cors({
    origin: ['http://localhost:8080', 'http://127.0.0.1:8080', 'http://127.0.0.1:53159'],
    credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Debug middleware to log all requests
app.use((req, res, next) => {
    console.log(`🌐 ${req.method} ${req.path} - Origin: ${req.get('Origin') || 'none'}`);
    if (req.method === 'POST') {
        console.log('📤 Request body:', req.body);
    }
    next();
});

// Add specific logging for login attempts
app.use('/api/auth/login', (req, res, next) => {
    console.log('🔐 API Auth login endpoint hit');
    next();
});

app.use('/users/login', (req, res, next) => {
    console.log('🔐 Users login endpoint hit');
    next();
});

// Main routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoints for dashboard - connected to database
app.get('/api/activities', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, user_id, type, duration, calories, distance, 
                   activity_date as "activityDate", created_at 
            FROM activities 
            ORDER BY activity_date DESC, created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching activities:', error);
        res.status(500).json({ error: 'Failed to fetch activities' });
    }
});

app.get('/activities/user/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const result = await pool.query(`
            SELECT id, user_id, type, duration, calories, distance, 
                   activity_date as "activityDate", created_at 
            FROM activities 
            WHERE user_id = $1 
            ORDER BY activity_date DESC, created_at DESC
        `, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching user activities:', error);
        res.status(500).json({ error: 'Failed to fetch user activities' });
    }
});

app.get('/api/goals', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, user_id, title, description, target_value, 
                   current_value, unit, achieved, target_date, created_at 
            FROM goals 
            ORDER BY created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching goals:', error);
        res.status(500).json({ error: 'Failed to fetch goals' });
    }
});

app.get('/goals/user/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const result = await pool.query(`
            SELECT id, user_id, title, description, target_value, 
                   current_value, unit, achieved, target_date, created_at 
            FROM goals 
            WHERE user_id = $1 
            ORDER BY created_at DESC
        `, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching user goals:', error);
        res.status(500).json({ error: 'Failed to fetch user goals' });
    }
});

// Workouts endpoints
app.get('/api/workouts', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, user_id, name, type, sets, reps, weight, 
                   calories, notes, workout_date, created_at 
            FROM workouts 
            ORDER BY workout_date DESC, created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching workouts:', error);
        res.status(500).json({ error: 'Failed to fetch workouts' });
    }
});

app.get('/workouts/user/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const result = await pool.query(`
            SELECT id, user_id, name, type, sets, reps, weight, 
                   calories, notes, workout_date, created_at 
            FROM workouts 
            WHERE user_id = $1 
            ORDER BY workout_date DESC, created_at DESC
        `, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching user workouts:', error);
        res.status(500).json({ error: 'Failed to fetch user workouts' });
    }
});

// Goals endpoints - connected to database
app.post('/api/goals', async (req, res) => {
    try {
        const { userId, title, description, target_value, unit, target_date } = req.body;
        
        const result = await pool.query(`
            INSERT INTO goals (user_id, title, description, target_value, unit, target_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [userId, title, description, target_value, unit, target_date]);
        
        console.log('New goal created:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error creating goal:', error);
        res.status(500).json({ error: 'Failed to create goal' });
    }
});

app.delete('/api/goals/:id', async (req, res) => {
    try {
        const goalId = req.params.id;
        
        const result = await pool.query('DELETE FROM goals WHERE id = $1 RETURNING *', [goalId]);
        
        if (result.rows.length > 0) {
            console.log('Goal deleted:', result.rows[0]);
            res.json({ success: true, message: 'Goal deleted successfully' });
        } else {
            res.status(404).json({ error: 'Goal not found' });
        }
    } catch (error) {
        console.error('Error deleting goal:', error);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
});

// Activities endpoints - connected to database
app.post('/api/activities', async (req, res) => {
    try {
        const { userId, type, duration, calories, distance, date } = req.body;
        
        console.log('📥 Received activity data:', {
            userId, type, duration, calories, distance, date
        });
        
        // Validate required fields
        if (!userId || !type || !duration) {
            console.error('❌ Missing required fields:', { userId, type, duration });
            return res.status(400).json({ error: 'Missing required fields: userId, type, duration' });
        }
        
        // Check if user exists
        const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
        if (userCheck.rows.length === 0) {
            console.error('❌ User not found:', userId);
            return res.status(400).json({ error: 'User not found' });
        }
        
        const result = await pool.query(`
            INSERT INTO activities (user_id, type, duration, calories, distance, activity_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *, activity_date as "activityDate"
        `, [userId, type, duration, calories || 0, distance, date || new Date().toISOString().split('T')[0]]);
        
        console.log('✅ New activity created:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('❌ Error creating activity:', error);
        res.status(500).json({ error: 'Failed to create activity', details: error.message });
    }
});

app.delete('/api/activities/:id', async (req, res) => {
    try {
        const activityId = req.params.id;
        
        const result = await pool.query('DELETE FROM activities WHERE id = $1 RETURNING *', [activityId]);
        
        if (result.rows.length > 0) {
            console.log('Activity deleted:', result.rows[0]);
            res.json({ success: true, message: 'Activity deleted successfully' });
        } else {
            res.status(404).json({ error: 'Activity not found' });
        }
    } catch (error) {
        console.error('Error deleting activity:', error);
        res.status(500).json({ error: 'Failed to delete activity' });
    }
});

// Workouts endpoints - connected to database
app.post('/api/workouts', async (req, res) => {
    try {
        const { userId, name, type, sets, reps, weight, calories, notes, date } = req.body;
        
        const result = await pool.query(`
            INSERT INTO workouts (user_id, name, type, sets, reps, weight, calories, notes, workout_date)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `, [userId, name, type, sets, reps, weight || 0, calories || 0, notes, date || new Date().toISOString().split('T')[0]]);
        
        console.log('New workout created:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error creating workout:', error);
        res.status(500).json({ error: 'Failed to create workout' });
    }
});

app.delete('/api/workouts/:id', async (req, res) => {
    try {
        const workoutId = req.params.id;
        
        const result = await pool.query('DELETE FROM workouts WHERE id = $1 RETURNING *', [workoutId]);
        
        if (result.rows.length > 0) {
            console.log('Workout deleted:', result.rows[0]);
            res.json({ success: true, message: 'Workout deleted successfully' });
        } else {
            res.status(404).json({ error: 'Workout not found' });
        }
    } catch (error) {
        console.error('Error deleting workout:', error);
        res.status(500).json({ error: 'Failed to delete workout' });
    }
});

// Food intake endpoints
app.get('/api/food-intake', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, user_id, food_name, calories, quantity, unit, meal_type, 
                   intake_date, created_at 
            FROM food_intake 
            ORDER BY intake_date DESC, created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching food intake:', error);
        res.status(500).json({ error: 'Failed to fetch food intake' });
    }
});

app.get('/food-intake/user/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const result = await pool.query(`
            SELECT id, user_id, food_name, calories, quantity, unit, meal_type, 
                   intake_date, created_at 
            FROM food_intake 
            WHERE user_id = $1 
            ORDER BY intake_date DESC, created_at DESC
        `, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching user food intake:', error);
        res.status(500).json({ error: 'Failed to fetch user food intake' });
    }
});

app.post('/api/food-intake', async (req, res) => {
    try {
        const { userId, food_name, calories, quantity, unit, meal_type, date } = req.body;
        
        const result = await pool.query(`
            INSERT INTO food_intake (user_id, food_name, calories, quantity, unit, meal_type, intake_date)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `, [userId, food_name, calories, quantity || 1, unit || 'serving', meal_type || 'other', date || new Date().toISOString().split('T')[0]]);
        
        console.log('New food intake logged:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error logging food intake:', error);
        res.status(500).json({ error: 'Failed to log food intake' });
    }
});

app.delete('/api/food-intake/:id', async (req, res) => {
    try {
        const foodId = req.params.id;
        
        const result = await pool.query('DELETE FROM food_intake WHERE id = $1 RETURNING *', [foodId]);
        
        if (result.rows.length > 0) {
            console.log('Food intake deleted:', result.rows[0]);
            res.json({ success: true, message: 'Food intake deleted successfully' });
        } else {
            res.status(404).json({ error: 'Food intake not found' });
        }
    } catch (error) {
        console.error('Error deleting food intake:', error);
        res.status(500).json({ error: 'Failed to delete food intake' });
    }
});

// Login endpoints with database authentication
app.post('/users/login', async (req, res) => {
    const { email, password } = req.body;
    
    console.log('🔐 Login attempt:', { email, password: '***' });
    
    try {
        // Query database for user
        const query = 'SELECT id, username, name, email, password FROM users WHERE email = $1';
        const result = await pool.query(query, [email]);
        
        if (result.rows.length === 0) {
            console.log('❌ User not found:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        const user = result.rows[0];
        console.log('👤 Found user:', { id: user.id, email: user.email, username: user.username });
        
        // Check password (in production, you should use bcrypt to compare hashed passwords)
        if (user.password !== password) {
            console.log('❌ Password mismatch for user:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        console.log('✅ Login successful for user:', email);
        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username || user.name,
                name: user.name || user.username,
                email: user.email
            }
        });
        
    } catch (error) {
        console.error('❌ Database login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login service temporarily unavailable'
        });
    }
});

// Alternative login endpoint (same logic)
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    console.log('🔐 API Auth login attempt:', { email, password: '***' });
    
    try {
        // Query database for user
        const query = 'SELECT id, username, name, email, password FROM users WHERE email = $1';
        const result = await pool.query(query, [email]);
        
        if (result.rows.length === 0) {
            console.log('❌ User not found:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        const user = result.rows[0];
        console.log('👤 Found user:', { id: user.id, email: user.email, username: user.username });
        
        // Check password (in production, you should use bcrypt to compare hashed passwords)
        if (user.password !== password) {
            console.log('❌ Password mismatch for user:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        console.log('✅ Login successful for user:', email);
        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username || user.name,
                name: user.name || user.username,
                email: user.email
            }
        });
        
    } catch (error) {
        console.error('❌ Database login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login service temporarily unavailable'
        });
    }
});

// Test database endpoint
app.get('/test-db', async (req, res) => {
    try {
        // Test connection
        const result = await pool.query('SELECT NOW()');
        console.log('✅ Database test successful');
        
        // Check tables
        const tablesQuery = `
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `;
        const tables = await pool.query(tablesQuery);
        console.log('📋 Tables:', tables.rows.map(row => row.table_name));
        
        // Force create all tables
        console.log('🔧 Force creating all tables...');
        await createTables();
        
        res.json({
            success: true,
            message: 'Database connected and tables created',
            tables: tables.rows.map(row => row.table_name),
            time: result.rows[0].now
        });
    } catch (error) {
        console.error('❌ Database test failed:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Start server
app.listen(PORT, async () => {
    console.log(`✅ Clean Fitness Tracker Server running!`);
    console.log(`🏠 Home: http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard.html`);
    console.log(`🔧 Test DB: http://localhost:${PORT}/test-db`);
    console.log(`🔑 Demo Login: demo@fitness.com / demo123`);
    
    // Test database connection on startup
    try {
        const result = await pool.query('SELECT NOW()');
        console.log('✅ Database connection verified on startup');
        
        // Check and create users table
        const tablesQuery = `
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `;
        const tables = await pool.query(tablesQuery);
        console.log('📋 Existing tables:', tables.rows.map(row => row.table_name));
        
        const userTableExists = tables.rows.some(row => row.table_name === 'users');
        const activitiesTableExists = tables.rows.some(row => row.table_name === 'activities');
        const goalsTableExists = tables.rows.some(row => row.table_name === 'goals');
        const workoutsTableExists = tables.rows.some(row => row.table_name === 'workouts');
        
        if (!userTableExists || !activitiesTableExists || !goalsTableExists || !workoutsTableExists) {
            console.log('⚠️ Some tables missing. Creating all tables...');
            await createTables();
        } else {
            console.log('✅ All tables exist');
        }
    } catch (error) {
        console.error('❌ Database connection failed on startup:', error);
    }
});
