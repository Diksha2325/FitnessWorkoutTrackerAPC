-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    age INTEGER,
    weight DOUBLE PRECISION,
    height DOUBLE PRECISION
);

-- Activities table
CREATE TABLE activities (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    duration INTEGER NOT NULL,
    distance DOUBLE PRECISION,
    calories DOUBLE PRECISION,
    activity_date TIMESTAMP NOT NULL
);

-- Goals table
CREATE TABLE goals (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    target DOUBLE PRECISION NOT NULL,
    achieved BOOLEAN NOT NULL DEFAULT FALSE,
    start_date DATE NOT NULL,
    target_date DATE
);

-- Indexes for better performance
CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_activities_activity_date ON activities(activity_date);
CREATE INDEX idx_goals_user_id ON goals(user_id);
CREATE INDEX idx_goals_achieved ON goals(achieved);