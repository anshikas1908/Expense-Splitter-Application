package com.expensesplit.controller;

import com.expensesplit.model.User;
import com.expensesplit.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Updates user's net balance.
     */
    @PutMapping("/net-balance")
    public ResponseEntity<?> updateNetBalance(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        try {
            String userId = auth.getName();
            BigDecimal newBalance = new BigDecimal(request.get("balance").toString());
            
            User user = userService.updateNetBalance(userId, newBalance);
            
            Map<String, Object> response = new HashMap<>();
            response.put("netBalance", user.getNetBalance());
            response.put("message", "Net balance updated successfully");
            
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Failed to update net balance"));
        }
    }

    /**
     * Gets user's current net balance.
     */
    @GetMapping("/net-balance")
    public ResponseEntity<?> getNetBalance(Authentication auth) {
        String userId = auth.getName();
        BigDecimal balance = userService.getNetBalance(userId);
        return ResponseEntity.ok(Map.of("netBalance", balance));
    }
}

