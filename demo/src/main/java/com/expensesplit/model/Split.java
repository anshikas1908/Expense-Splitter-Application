package com.expensesplit.model;

import java.math.BigDecimal;

public record Split(
    String userId,
    BigDecimal amountOwed,
    boolean paid // Track if this user has paid their share
) {
    public Split(String userId, BigDecimal amountOwed) {
        this(userId, amountOwed, false);
    }
}


