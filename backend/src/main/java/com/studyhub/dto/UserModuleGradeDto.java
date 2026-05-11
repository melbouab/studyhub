package com.studyhub.dto;

import com.studyhub.entities.UserModuleGrade;

/**
 * DTO returned by GET /api/users/me/grades.
 * Flattens the entity so the frontend never needs to deal with nested objects.
 */
public record UserModuleGradeDto(
        Long   moduleId,
        String moduleTitle,
        String subject,
        Double grade
) {
    public static UserModuleGradeDto from(UserModuleGrade g) {
        return new UserModuleGradeDto(
                g.getModule().getId(),
                g.getModule().getTitle(),
                g.getModule().getSubject(),
                g.getGrade()
        );
    }
}
