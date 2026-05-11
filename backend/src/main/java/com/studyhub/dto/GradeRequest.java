package com.studyhub.dto;

/**
 * Request body for POST /api/modules/{moduleId}/grade.
 * Example JSON: { "grade": 15.5 }
 *
 * Validation rules enforced in ModuleService (not here) so the error message
 * can be domain-specific rather than a generic constraint violation.
 */
public record GradeRequest(Double grade) {}
