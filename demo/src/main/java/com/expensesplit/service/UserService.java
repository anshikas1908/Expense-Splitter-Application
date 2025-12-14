package com.expensesplit.service;

import com.expensesplit.model.User;
import com.expensesplit.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Creates a new user with encrypted password and initial net balance.
     */
    public User signUp(String userId, String email, String password, String name, java.math.BigDecimal initialBalance) {
        // Check if userId already exists
        if (userRepository.existsByUserId(userId)) {
            throw new IllegalArgumentException("User ID already exists");
        }
        
        // Check if email already exists
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists");
        }

        // Encrypt password
        String encryptedPassword = passwordEncoder.encode(password);

        // Set initial balance (default to 0 if null)
        if (initialBalance == null) {
            initialBalance = java.math.BigDecimal.ZERO;
        }

        // Create and save user
        User user = new User(userId, email, encryptedPassword, name, initialBalance);
        return userRepository.save(user);
    }

    /**
     * Updates user's net balance.
     */
    public User updateNetBalance(String userId, java.math.BigDecimal newBalance) {
        User user = userRepository.findByUserId(userId)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setNetBalance(newBalance);
        return userRepository.save(user);
    }

    /**
     * Gets user's current net balance.
     */
    public java.math.BigDecimal getNetBalance(String userId) {
        return userRepository.findByUserId(userId)
            .map(User::getNetBalance)
            .orElse(java.math.BigDecimal.ZERO);
    }

    /**
     * Validates user credentials.
     */
    public Optional<User> validateUser(String userId, String rawPassword) {
        if (userId == null || rawPassword == null) {
            return Optional.empty();
        }
        
        Optional<User> userOpt = userRepository.findByUserId(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String storedPassword = user.getPassword();
            if (storedPassword != null && passwordEncoder.matches(rawPassword, storedPassword)) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    /**
     * Gets user by userId.
     */
    public Optional<User> getUserByUserId(String userId) {
        return userRepository.findByUserId(userId);
    }
}

