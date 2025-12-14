package com.expensesplit.service;

import com.expensesplit.model.Group;
import com.expensesplit.repository.GroupRepository;
import org.springframework.stereotype.Service;
import java.util.List;


/**
 * Service layer for Group business logic.
 */
@Service
public class GroupService {

    private final GroupRepository groupRepository;

    public GroupService(GroupRepository groupRepository) {
        this.groupRepository = groupRepository;
    }

    /**
     * Creates a new group.
     * @param group The group to create.
     * @return The saved group with its new ID.
     */
    public Group createGroup(Group group) {
        // We could add validation here later (e.g., ensure name is not empty)
        return groupRepository.save(group);
    }

    /**
     * Gets all groups.
     * @return A list of all groups.
     */
    public List<Group> getAllGroups() {
        return groupRepository.findAll();
    }

    /**
     * Gets a single group by its ID.
     * @param id The ID of the group.
     * @return The Group, or null if not found.
     */
    public Group getGroupById(String id) {
        return groupRepository.findById(id).orElse(null);
    }

    /**
     * Adds a member to a group. Only admin can do this.
     */
    public Group addMember(String groupId, String userId, String currentUserId) {
        Group group = getGroupById(groupId);
        if (group == null) {
            throw new IllegalArgumentException("Group not found");
        }
        if (!group.getAdminUserId().equals(currentUserId)) {
            throw new IllegalStateException("Only admin can add members");
        }
        if (!group.getMembers().contains(userId)) {
            group.getMembers().add(userId);
            return groupRepository.save(group);
        }
        return group;
    }

    /**
     * Removes a member from a group. Admin can remove anyone, members can only leave themselves.
     */
    public Group removeMember(String groupId, String userId, String currentUserId) {
        Group group = getGroupById(groupId);
        if (group == null) {
            throw new IllegalArgumentException("Group not found");
        }
        boolean isAdmin = group.getAdminUserId().equals(currentUserId);
        if (!isAdmin && !userId.equals(currentUserId)) {
            throw new IllegalStateException("Only admin can remove other members, or leave yourself");
        }
        group.getMembers().remove(userId);
        return groupRepository.save(group);
    }

    /**
     * Deletes a group. Only admin can do this.
     */
    public boolean deleteGroup(String groupId, String currentUserId) {
        Group group = getGroupById(groupId);
        if (group == null) {
            return false;
        }
        if (!group.getAdminUserId().equals(currentUserId)) {
            throw new IllegalStateException("Only admin can delete the group");
        }
        groupRepository.deleteById(groupId);
        return true;
    }

    /**
     * Gets all groups where the user is a member or admin.
     */
    public List<Group> getGroupsByUserId(String userId) {
        return groupRepository.findByMembersContainingOrAdminUserId(userId, userId);
    }
}
