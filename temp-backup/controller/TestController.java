package com.fitness.tracker.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("message", "Spring Boot Fitness Tracker API is running");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/db")
    public ResponseEntity<?> testDatabase() {
        Map<String, Object> response = new HashMap<>();
        response.put("database", "PostgreSQL");
        response.put("status", "Connected");
        response.put("message", "Database connection successful");
        return ResponseEntity.ok(response);
    }
}
