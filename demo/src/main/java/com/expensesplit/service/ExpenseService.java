package com.expensesplit.service;

import com.expensesplit.model.Expense;
import com.expensesplit.model.Split;
import com.expensesplit.repository.ExpenseRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    // Custom exception for validation
    public static class ExpenseValidationException extends RuntimeException {
        public ExpenseValidationException(String message) {
            super(message);
        }
    }
    
    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    /**
     * Creates a new expense.
     * For individual expenses (groupId == null): No splits needed, just tracking personal spending.
     * For group expenses: Mark creator's split as paid.
     */
    public Expense createExpense(Expense expense, String createdByUserId) {
        // If it's an individual expense (no group), no validation needed for splits
        // Individual expenses are just for tracking personal spending
        if (expense.getGroupId() == null || expense.getGroupId().isEmpty()) {
            // Individual expense - set splits to empty or null since user doesn't owe themselves
            expense.setSplits(new java.util.ArrayList<>());
            return expenseRepository.save(expense);
        }
        
        // Group expense - validate BEFORE filtering (validation expects all splits including creator)
        if (expense.getSplits() != null && expense.getSplits().size() > 0) {
            // Validate that the sum of splits equals total amount (including creator's share)
            // This validation happens on the splits as received (with creator included)
            validateExpenseTotal(expense);
            
            // Now filter out the creator from splits - they don't owe anything since they paid
            List<Split> splits = expense.getSplits().stream()
                .filter(split -> !split.userId().equals(createdByUserId))
                .collect(java.util.stream.Collectors.toList());
            
            // Verify we have at least one split remaining (not just the creator)
            if (splits.isEmpty()) {
                throw new ExpenseValidationException("Group expense must have at least one other member to split with (besides the payer).");
            }
            
            expense.setSplits(splits);
        } else {
            // No splits provided - this is invalid for group expenses
            throw new ExpenseValidationException("Group expenses must have splits defined.");
        }
        
        return expenseRepository.save(expense);
    }

    /**
     * Marks a split as paid for a specific user.
     */
    public Expense markSplitAsPaid(String expenseId, String userId) {
        Expense expense = getExpenseById(expenseId);
        if (expense == null) {
            throw new IllegalArgumentException("Expense not found");
        }
        
        List<Split> splits = expense.getSplits();
        for (int i = 0; i < splits.size(); i++) {
            Split split = splits.get(i);
            if (split.userId().equals(userId)) {
                Split paidSplit = new Split(split.userId(), split.amountOwed(), true);
                splits.set(i, paidSplit);
                break;
            }
        }
        expense.setSplits(splits);
        return expenseRepository.save(expense);
    }

    /**
     * Retrieves all expenses for a specific group.
     */
    public List<Expense> getExpensesByGroupId(String groupId) {
        return expenseRepository.findByGroupId(groupId);
    }
    
    /**
     * Retrieves all expenses that do not belong to a group.
     */
    public List<Expense> getIndividualExpenses() {
        return expenseRepository.findByGroupIdIsNull();
    }

    /**
     * Retrieves a single expense by its unique ID.
     */
    public Expense getExpenseById(String id) {
        return expenseRepository.findById(id).orElse(null);
    }

    /**
     * Deletes a single expense by its unique ID.
     */
    public boolean deleteExpense(String id) {
        if (expenseRepository.existsById(id)) {
            expenseRepository.deleteById(id);
            return true;
        }
        return false;
    }

    /**
     * Private helper to validate an expense.
     * Ensures the sum of all splits equals the totalAmount (with small tolerance for rounding).
     */
    private void validateExpenseTotal(Expense expense) {
        if (expense == null || expense.getSplits() == null || expense.getTotalAmount() == null) {
            throw new ExpenseValidationException("Expense, splits, or total amount cannot be null");
        }
        
        // Use BigDecimal for accurate currency calculations
        BigDecimal splitsTotal = expense.getSplits().stream()
                .map(Split::amountOwed)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate difference (absolute value)
        BigDecimal difference = splitsTotal.subtract(expense.getTotalAmount()).abs();
        
        // Allow small tolerance for floating point precision issues (0.01 cents)
        BigDecimal tolerance = new BigDecimal("0.01");
        
        // compareTo returns positive if difference > tolerance
        if (difference.compareTo(tolerance) > 0) {
            throw new ExpenseValidationException(
                String.format("Validation failed: The sum of splits (%.2f) does not equal the total amount (%.2f). Difference: %.2f",
                splitsTotal.doubleValue(), expense.getTotalAmount().doubleValue(), difference.doubleValue())
            );
        }
        
        // If there's a tiny difference, adjust the splits to be exact
        // Note: This adjustment happens before filtering, so we adjust the payer's split
        if (difference.compareTo(BigDecimal.ZERO) > 0 && difference.compareTo(tolerance) <= 0) {
            // Find the payer's split and adjust it to make total exact
            java.util.List<Split> splits = expense.getSplits();
            String paidByUserId = expense.getPaidByUserId();
            if (paidByUserId != null) {
                for (int i = 0; i < splits.size(); i++) {
                    Split split = splits.get(i);
                    if (split.userId().equals(paidByUserId)) {
                        // Adjust payer's split to make total exact
                        BigDecimal currentAmount = split.amountOwed();
                        BigDecimal adjustment = expense.getTotalAmount().subtract(splitsTotal);
                        BigDecimal newAmount = currentAmount.add(adjustment);
                        Split adjustedSplit = new Split(split.userId(), newAmount, split.paid());
                        splits.set(i, adjustedSplit);
                        expense.setSplits(splits);
                        break;
                    }
                }
            }
        }
    }
}
