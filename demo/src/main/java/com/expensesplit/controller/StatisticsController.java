package com.expensesplit.controller;

import com.expensesplit.model.Expense;
import com.expensesplit.model.Split;
import com.expensesplit.repository.ExpenseRepository;
import com.expensesplit.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {

    private final ExpenseRepository expenseRepository;
    private final UserService userService;

    public StatisticsController(ExpenseRepository expenseRepository, UserService userService) {
        this.expenseRepository = expenseRepository;
        this.userService = userService;
    }

    /**
     * Get statistics for the current user.
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getStatistics(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(403).body(Map.of("error", "Authentication required"));
        }
        
        String currentUserId = auth.getName();
        
        // Get user's net balance from user profile
        BigDecimal userNetBalance = userService.getNetBalance(currentUserId);
        
        // Get all expenses where user is involved
        List<Expense> allExpenses = expenseRepository.findAll();
        
        // Individual expenses (where user paid, no group)
        List<Expense> individualExpenses = allExpenses.stream()
            .filter(e -> e.getGroupId() == null && e.getPaidByUserId() != null && e.getPaidByUserId().equals(currentUserId))
            .collect(Collectors.toList());
        
        // Group expenses (where user is involved via splits)
        List<Expense> groupExpenses = allExpenses.stream()
            .filter(e -> e.getGroupId() != null && e.getSplits() != null &&
                e.getSplits().stream().anyMatch(split -> split.userId().equals(currentUserId)))
            .collect(Collectors.toList());

        Map<String, Object> stats = new HashMap<>();
        
        // Total spent on individual expenses (personal tracking)
        BigDecimal individualSpent = individualExpenses.stream()
            .map(Expense::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Total spent on group expenses (where user paid)
        BigDecimal groupExpensesPaid = groupExpenses.stream()
            .filter(e -> e.getPaidByUserId().equals(currentUserId))
            .map(Expense::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Total spent = individual + group expenses paid by user
        BigDecimal totalSpent = individualSpent.add(groupExpensesPaid);
        stats.put("totalSpent", totalSpent.doubleValue());
        
        // Net balance = user's wallet balance - individual expenses spent
        // This shows remaining balance after tracking personal expenses
        BigDecimal remainingBalance = userNetBalance.subtract(individualSpent);
        stats.put("netBalance", remainingBalance.doubleValue());
        stats.put("initialNetBalance", userNetBalance.doubleValue());
        
        // Total owed (only from group expenses, not individual)
        BigDecimal totalOwed = groupExpenses.stream()
            .filter(e -> e.getSplits() != null)
            .flatMap(e -> e.getSplits().stream())
            .filter(split -> split.userId().equals(currentUserId) && !split.paid())
            .map(Split::amountOwed)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        stats.put("totalOwed", totalOwed.doubleValue());
        
        // Expenses by category (individual expenses only for personal tracking)
        Map<String, BigDecimal> expensesByCategory = individualExpenses.stream()
            .collect(Collectors.groupingBy(
                e -> e.getDescription() != null && !e.getDescription().isEmpty() 
                    ? e.getDescription() : "Other",
                Collectors.reducing(BigDecimal.ZERO, Expense::getTotalAmount, BigDecimal::add)
            ));
        
        // Convert BigDecimal values to Double for JSON serialization
        Map<String, Double> expensesByCategoryDouble = expensesByCategory.entrySet().stream()
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                e -> e.getValue().doubleValue()
            ));
        
        stats.put("expensesByCategory", expensesByCategoryDouble);

        // Payment status breakdown (only group expenses)
        long paidCount = groupExpenses.stream()
            .filter(e -> e.getSplits() != null)
            .flatMap(e -> e.getSplits().stream())
            .filter(split -> split.userId().equals(currentUserId) && split.paid())
            .count();
        
        long unpaidCount = groupExpenses.stream()
            .filter(e -> e.getSplits() != null)
            .flatMap(e -> e.getSplits().stream())
            .filter(split -> split.userId().equals(currentUserId) && !split.paid())
            .count();
        
        Map<String, Long> paymentStatus = new HashMap<>();
        paymentStatus.put("paid", paidCount);
        paymentStatus.put("unpaid", unpaidCount);
        stats.put("paymentStatus", paymentStatus);

        // Monthly spending (individual expenses only for personal tracking)
        Map<String, BigDecimal> monthlySpending = individualExpenses.stream()
            .collect(Collectors.groupingBy(
                e -> e.getDate().toString().substring(0, 7), // YYYY-MM
                Collectors.reducing(BigDecimal.ZERO, Expense::getTotalAmount, BigDecimal::add)
            ));
        
        // Convert BigDecimal values to Double for JSON serialization
        Map<String, Double> monthlySpendingDouble = monthlySpending.entrySet().stream()
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                e -> e.getValue().doubleValue()
            ));
        
        stats.put("monthlySpending", monthlySpendingDouble);
        
        // Top spenders (users who paid the most in groups user is part of)
        Map<String, BigDecimal> topSpenders = groupExpenses.stream()
            .filter(e -> e.getPaidByUserId() != null)
            .collect(Collectors.groupingBy(
                Expense::getPaidByUserId,
                Collectors.reducing(BigDecimal.ZERO, Expense::getTotalAmount, BigDecimal::add)
            ));
        
        // Convert BigDecimal values to Double for JSON serialization
        Map<String, Double> topSpendersDouble = topSpenders.entrySet().stream()
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                e -> e.getValue().doubleValue()
            ));
        
        stats.put("topSpenders", topSpendersDouble);

        return ResponseEntity.ok(stats);
    }

    /**
     * Get group-specific statistics.
     */
    @GetMapping("/group/{groupId}")
    public ResponseEntity<Map<String, Object>> getGroupStatistics(
            @PathVariable String groupId,
            Authentication auth) {
        
        List<Expense> groupExpenses = expenseRepository.findByGroupId(groupId);
        
        Map<String, Object> stats = new HashMap<>();
        
        // Total group expenses
        BigDecimal totalGroupExpenses = groupExpenses.stream()
            .map(Expense::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        stats.put("totalGroupExpenses", totalGroupExpenses.doubleValue());
        
        // Expenses by payer
        Map<String, BigDecimal> expensesByPayer = groupExpenses.stream()
            .collect(Collectors.groupingBy(
                Expense::getPaidByUserId,
                Collectors.reducing(BigDecimal.ZERO, Expense::getTotalAmount, BigDecimal::add)
            ));
        
        // Convert BigDecimal values to Double
        Map<String, Double> expensesByPayerDouble = expensesByPayer.entrySet().stream()
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                e -> e.getValue().doubleValue()
            ));
        
        stats.put("expensesByPayer", expensesByPayerDouble);
        
        // Payment summary per user
        Map<String, Map<String, BigDecimal>> userPaymentSummary = new HashMap<>();
        
        groupExpenses.forEach(expense -> {
            if (expense.getSplits() != null) {
                expense.getSplits().forEach(split -> {
                    userPaymentSummary.computeIfAbsent(split.userId(), k -> new HashMap<>())
                        .merge(split.paid() ? "paid" : "owed", split.amountOwed(), BigDecimal::add);
                });
            }
        });
        
        // Convert BigDecimal values to Double
        Map<String, Map<String, Double>> userPaymentSummaryDouble = new HashMap<>();
        userPaymentSummary.forEach((userId, paymentMap) -> {
            Map<String, Double> doubleMap = new HashMap<>();
            paymentMap.forEach((key, value) -> doubleMap.put(key, value.doubleValue()));
            userPaymentSummaryDouble.put(userId, doubleMap);
        });
        
        stats.put("userPaymentSummary", userPaymentSummaryDouble);
        
        return ResponseEntity.ok(stats);
    }
}

