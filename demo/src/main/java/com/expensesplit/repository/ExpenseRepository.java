package com.expensesplit.repository;

import com.expensesplit.model.Expense;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends MongoRepository<Expense, String> {

    /**
     * Finds all expenses for a specific group.
     */
    List<Expense> findByGroupId(String groupId);

    /**
     * NEW: Finds all expenses that do NOT belong to any group (where groupId is null).
     */
    List<Expense> findByGroupIdIsNull();
}

