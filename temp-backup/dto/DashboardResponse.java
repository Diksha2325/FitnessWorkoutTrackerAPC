package com.fitness.tracker.dto;

import java.util.List;
import java.util.Map;

public class DashboardResponse {
    
    private UserStats userStats;
    private List<RecentActivity> recentActivities;
    private List<ActiveGoal> activeGoals;
    private List<RecentWorkout> recentWorkouts;
    
    // Constructors
    public DashboardResponse() {}
    
    public DashboardResponse(UserStats userStats, List<RecentActivity> recentActivities, 
                           List<ActiveGoal> activeGoals, List<RecentWorkout> recentWorkouts) {
        this.userStats = userStats;
        this.recentActivities = recentActivities;
        this.activeGoals = activeGoals;
        this.recentWorkouts = recentWorkouts;
    }
    
    // Inner classes for structured data
    public static class UserStats {
        private Long totalActivities;
        private Integer totalCaloriesBurned;
        private Long totalGoals;
        private Long completedGoals;
        private Long totalWorkouts;
        private Integer totalWorkoutTime;
        private Double averageGoalProgress;
        
        // Constructors
        public UserStats() {}
        
        // Getters and Setters
        public Long getTotalActivities() { return totalActivities; }
        public void setTotalActivities(Long totalActivities) { this.totalActivities = totalActivities; }
        
        public Integer getTotalCaloriesBurned() { return totalCaloriesBurned; }
        public void setTotalCaloriesBurned(Integer totalCaloriesBurned) { this.totalCaloriesBurned = totalCaloriesBurned; }
        
        public Long getTotalGoals() { return totalGoals; }
        public void setTotalGoals(Long totalGoals) { this.totalGoals = totalGoals; }
        
        public Long getCompletedGoals() { return completedGoals; }
        public void setCompletedGoals(Long completedGoals) { this.completedGoals = completedGoals; }
        
        public Long getTotalWorkouts() { return totalWorkouts; }
        public void setTotalWorkouts(Long totalWorkouts) { this.totalWorkouts = totalWorkouts; }
        
        public Integer getTotalWorkoutTime() { return totalWorkoutTime; }
        public void setTotalWorkoutTime(Integer totalWorkoutTime) { this.totalWorkoutTime = totalWorkoutTime; }
        
        public Double getAverageGoalProgress() { return averageGoalProgress; }
        public void setAverageGoalProgress(Double averageGoalProgress) { this.averageGoalProgress = averageGoalProgress; }
    }
    
    public static class RecentActivity {
        private Long id;
        private String type;
        private Integer duration;
        private Integer calories;
        private String activityDate;
        
        // Constructors and getters/setters
        public RecentActivity() {}
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }
        
        public Integer getCalories() { return calories; }
        public void setCalories(Integer calories) { this.calories = calories; }
        
        public String getActivityDate() { return activityDate; }
        public void setActivityDate(String activityDate) { this.activityDate = activityDate; }
    }
    
    public static class ActiveGoal {
        private Long id;
        private String title;
        private String type;
        private Double targetValue;
        private Double currentValue;
        private String unit;
        private Double progressPercentage;
        
        // Constructors and getters/setters
        public ActiveGoal() {}
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public Double getTargetValue() { return targetValue; }
        public void setTargetValue(Double targetValue) { this.targetValue = targetValue; }
        
        public Double getCurrentValue() { return currentValue; }
        public void setCurrentValue(Double currentValue) { this.currentValue = currentValue; }
        
        public String getUnit() { return unit; }
        public void setUnit(String unit) { this.unit = unit; }
        
        public Double getProgressPercentage() { return progressPercentage; }
        public void setProgressPercentage(Double progressPercentage) { this.progressPercentage = progressPercentage; }
    }
    
    public static class RecentWorkout {
        private Long id;
        private String name;
        private String type;
        private Integer duration;
        private Integer caloriesBurned;
        private String workoutDate;
        
        // Constructors and getters/setters
        public RecentWorkout() {}
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }
        
        public Integer getCaloriesBurned() { return caloriesBurned; }
        public void setCaloriesBurned(Integer caloriesBurned) { this.caloriesBurned = caloriesBurned; }
        
        public String getWorkoutDate() { return workoutDate; }
        public void setWorkoutDate(String workoutDate) { this.workoutDate = workoutDate; }
    }
    
    // Main class getters and setters
    public UserStats getUserStats() { return userStats; }
    public void setUserStats(UserStats userStats) { this.userStats = userStats; }
    
    public List<RecentActivity> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<RecentActivity> recentActivities) { this.recentActivities = recentActivities; }
    
    public List<ActiveGoal> getActiveGoals() { return activeGoals; }
    public void setActiveGoals(List<ActiveGoal> activeGoals) { this.activeGoals = activeGoals; }
    
    public List<RecentWorkout> getRecentWorkouts() { return recentWorkouts; }
    public void setRecentWorkouts(List<RecentWorkout> recentWorkouts) { this.recentWorkouts = recentWorkouts; }
}
