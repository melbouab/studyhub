package com.studyhub.dto;

import com.studyhub.entities.User;

public record UserDto(Long id, String username, String email, String firstName, String lastName, String avatarUrl, String major, String semester, int points, String role) {
    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getUsername(), u.getEmail(), u.getFirstName(), u.getLastName(), u.getAvatarUrl(), u.getMajor(), u.getSemester(), u.getPoints(), u.getRole());
    }
}
