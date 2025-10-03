package com.fitness.tracker.service;

import com.fitness.tracker.model.Activity;
import com.fitness.tracker.model.User;
import com.fitness.tracker.repository.ActivityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class ActivityService {

    @Autowired
    private ActivityRepository activityRepository;

    public Activity saveActivity(Activity activity) {
        return activityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public Optional<Activity> getActivityById(Long id) {
        return activityRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<Activity> getActivitiesByUser(User user) {
        return activityRepository.findByUserOrderByActivityDateDesc(user);
    }

    @Transactional(readOnly = true)
    public List<Activity> getActivitiesByUserId(Long userId) {
        return activityRepository.findByUserIdOrderByActivityDateDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<Activity> getActivitiesByUserAndType(User user, String type) {
        return activityRepository.findByUserAndType(user, type);
    }

    @Transactional(readOnly = true)
    public List<Activity> getActivitiesByUserAndDateRange(User user, LocalDateTime startDate, LocalDateTime endDate) {
        return activityRepository.findByUserAndActivityDateBetween(user, startDate, endDate);
    }

    @Transactional(readOnly = true)
    public List<Activity> getRecentActivitiesByUser(Long userId, LocalDateTime startDate) {
        return activityRepository.findRecentActivitiesByUser(userId, startDate);
    }

    public void deleteActivity(Long id) {
        activityRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getActivityStats(User user) {
        Map<String, Object> stats = new HashMap<>();
        
        Long totalActivities = activityRepository.countActivitiesByUser(user.getId());
        Integer totalCalories = activityRepository.getTotalCaloriesBurnedByUser(user.getId());
        List<Object[]> typeStats = activityRepository.getActivityTypeStatsByUser(user.getId());
        
        stats.put("totalActivities", totalActivities != null ? totalActivities : 0);
        stats.put("totalCaloriesBurned", totalCalories != null ? totalCalories : 0);
        stats.put("activityTypeStats", typeStats);
        
        // Get recent activities (last 7 days)
        LocalDateTime oneWeekAgo = LocalDateTime.now().minusDays(7);
        List<Activity> recentActivities = getRecentActivitiesByUser(user.getId(), oneWeekAgo);
        stats.put("recentActivities", recentActivities);
        
        return stats;
    }

    @Transactional(readOnly = true)
    public Integer getTotalCaloriesBurnedByUser(Long userId) {
        return activityRepository.getTotalCaloriesBurnedByUser(userId);
    }

    @Transactional(readOnly = true)
    public Integer getCaloriesBurnedByUserSince(Long userId, LocalDateTime startDate) {
        return activityRepository.getCaloriesBurnedByUserSince(userId, startDate);
    }
}
