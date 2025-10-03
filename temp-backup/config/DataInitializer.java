package com.fitness.tracker.config;

import com.fitness.tracker.model.User;
import com.fitness.tracker.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserService userService;

    @Override
    public void run(String... args) throws Exception {
        // Create default user if not exists
        if (!userService.existsByEmail("ndiksha382@gmail.com")) {
            try {
                User user = userService.createUser(
                    "diksha", 
                    "Diksha", 
                    "ndiksha382@gmail.com", 
                    "2325@diksha"
                );
                System.out.println("✅ Default user created: " + user.getEmail());
            } catch (Exception e) {
                System.out.println("⚠️ User might already exist: " + e.getMessage());
            }
        } else {
            System.out.println("✅ Default user already exists");
        }
    }
}
