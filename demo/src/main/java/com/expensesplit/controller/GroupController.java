package com.expensesplit.controller;

import com.expensesplit.model.Group;
import com.expensesplit.service.GroupService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
public class GroupController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    /**
     * Creates a new group. The creator becomes the admin.
     */
    @PostMapping
    public ResponseEntity<Group> createGroup(@RequestBody Group group, Authentication auth) {
        String currentUserId = auth.getName();
        group.setAdminUserId(currentUserId);
        if (!group.getMembers().contains(currentUserId)) {
            group.getMembers().add(currentUserId); // Add admin as member too
        }
        Group createdGroup = groupService.createGroup(group);
        return new ResponseEntity<>(createdGroup, HttpStatus.CREATED);
    }

    /**
     * Gets all groups for the current user (where they are admin or member).
     */
    @GetMapping("/my-groups")
    public ResponseEntity<List<Group>> getMyGroups(Authentication auth) {
        String currentUserId = auth.getName();
        return ResponseEntity.ok(groupService.getGroupsByUserId(currentUserId));
    }

    /**
     * Gets all groups.
     */
    @GetMapping
    public ResponseEntity<List<Group>> getAllGroups() {
        return ResponseEntity.ok(groupService.getAllGroups());
    }

    /**
     * Gets a single group by its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Group> getGroupById(@PathVariable String id) {
        Group group = groupService.getGroupById(id);
        if (group != null) {
            return ResponseEntity.ok(group);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Adds a member to a group. Only admin can do this.
     */
    @PostMapping("/{groupId}/members")
    public ResponseEntity<Group> addMember(
            @PathVariable String groupId,
            @RequestBody Map<String, String> request,
            Authentication auth) {
        try {
            String userId = request.get("userId");
            String currentUserId = auth.getName();
            Group group = groupService.addMember(groupId, userId, currentUserId);
            return ResponseEntity.ok(group);
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
    }

    /**
     * Removes a member from a group. Admin can remove anyone, members can only leave themselves.
     */
    @DeleteMapping("/{groupId}/members/{userId}")
    public ResponseEntity<Group> removeMember(
            @PathVariable String groupId,
            @PathVariable String userId,
            Authentication auth) {
        try {
            String currentUserId = auth.getName();
            Group group = groupService.removeMember(groupId, userId, currentUserId);
            return ResponseEntity.ok(group);
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
    }

    /**
     * Deletes a group. Only admin can do this.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGroup(@PathVariable String id, Authentication auth) {
        try {
            String currentUserId = auth.getName();
            if (groupService.deleteGroup(id, currentUserId)) {
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
}
