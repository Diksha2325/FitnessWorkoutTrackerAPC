package com.fitness.tracker.repository;

import com.fitness.tracker.model.Workout;
import com.fitness.tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface WorkoutRepository extends JpaRepository<Workout, Long> {
    
    List<Workout> findByUserOrderByWorkoutDateDesc(User user);
    
    List<Workout> findByUserIdOrderByWorkoutDateDesc(Long userId);
    
    List<Workout> findByUserAndType(User user, String type);
    
    List<Workout> findByUserAndWorkoutDateBetween(User user, LocalDateTime startDate, LocalDateTime endDate);
    
    @Query("SELECT w FROM Workout w WHERE w.user.id = :userId AND w.workoutDate >= :startDate ORDER BY w.workoutDate DESC")
    List<Workout> findRecentWorkoutsByUser(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT SUM(w.caloriesBurned) FROM Workout w WHERE w.user.id = :userId")
    Integer getTotalCaloriesBurnedByUser(@Param("userId") Long userId);
    
    @Query("SELECT SUM(w.duration) FROM Workout w WHERE w.user.id = :userId")
    Integer getTotalWorkoutTimeByUser(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(w) FROM Workout w WHERE w.user.id = :userId")
    Long countWorkoutsByUser(@Param("userId") Long userId);
    
    @Query("SELECT w.type, COUNT(w) FROM Workout w WHERE w.user.id = :userId GROUP BY w.type")
    List<Object[]> getWorkoutTypeStatsByUser(@Param("userId") Long userId);
}
