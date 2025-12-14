package com.expensesplit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Document("expenses")
public class Expense {

    @Id
    private String id;
    
    // --- NEW FIELD ---
    // This links the expense to a Group
    private String groupId;
    
    private String description;
    private BigDecimal totalAmount;
    private String paidByUserId;
    private Instant date = Instant.now();
    private List<Split> splits;

    // --- Getters and Setters ---

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    // --- NEW GETTER/SETTER ---
    public String getGroupId() { return groupId; }
    public void setGroupId(String groupId) { this.groupId = groupId; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    
    public String getPaidByUserId() { return paidByUserId; }
    public void setPaidByUserId(String paidByUserId) { this.paidByUserId = paidByUserId; }
    
    public Instant getDate() { return date; }
    public void setDate(Instant date) { this.date = date; }
    
    public List<Split> getSplits() { return splits; }
    public void setSplits(List<Split> splits) { this.splits = splits; }
}

