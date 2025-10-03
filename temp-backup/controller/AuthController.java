package com.fitness.tracker.controller;

import com.fitness.tracker.dto.JwtResponse;
import com.fitness.tracker.dto.LoginRequest;
import com.fitness.tracker.model.User;
import com.fitness.tracker.security.JwtUtils;
import com.fitness.tracker.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserService userService;

    @Autowired
    JwtUtils jwtUtils;

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsernameOrEmail(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            User userDetails = (User) authentication.getPrincipal();
            
            return ResponseEntity.ok(new JwtResponse(jwt,
                    userDetails.getId(),
                    userDetails.getUsername(),
                    userDetails.getEmail(),
                    userDetails.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Invalid username/email or password\"}");
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignUpRequest signUpRequest) {
        try {
            if (userService.existsByUsername(signUpRequest.getUsername())) {
                return ResponseEntity.badRequest()
                        .body("{\"error\": \"Username is already taken!\"}");
            }

            if (userService.existsByEmail(signUpRequest.getEmail())) {
                return ResponseEntity.badRequest()
                        .body("{\"error\": \"Email is already in use!\"}");
            }

            User user = userService.createUser(
                    signUpRequest.getUsername(),
                    signUpRequest.getName(),
                    signUpRequest.getEmail(),
                    signUpRequest.getPassword()
            );

            return ResponseEntity.ok("{\"message\": \"User registered successfully!\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"error\": \"Error: " + e.getMessage() + "\"}");
        }
    }

    // Simple login validation endpoint for existing frontend
    @PostMapping("/login")
    public ResponseEntity<?> simpleLogin(@RequestBody LoginRequest loginRequest) {
        try {
            User user = userService.findByUsernameOrEmail(loginRequest.getUsernameOrEmail())
                    .orElse(null);
            
            if (user != null) {
                // For compatibility with existing frontend, return user data
                return ResponseEntity.ok().body("{\"success\": true, \"userId\": " + user.getId() + 
                        ", \"username\": \"" + user.getUsername() + "\", \"email\": \"" + user.getEmail() + "\"}");
            } else {
                return ResponseEntity.badRequest()
                        .body("{\"success\": false, \"error\": \"Invalid credentials\"}");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("{\"success\": false, \"error\": \"Login failed\"}");
        }
    }

    // Inner class for signup request
    public static class SignUpRequest {
        private String username;
        private String name;
        private String email;
        private String password;

        // Getters and setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}
