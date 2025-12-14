package com.expensesplit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

/**
 * Represents a Group, which contains a list of members and is linked
 * to multiple expenses.
 */
@Document("groups") // This will create a "groups" collection in MongoDB
public class Group {

    @Id
    private String id;
    
    private String name;
    
    // Admin user ID who created/manages the group
    private String adminUserId;
    
    // A list of user IDs that are part of this group
    private List<String> members;

    // --- Getters and Setters ---
    // (Required by Spring Data MongoDB)

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<String> getMembers() {
        return members;
    }

    public void setMembers(List<String> members) {
        this.members = members;
    }

    public String getAdminUserId() {
        return adminUserId;
    }

    public void setAdminUserId(String adminUserId) {
        this.adminUserId = adminUserId;
    }
}
