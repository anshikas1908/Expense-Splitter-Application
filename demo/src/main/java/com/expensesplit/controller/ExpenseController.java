package com.expensesplit.controller;

import com.expensesplit.model.Expense;
import com.expensesplit.service.ExpenseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    /**
     * Creates a new expense.
     * The user who creates the expense is marked as having paid.
     */
    @PostMapping
    public ResponseEntity<Expense> createExpense(@RequestBody Expense expense, Authentication auth) {
        String currentUserId = auth.getName(); // Get userId from JWT token
        // Ensure paidByUserId is set to the current user if not already set
        if (expense.getPaidByUserId() == null || expense.getPaidByUserId().isEmpty()) {
            expense.setPaidByUserId(currentUserId);
        }
        Expense createdExpense = expenseService.createExpense(expense, currentUserId);
        return new ResponseEntity<>(createdExpense, HttpStatus.CREATED);
    }

    /**
     * Gets expenses - supports optional groupId parameter.
     * GET /api/expenses - returns individual expenses
     * GET /api/expenses?groupId={id} - returns group expenses
     */
    @GetMapping
    public ResponseEntity<List<Expense>> getExpenses(
            @RequestParam(required = false) String groupId) {
        if (groupId != null && !groupId.isEmpty()) {
            return ResponseEntity.ok(expenseService.getExpensesByGroupId(groupId));
        } else {
            return ResponseEntity.ok(expenseService.getIndividualExpenses());
        }
    }

    /**
     * Gets a single expense by its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Expense> getExpenseById(@PathVariable String id) {
        Expense expense = expenseService.getExpenseById(id);
        if (expense != null) {
            return ResponseEntity.ok(expense);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Marks a split as paid for a specific user.
     */
    @PostMapping("/{expenseId}/mark-paid/{userId}")
    public ResponseEntity<Expense> markSplitAsPaid(
            @PathVariable String expenseId,
            @PathVariable String userId,
            Authentication auth) {
        String currentUserId = auth.getName();
        Expense expense = expenseService.getExpenseById(expenseId);
        
        // Only the expense creator or the user themselves can mark as paid
        if (expense != null && (expense.getPaidByUserId().equals(currentUserId) || userId.equals(currentUserId))) {
            return ResponseEntity.ok(expenseService.markSplitAsPaid(expenseId, userId));
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    /**
     * Deletes an expense by its ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable String id) {
        if (expenseService.deleteExpense(id)) {
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
