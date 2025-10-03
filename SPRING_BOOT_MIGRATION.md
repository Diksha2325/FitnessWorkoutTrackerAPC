# 🚀 Fitness Tracker - Spring Boot Migration Guide

## 📋 Overview
This document outlines the complete migration from JSP/Servlets with JDBC to a modern Spring Boot application with JPA/Hibernate and PostgreSQL.

## 🏗️ Architecture Changes

### **Before (JSP/Servlets + JDBC)**
```
├── Servlets (HttpServlet)
├── JSP Pages
├── Raw JDBC connections
├── Manual session management
└── MySQL database
```

### **After (Spring Boot + JPA)**
```
├── REST Controllers (@RestController)
├── Service Layer (@Service)
├── JPA Entities (@Entity)
├── JPA Repositories (JpaRepository)
├── Spring Security + JWT
├── PostgreSQL database
└── Static HTML/CSS/JS frontend
```

## 📦 New Package Structure

```
com.fitness.tracker/
├── FitnessTrackerApplication.java     # Main Spring Boot class
├── config/
│   └── WebSecurityConfig.java         # Security configuration
├── controller/
│   ├── AuthController.java            # Authentication endpoints
│   ├── DashboardController.java       # Dashboard API
│   ├── ActivityController.java        # Activity CRUD operations
│   └── WebController.java             # Static page routing
├── dto/
│   ├── LoginRequest.java              # Request DTOs
│   ├── JwtResponse.java               # Response DTOs
│   └── DashboardResponse.java         # Dashboard data structure
├── model/
│   ├── User.java                      # JPA Entity
│   ├── Activity.java                  # JPA Entity
│   ├── Goal.java                      # JPA Entity
│   └── Workout.java                   # JPA Entity
├── repository/
│   ├── UserRepository.java            # JPA Repository
│   ├── ActivityRepository.java        # JPA Repository
│   ├── GoalRepository.java            # JPA Repository
│   └── WorkoutRepository.java         # JPA Repository
├── security/
│   ├── JwtUtils.java                  # JWT token utilities
│   └── AuthTokenFilter.java          # JWT authentication filter
└── service/
    ├── UserService.java               # Business logic
    ├── ActivityService.java           # Business logic
    └── DashboardService.java          # Dashboard data aggregation
```

## 🗄️ Database Migration

### **1. PostgreSQL Setup**
```sql
-- Create database
CREATE DATABASE fitness_tracker;

-- Create user (optional)
CREATE USER fitness_user WITH PASSWORD 'fitness_password';
GRANT ALL PRIVILEGES ON DATABASE fitness_tracker TO fitness_user;
```

### **2. Schema Migration**
The application uses `spring.jpa.hibernate.ddl-auto=update` which will automatically create tables based on JPA entities.

**Tables created:**
- `users` - User accounts with authentication
- `activities` - Physical activities tracking
- `goals` - Fitness goals management
- `workouts` - Structured workout sessions

### **3. Data Migration Script**
If you have existing data in MySQL, create a migration script:

```sql
-- Example migration from MySQL to PostgreSQL
-- Export from MySQL:
SELECT id, username, name, email, password, age, weight, height, created_at, updated_at
FROM users;

-- Import to PostgreSQL:
INSERT INTO users (id, username, name, email, password, age, weight, height, created_at, updated_at)
VALUES (...);
```

## 🔧 Configuration

### **application.properties**
```properties
# PostgreSQL Database
spring.datasource.url=jdbc:postgresql://localhost:5432/fitness_tracker
spring.datasource.username=postgres
spring.datasource.password=postgres

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# JWT Security
jwt.secret=bXlTZWNyZXRLZXlGb3JKV1RBdXRoZW50aWNhdGlvbkFuZFNlY3VyaXR5UHVycG9zZXM=
jwt.expiration=86400000

# Server
server.port=8080
```

## 🔐 Authentication Changes

### **Before: Session-based**
```java
HttpSession session = request.getSession();
session.setAttribute("user", user);
```

### **After: JWT-based**
```java
// Login endpoint returns JWT token
POST /api/auth/signin
{
  "usernameOrEmail": "user@example.com",
  "password": "password"
}

// Response
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "type": "Bearer",
  "id": 1,
  "username": "user",
  "email": "user@example.com"
}
```

## 🌐 API Endpoints

### **Authentication**
- `POST /api/auth/signin` - User login
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - Simple login (compatibility)

### **Dashboard**
- `GET /api/dashboard` - Get dashboard data
- `GET /api/dashboard/user/{userId}` - Get dashboard by user ID
- `GET /api/dashboard/stats` - Get user statistics

### **Activities**
- `GET /api/activities` - Get all user activities
- `POST /api/activities` - Create new activity
- `GET /api/activities/{id}` - Get specific activity
- `PUT /api/activities/{id}` - Update activity
- `DELETE /api/activities/{id}` - Delete activity
- `GET /api/activities/stats` - Get activity statistics

### **Static Pages**
- `/` - Redirects to dashboard
- `/login` - Login page
- `/dashboard` - Dashboard page
- `/activities` - Activities page
- `/calories` - Calories page
- `/goals` - Goals page
- `/profile` - Profile page

## 🚀 Running the Application

### **1. Prerequisites**
- Java 17+
- Maven 3.6+
- PostgreSQL 12+

### **2. Database Setup**
```bash
# Start PostgreSQL
sudo service postgresql start

# Create database
createdb fitness_tracker
```

### **3. Build and Run**
```bash
# Clean and compile
mvn clean compile

# Run the application
mvn spring-boot:run

# Or build JAR and run
mvn clean package
java -jar target/fitness-tracker.jar
```

### **4. Access the Application**
- **Web Interface:** http://localhost:8080
- **API Base:** http://localhost:8080/api
- **Health Check:** http://localhost:8080/actuator/health

## 🔄 Frontend Integration

### **Existing HTML Pages**
The existing HTML pages in `/public/` have been moved to `/src/main/resources/static/` and will continue to work.

### **API Integration**
Update your JavaScript to use the new REST endpoints:

```javascript
// Old JDBC approach
fetch('/servlet/login', { ... })

// New Spring Boot approach
fetch('/api/auth/signin', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    usernameOrEmail: email,
    password: password
  })
})
.then(response => response.json())
.then(data => {
  if (data.token) {
    localStorage.setItem('token', data.token);
    // Redirect to dashboard
  }
});
```

### **Dashboard Data Loading**
```javascript
// Load dashboard data
fetch('/api/dashboard', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  }
})
.then(response => response.json())
.then(data => {
  // Update UI with data.userStats, data.recentActivities, etc.
});
```

## 🧪 Testing

### **1. Test Login**
```bash
curl -X POST http://localhost:8080/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"test@example.com","password":"password"}'
```

### **2. Test Dashboard (with JWT)**
```bash
curl -X GET http://localhost:8080/api/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **3. Test Activity Creation**
```bash
curl -X POST http://localhost:8080/api/activities \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"type":"running","duration":30,"calories":300}'
```

## 🔧 Troubleshooting

### **Common Issues**

1. **Database Connection Failed**
   - Check PostgreSQL is running
   - Verify database credentials in application.properties
   - Ensure database exists

2. **JWT Token Issues**
   - Check JWT secret is Base64 encoded
   - Verify token expiration time
   - Ensure proper Authorization header format

3. **CORS Issues**
   - Check WebSecurityConfig CORS configuration
   - Verify allowed origins and methods

4. **Static Resources Not Loading**
   - Ensure files are in `/src/main/resources/static/`
   - Check Spring Security permits static resources

### **Logs to Check**
```bash
# Application logs
tail -f logs/spring.log

# Database queries
# Enable with: logging.level.org.hibernate.SQL=DEBUG
```

## 📈 Performance Improvements

### **JPA Optimizations**
- Use `@Transactional(readOnly = true)` for read operations
- Implement proper fetch strategies (`LAZY` vs `EAGER`)
- Use `@Query` for complex queries
- Enable second-level cache if needed

### **Security Enhancements**
- JWT token refresh mechanism
- Role-based access control
- Password encryption with BCrypt
- HTTPS in production

## 🎯 Next Steps

1. **Replace Frontend with React** (as planned)
2. **Add comprehensive testing** (Unit + Integration)
3. **Implement caching** (Redis)
4. **Add monitoring** (Micrometer + Prometheus)
5. **Containerization** (Docker)
6. **CI/CD Pipeline** (GitHub Actions)

## 📝 Migration Checklist

- ✅ **Maven Dependencies** - Spring Boot, JPA, PostgreSQL, Security, JWT
- ✅ **Application Structure** - Proper package organization
- ✅ **JPA Entities** - User, Activity, Goal, Workout
- ✅ **JPA Repositories** - CRUD operations with custom queries
- ✅ **Service Layer** - Business logic separation
- ✅ **REST Controllers** - API endpoints
- ✅ **Spring Security** - JWT authentication
- ✅ **Database Configuration** - PostgreSQL connection
- ✅ **Static Resources** - HTML/CSS/JS serving
- ✅ **CORS Configuration** - Frontend compatibility

Your Spring Boot migration is complete! 🎉
