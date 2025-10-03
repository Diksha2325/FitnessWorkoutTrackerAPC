package com.fitness.tracker.repository;

import com.fitness.tracker.model.Activity;
import com.fitness.tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {
    
    List<Activity> findByUserOrderByActivityDateDesc(User user);
    
    List<Activity> findByUserIdOrderByActivityDateDesc(Long userId);
    
    List<Activity> findByUserAndType(User user, String type);
    
    List<Activity> findByUserAndActivityDateBetween(User user, LocalDateTime startDate, LocalDateTime endDate);
    
    @Query("SELECT a FROM Activity a WHERE a.user.id = :userId AND a.activityDate >= :startDate ORDER BY a.activityDate DESC")
    List<Activity> findRecentActivitiesByUser(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT SUM(a.calories) FROM Activity a WHERE a.user.id = :userId")
    Integer getTotalCaloriesBurnedByUser(@Param("userId") Long userId);
    
    @Query("SELECT SUM(a.calories) FROM Activity a WHERE a.user.id = :userId AND a.activityDate >= :startDate")
    Integer getCaloriesBurnedByUserSince(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT COUNT(a) FROM Activity a WHERE a.user.id = :userId")
    Long countActivitiesByUser(@Param("userId") Long userId);
    
    @Query("SELECT a.type, COUNT(a) FROM Activity a WHERE a.user.id = :userId GROUP BY a.type")
    List<Object[]> getActivityTypeStatsByUser(@Param("userId") Long userId);
}
