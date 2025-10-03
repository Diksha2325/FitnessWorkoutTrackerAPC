package com.fitness.tracker.repository;

import com.fitness.tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByUsernameOrEmail(String username, String email);
    
    Boolean existsByUsername(String username);
    
    Boolean existsByEmail(String email);
    
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.activities WHERE u.id = :id")
    Optional<User> findByIdWithActivities(@Param("id") Long id);
    
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.goals WHERE u.id = :id")
    Optional<User> findByIdWithGoals(@Param("id") Long id);
    
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.workouts WHERE u.id = :id")
    Optional<User> findByIdWithWorkouts(@Param("id") Long id);
}
