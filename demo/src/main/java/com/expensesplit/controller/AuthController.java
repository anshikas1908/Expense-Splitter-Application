package com.expensesplit.controller;

import com.expensesplit.model.User;
import com.expensesplit.security.JwtTokenProvider;
import com.expensesplit.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtTokenProvider tokenProvider;

    public AuthController(UserService userService, JwtTokenProvider tokenProvider) {
        this.userService = userService;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signUp(@RequestBody SignUpRequest request) {
        try {
            // Validate request
            if (request == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Request body is required"));
            }
            if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "User ID is required"));
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password is required"));
            }
            if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Name is required"));
            }
            
            java.math.BigDecimal initialBalance = request.getInitialBalance() != null 
                ? new java.math.BigDecimal(request.getInitialBalance().toString())
                : java.math.BigDecimal.ZERO;
                
            User user = userService.signUp(
                request.getUserId(),
                request.getEmail(),
                request.getPassword(),
                request.getName(),
                initialBalance
            );

            String token = tokenProvider.generateToken(user.getUserId());
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            Map<String, Object> userData = new HashMap<>();
            userData.put("userId", user.getUserId());
            userData.put("email", user.getEmail() != null ? user.getEmail() : "");
            userData.put("name", user.getName() != null ? user.getName() : "");
            // Ensure netBalance is never null
            userData.put("netBalance", user.getNetBalance() != null ? user.getNetBalance() : java.math.BigDecimal.ZERO);
            response.put("user", userData);
            
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            // Log the exception for debugging
            System.err.println("Signup error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "An error occurred during signup: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            // Validate request
            if (request == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Request body is required"));
            }
            if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "User ID is required"));
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password is required"));
            }
            
            // Validate dependencies
            if (userService == null) {
                return ResponseEntity.status(500).body(Map.of("error", "User service not initialized"));
            }
            if (tokenProvider == null) {
                return ResponseEntity.status(500).body(Map.of("error", "Token provider not initialized"));
            }
            
            Optional<User> userOpt = userService.validateUser(request.getUserId(), request.getPassword());
            
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                if (user.getUserId() == null) {
                    return ResponseEntity.status(500).body(Map.of("error", "User data is invalid"));
                }
                
                String token = tokenProvider.generateToken(user.getUserId());
                if (token == null || token.isEmpty()) {
                    return ResponseEntity.status(500).body(Map.of("error", "Failed to generate authentication token"));
                }
                
                Map<String, Object> response = new HashMap<>();
                response.put("token", token);
                Map<String, Object> userData = new HashMap<>();
                userData.put("userId", user.getUserId());
                userData.put("email", user.getEmail() != null ? user.getEmail() : "");
                userData.put("name", user.getName() != null ? user.getName() : "");
                // Ensure netBalance is never null
                userData.put("netBalance", user.getNetBalance() != null ? user.getNetBalance() : java.math.BigDecimal.ZERO);
                response.put("user", userData);
                
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
            }
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (org.springframework.data.mongodb.UncategorizedMongoDbException e) {
            System.err.println("MongoDB connection error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(503).body(Map.of("error", "Database connection failed. Please check MongoDB connection."));
        } catch (Exception e) {
            // Log the exception for debugging
            System.err.println("Login error: " + e.getMessage());
            e.printStackTrace();
            String errorMessage = e.getMessage();
            if (errorMessage != null && errorMessage.contains("Mongo")) {
                return ResponseEntity.status(503).body(Map.of("error", "Database connection failed. Please check MongoDB connection."));
            }
            return ResponseEntity.status(500).body(Map.of("error", "An error occurred during login: " + (errorMessage != null ? errorMessage : "Unknown error")));
        }
    }

    // Inner classes for request/response
    public static class SignUpRequest {
        private String userId;
        private String email;
        private String password;
        private String name;
        private java.math.BigDecimal initialBalance;

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public java.math.BigDecimal getInitialBalance() { return initialBalance; }
        public void setInitialBalance(java.math.BigDecimal initialBalance) { this.initialBalance = initialBalance; }
    }

    public static class LoginRequest {
        private String userId;
        private String password;

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}

