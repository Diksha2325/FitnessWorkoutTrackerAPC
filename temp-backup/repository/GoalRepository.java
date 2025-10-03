package com.fitness.tracker.repository;

import com.fitness.tracker.model.Goal;
import com.fitness.tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoalRepository extends JpaRepository<Goal, Long> {
    
    List<Goal> findByUserOrderByCreatedAtDesc(User user);
    
    List<Goal> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    List<Goal> findByUserAndStatus(User user, Goal.GoalStatus status);
    
    List<Goal> findByUserIdAndStatus(Long userId, Goal.GoalStatus status);
    
    List<Goal> findByUserAndType(User user, String type);
    
    @Query("SELECT COUNT(g) FROM Goal g WHERE g.user.id = :userId")
    Long countGoalsByUser(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(g) FROM Goal g WHERE g.user.id = :userId AND g.status = :status")
    Long countGoalsByUserAndStatus(@Param("userId") Long userId, @Param("status") Goal.GoalStatus status);
    
    @Query("SELECT g FROM Goal g WHERE g.user.id = :userId AND g.status = 'ACTIVE' ORDER BY g.targetDate ASC")
    List<Goal> findActiveGoalsByUser(@Param("userId") Long userId);
    
    @Query("SELECT AVG((g.currentValue / g.targetValue) * 100) FROM Goal g WHERE g.user.id = :userId AND g.status = 'ACTIVE' AND g.targetValue > 0")
    Double getAverageProgressByUser(@Param("userId") Long userId);
}
