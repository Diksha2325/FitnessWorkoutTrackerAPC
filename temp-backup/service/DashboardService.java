package com.fitness.tracker.service;

import com.fitness.tracker.dto.DashboardResponse;
import com.fitness.tracker.model.Activity;
import com.fitness.tracker.model.Goal;
import com.fitness.tracker.model.User;
import com.fitness.tracker.model.Workout;
import com.fitness.tracker.repository.ActivityRepository;
import com.fitness.tracker.repository.GoalRepository;
import com.fitness.tracker.repository.WorkoutRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    
    @Autowired
    private ActivityRepository activityRepository;
    
    @Autowired
    private GoalRepository goalRepository;
    
    @Autowired
    private WorkoutRepository workoutRepository;
    
    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    
    public DashboardResponse getDashboardData(User user) {
        // Get user statistics
        DashboardResponse.UserStats userStats = getUserStats(user.getId());
        
        // Get recent activities (last 10)
        List<DashboardResponse.RecentActivity> recentActivities = getRecentActivities(user.getId());
        
        // Get active goals
        List<DashboardResponse.ActiveGoal> activeGoals = getActiveGoals(user.getId());
        
        // Get recent workouts (last 5)
        List<DashboardResponse.RecentWorkout> recentWorkouts = getRecentWorkouts(user.getId());
        
        return new DashboardResponse(userStats, recentActivities, activeGoals, recentWorkouts);
    }
    
    private DashboardResponse.UserStats getUserStats(Long userId) {
        DashboardResponse.UserStats stats = new DashboardResponse.UserStats();
        
        // Activity stats
        stats.setTotalActivities(activityRepository.countActivitiesByUser(userId));
        Integer totalCalories = activityRepository.getTotalCaloriesBurnedByUser(userId);
        stats.setTotalCaloriesBurned(totalCalories != null ? totalCalories : 0);
        
        // Goal stats
        stats.setTotalGoals(goalRepository.countGoalsByUser(userId));
        stats.setCompletedGoals(goalRepository.countGoalsByUserAndStatus(userId, Goal.GoalStatus.COMPLETED));
        Double avgProgress = goalRepository.getAverageProgressByUser(userId);
        stats.setAverageGoalProgress(avgProgress != null ? avgProgress : 0.0);
        
        // Workout stats
        stats.setTotalWorkouts(workoutRepository.countWorkoutsByUser(userId));
        Integer totalWorkoutTime = workoutRepository.getTotalWorkoutTimeByUser(userId);
        stats.setTotalWorkoutTime(totalWorkoutTime != null ? totalWorkoutTime : 0);
        
        return stats;
    }
    
    private List<DashboardResponse.RecentActivity> getRecentActivities(Long userId) {
        LocalDateTime oneWeekAgo = LocalDateTime.now().minusDays(7);
        List<Activity> activities = activityRepository.findRecentActivitiesByUser(userId, oneWeekAgo);
        
        return activities.stream()
                .limit(10)
                .map(activity -> {
                    DashboardResponse.RecentActivity recentActivity = new DashboardResponse.RecentActivity();
                    recentActivity.setId(activity.getId());
                    recentActivity.setType(activity.getType());
                    recentActivity.setDuration(activity.getDuration());
                    recentActivity.setCalories(activity.getCalories());
                    recentActivity.setActivityDate(activity.getActivityDate().format(dateFormatter));
                    return recentActivity;
                })
                .collect(Collectors.toList());
    }
    
    private List<DashboardResponse.ActiveGoal> getActiveGoals(Long userId) {
        List<Goal> goals = goalRepository.findActiveGoalsByUser(userId);
        
        return goals.stream()
                .limit(5)
                .map(goal -> {
                    DashboardResponse.ActiveGoal activeGoal = new DashboardResponse.ActiveGoal();
                    activeGoal.setId(goal.getId());
                    activeGoal.setTitle(goal.getTitle());
                    activeGoal.setType(goal.getType());
                    activeGoal.setTargetValue(goal.getTargetValue());
                    activeGoal.setCurrentValue(goal.getCurrentValue());
                    activeGoal.setUnit(goal.getUnit());
                    activeGoal.setProgressPercentage(goal.getProgressPercentage());
                    return activeGoal;
                })
                .collect(Collectors.toList());
    }
    
    private List<DashboardResponse.RecentWorkout> getRecentWorkouts(Long userId) {
        LocalDateTime oneWeekAgo = LocalDateTime.now().minusDays(7);
        List<Workout> workouts = workoutRepository.findRecentWorkoutsByUser(userId, oneWeekAgo);
        
        return workouts.stream()
                .limit(5)
                .map(workout -> {
                    DashboardResponse.RecentWorkout recentWorkout = new DashboardResponse.RecentWorkout();
                    recentWorkout.setId(workout.getId());
                    recentWorkout.setName(workout.getName());
                    recentWorkout.setType(workout.getType());
                    recentWorkout.setDuration(workout.getDuration());
                    recentWorkout.setCaloriesBurned(workout.getCaloriesBurned());
                    recentWorkout.setWorkoutDate(workout.getWorkoutDate().format(dateFormatter));
                    return recentWorkout;
                })
                .collect(Collectors.toList());
    }
}
