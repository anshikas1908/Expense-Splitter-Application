package com.expensesplit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

/**
 * User model for authentication and user management.
 */
@Document("users")
public class User {
    
    @Id
    private String id;
    
    private String userId; // User-chosen unique identifier
    private String email;
    private String password; // Encrypted password
    private String name;
    private java.math.BigDecimal netBalance = java.math.BigDecimal.ZERO; // User's wallet balance
    private Instant createdAt = Instant.now();

    // Constructors
    public User() {}

    public User(String userId, String email, String password, String name) {
        this.userId = userId;
        this.email = email;
        this.password = password;
        this.name = name;
    }

    public User(String userId, String email, String password, String name, java.math.BigDecimal netBalance) {
        this.userId = userId;
        this.email = email;
        this.password = password;
        this.name = name;
        this.netBalance = netBalance != null ? netBalance : java.math.BigDecimal.ZERO;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public java.math.BigDecimal getNetBalance() {
        return netBalance;
    }

    public void setNetBalance(java.math.BigDecimal netBalance) {
        this.netBalance = netBalance;
    }
}

