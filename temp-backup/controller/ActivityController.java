package com.fitness.tracker.controller;

import com.fitness.tracker.model.Activity;
import com.fitness.tracker.model.User;
import com.fitness.tracker.service.ActivityService;
import com.fitness.tracker.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    @Autowired
    private ActivityService activityService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<?> getAllActivities() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            User user = userService.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            List<Activity> activities = activityService.getActivitiesByUser(user);
            return ResponseEntity.ok(activities);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Failed to load activities: " + e.getMessage() + "\"}");
        }
    }

    @PostMapping
    public ResponseEntity<?> createActivity(@Valid @RequestBody ActivityRequest activityRequest) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            User user = userService.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Activity activity = new Activity();
            activity.setUser(user);
            activity.setType(activityRequest.getType());
            activity.setDuration(activityRequest.getDuration());
            activity.setCalories(activityRequest.getCalories());
            activity.setDistance(activityRequest.getDistance());
            activity.setNotes(activityRequest.getNotes());
            
            if (activityRequest.getActivityDate() != null) {
                activity.setActivityDate(activityRequest.getActivityDate());
            } else {
                activity.setActivityDate(LocalDateTime.now());
            }

            Activity savedActivity = activityService.saveActivity(activity);
            return ResponseEntity.ok(savedActivity);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Failed to create activity: " + e.getMessage() + "\"}");
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getActivity(@PathVariable Long id) {
        try {
            Activity activity = activityService.getActivityById(id)
                    .orElseThrow(() -> new RuntimeException("Activity not found"));
            return ResponseEntity.ok(activity);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Activity not found: " + e.getMessage() + "\"}");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateActivity(@PathVariable Long id, @Valid @RequestBody ActivityRequest activityRequest) {
        try {
            Activity activity = activityService.getActivityById(id)
                    .orElseThrow(() -> new RuntimeException("Activity not found"));

            activity.setType(activityRequest.getType());
            activity.setDuration(activityRequest.getDuration());
            activity.setCalories(activityRequest.getCalories());
            activity.setDistance(activityRequest.getDistance());
            activity.setNotes(activityRequest.getNotes());

            Activity updatedActivity = activityService.saveActivity(activity);
            return ResponseEntity.ok(updatedActivity);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Failed to update activity: " + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteActivity(@PathVariable Long id) {
        try {
            activityService.deleteActivity(id);
            return ResponseEntity.ok("{\"message\": \"Activity deleted successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Failed to delete activity: " + e.getMessage() + "\"}");
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getActivityStats() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            User user = userService.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Return activity statistics
            return ResponseEntity.ok(activityService.getActivityStats(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Failed to load activity stats: " + e.getMessage() + "\"}");
        }
    }

    // Inner class for activity request
    public static class ActivityRequest {
        private String type;
        private Integer duration;
        private Integer calories;
        private Double distance;
        private String notes;
        private LocalDateTime activityDate;

        // Getters and setters
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }

        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }

        public Integer getCalories() { return calories; }
        public void setCalories(Integer calories) { this.calories = calories; }

        public Double getDistance() { return distance; }
        public void setDistance(Double distance) { this.distance = distance; }

        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }

        public LocalDateTime getActivityDate() { return activityDate; }
        public void setActivityDate(LocalDateTime activityDate) { this.activityDate = activityDate; }
    }
}
