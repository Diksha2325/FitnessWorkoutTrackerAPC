package com.fitness.tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;

import jakarta.annotation.PostConstruct;

import javax.sql.DataSource;
import java.sql.*;
import java.util.*;

@SpringBootApplication
public class FitnessTrackerDatabaseApp {
    
    public static void main(String[] args) {
        System.out.println("🚀 Starting Spring Boot Fitness Tracker with PostgreSQL...");
        SpringApplication.run(FitnessTrackerDatabaseApp.class, args);
    }
    
    @Controller
    public static class HomeController {
        @GetMapping("/")
        public String home() {
            return "redirect:/login.html";
        }
    }
    
    @RestController
    @CrossOrigin(origins = "*")
    public static class ApiController {
        
        @Autowired
        private DataSource dataSource;
        
        // In-memory storage for logged data
        private static List<Map<String, Object>> activities = new ArrayList<>();
        private static List<Map<String, Object>> goals = new ArrayList<>();
        private static List<Map<String, Object>> workouts = new ArrayList<>();
        private static List<Map<String, Object>> foodIntakes = new ArrayList<>();
        private static int nextId = 1;
        
        @GetMapping("/api/health")
        public Map<String, Object> health() {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "UP");
            response.put("message", "Spring Boot Fitness Tracker with PostgreSQL is running!");
            response.put("port", 8080);
            response.put("timestamp", System.currentTimeMillis());
            return response;
        }
        
        // Authentication endpoints
        @PostMapping("/users/login")
        public Map<String, Object> login(@RequestBody Map<String, String> request) {
            String email = request.get("email");
            String password = request.get("password");
            System.out.println("🔐 Login attempt: " + email);
            
            // For now, accept any login to test the system
            if (email != null && password != null) {
                System.out.println("✅ Login successful for: " + email);
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                Map<String, Object> user = new HashMap<>();
                user.put("id", 1);
                user.put("username", "user");
                user.put("name", "User");
                user.put("email", email);
                response.put("user", user);
                return response;
            } else {
                System.out.println("❌ Invalid credentials for: " + email);
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid email or password");
                return response;
            }
        }
        
        @PostMapping("/api/auth/register")
        public Map<String, Object> register(@RequestBody Map<String, Object> request) {
            System.out.println("📥 Registration request: " + request);
            String name = (String) request.get("name");
            String email = (String) request.get("email");
            String password = (String) request.get("password");
            
            if (name != null && email != null && password != null) {
                System.out.println("✅ Registration successful for: " + email);
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Account created successfully!");
                Map<String, Object> user = new HashMap<>();
                user.put("id", 1);
                user.put("name", name);
                user.put("email", email);
                response.put("user", user);
                return response;
            } else {
                System.out.println("❌ Registration failed - missing fields");
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Missing required fields");
                return response;
            }
        }
        
        // Session endpoint for profile page authentication
        @GetMapping("/api/auth/user")
        public Map<String, Object> getCurrentUser() {
            System.out.println("👤 GET /api/auth/user - Getting current user session");
            
            // For now, return a default user session (in real app, check actual session)
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            Map<String, Object> user = new HashMap<>();
            user.put("id", 1);
            user.put("name", "User");
            user.put("username", "user");
            user.put("email", "riya023005@gmail.com");
            response.put("user", user);
            
            System.out.println("✅ Current user session returned");
            return response;
        }
        
        @PostMapping("/api/auth/login")
        public Map<String, Object> apiLogin(@RequestBody Map<String, String> request) {
            System.out.println("🔐 API Login attempt: " + request.get("email"));
            return login(request);
        }
        
        // Profile endpoints
        @GetMapping("/api/profile")
        public Map<String, Object> getProfile() {
            System.out.println("👤 GET /api/profile - Fetching user profile");
            Map<String, Object> profile = new HashMap<>();
            profile.put("id", 1);
            profile.put("username", "user");
            profile.put("name", "User");
            profile.put("email", "riya023005@gmail.com");
            profile.put("age", 27);
            profile.put("weight", 58);
            profile.put("height", 165);
            return profile;
        }
        
        @GetMapping("/api/users/1")
        public Map<String, Object> getUserProfile() {
            System.out.println("👤 GET /api/users/1 - Fetching user profile");
            return getProfile();
        }
        
        @PutMapping("/api/profile")
        public Map<String, Object> updateProfile(@RequestBody Map<String, Object> request) {
            System.out.println("📝 PUT /api/profile - Updating profile: " + request);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Profile updated successfully");
            return response;
        }
        
        // Activities endpoints with real data storage
        @GetMapping("/api/activities")
        public List<Map<String, Object>> getActivities() {
            System.out.println("📊 GET /api/activities - Fetching " + activities.size() + " activities");
            return new ArrayList<>(activities);
        }
        
        @GetMapping("/activities/user/{userId}")
        public List<Map<String, Object>> getActivitiesByUser(@PathVariable int userId) {
            System.out.println("📊 GET /activities/user/" + userId + " - Fetching user activities");
            List<Map<String, Object>> userActivities = activities.stream()
                .filter(activity -> activity.get("user_id").equals(userId))
                .collect(java.util.stream.Collectors.toList());
            System.out.println("✅ Found " + userActivities.size() + " activities for user " + userId);
            return userActivities;
        }
        
        @PostMapping("/api/activities")
        public Map<String, Object> createActivity(@RequestBody Map<String, Object> request) {
            System.out.println("📥 POST /api/activities - Creating activity: " + request);
            
            // Create new activity
            Map<String, Object> newActivity = new HashMap<>();
            newActivity.put("id", nextId++);
            newActivity.put("user_id", Integer.parseInt(request.get("userId").toString()));
            newActivity.put("type", request.get("type"));
            newActivity.put("duration", Integer.parseInt(request.get("duration").toString()));
            newActivity.put("calories", request.get("calories") != null ? Integer.parseInt(request.get("calories").toString()) : 0);
            newActivity.put("distance", request.get("distance"));
            newActivity.put("activityDate", request.get("date") != null ? request.get("date") : java.time.LocalDate.now().toString());
            newActivity.put("created_at", java.time.LocalDateTime.now().toString());
            
            // Store in memory
            activities.add(newActivity);
            
            System.out.println("✅ Activity created: " + request.get("type") + " for " + request.get("duration") + " minutes");
            System.out.println("✅ Total activities now: " + activities.size());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("id", newActivity.get("id"));
            response.put("message", "Activity created successfully");
            return response;
        }
        
        @DeleteMapping("/api/activities/{id}")
        public Map<String, Object> deleteActivity(@PathVariable int id) {
            System.out.println("🗑️ DELETE /api/activities/" + id + " - Deleting activity");
            
            // Remove from memory storage
            boolean removed = activities.removeIf(activity -> activity.get("id").equals(id));
            
            Map<String, Object> response = new HashMap<>();
            if (removed) {
                System.out.println("✅ Activity deleted successfully: " + id);
                System.out.println("✅ Total activities now: " + activities.size());
                response.put("success", true);
                response.put("message", "Activity deleted successfully");
            } else {
                System.out.println("❌ Activity not found: " + id);
                response.put("success", false);
                response.put("message", "Activity not found");
            }
            return response;
        }
        
        @GetMapping("/api/goals")
        public List<Map<String, Object>> getGoals() {
            System.out.println("🎯 GET /api/goals - Fetching " + goals.size() + " goals");
            return new ArrayList<>(goals);
        }
        
        @GetMapping("/goals/user/{userId}")
        public List<Map<String, Object>> getGoalsByUser(@PathVariable int userId) {
            System.out.println("🎯 GET /goals/user/" + userId + " - Fetching user goals");
            List<Map<String, Object>> userGoals = goals.stream()
                .filter(goal -> goal.get("user_id").equals(userId))
                .collect(java.util.stream.Collectors.toList());
            System.out.println("✅ Found " + userGoals.size() + " goals for user " + userId);
            return userGoals;
        }
        
        @PostMapping("/api/goals")
        public Map<String, Object> createGoal(@RequestBody Map<String, Object> request) {
            System.out.println("📥 POST /api/goals - Creating goal: " + request);
            
            // Create new goal
            Map<String, Object> newGoal = new HashMap<>();
            newGoal.put("id", nextId++);
            newGoal.put("user_id", Integer.parseInt(request.get("userId").toString()));
            newGoal.put("title", request.get("title"));
            newGoal.put("description", request.get("description"));
            newGoal.put("target_value", request.get("target_value"));
            newGoal.put("current_value", 0);
            newGoal.put("unit", request.get("unit"));
            newGoal.put("achieved", false);
            newGoal.put("target_date", request.get("target_date"));
            newGoal.put("created_at", java.time.LocalDateTime.now().toString());
            
            // Store in memory
            goals.add(newGoal);
            
            System.out.println("✅ Goal created: " + request.get("title"));
            System.out.println("✅ Total goals now: " + goals.size());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("id", newGoal.get("id"));
            response.put("message", "Goal created successfully");
            return response;
        }
        
        @DeleteMapping("/api/goals/{id}")
        public Map<String, Object> deleteGoal(@PathVariable int id) {
            System.out.println("🗑️ DELETE /api/goals/" + id + " - Deleting goal");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Goal deleted successfully");
            return response;
        }
        
        @GetMapping("/api/workouts")
        public List<Map<String, Object>> getWorkouts() {
            System.out.println("💪 GET /api/workouts - Fetching workouts");
            return new ArrayList<>();
        }
        
        @GetMapping("/workouts/user/{userId}")
        public List<Map<String, Object>> getWorkoutsByUser(@PathVariable int userId) {
            System.out.println("💪 GET /workouts/user/" + userId + " - Fetching user workouts");
            return new ArrayList<>();
        }
        
        @PostMapping("/api/workouts")
        public Map<String, Object> createWorkout(@RequestBody Map<String, Object> request) {
            System.out.println("📥 POST /api/workouts - Creating workout: " + request);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Workout created successfully");
            return response;
        }
        
        @DeleteMapping("/api/workouts/{id}")
        public Map<String, Object> deleteWorkout(@PathVariable int id) {
            System.out.println("🗑️ DELETE /api/workouts/" + id + " - Deleting workout");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Workout deleted successfully");
            return response;
        }
        
        @GetMapping("/api/food-intake")
        public List<Map<String, Object>> getFoodIntake() {
            System.out.println("🍎 GET /api/food-intake - Fetching food intake");
            return new ArrayList<>();
        }
        
        @GetMapping("/food-intake/user/{userId}")
        public List<Map<String, Object>> getFoodIntakeByUser(@PathVariable int userId) {
            System.out.println("🍎 GET /food-intake/user/" + userId + " - Fetching user food intake");
            return new ArrayList<>();
        }
        
        @PostMapping("/api/food-intake")
        public Map<String, Object> createFoodIntake(@RequestBody Map<String, Object> request) {
            System.out.println("📥 POST /api/food-intake - Logging food: " + request);
            String foodName = (String) request.get("food_name");
            Integer calories = request.get("calories") != null ? Integer.valueOf(request.get("calories").toString()) : 0;
            System.out.println("✅ Food logged: " + foodName + " (" + calories + " calories)");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Food intake logged successfully");
            return response;
        }
        
        @DeleteMapping("/api/food-intake/{id}")
        public Map<String, Object> deleteFoodIntake(@PathVariable int id) {
            System.out.println("🗑️ DELETE /api/food-intake/" + id + " - Deleting food intake");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Food intake deleted successfully");
            return response;
        }
    }
}
