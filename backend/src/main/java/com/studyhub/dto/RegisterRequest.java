package com.studyhub.dto;

/**
 * Request body for POST /api/auth/register.
 *
 * Required: username, email, password, firstName, lastName.
 * Optional: major, semester, avatarUrl — nullable fields that can be
 *           filled during registration or later via Settings.
 */
public record RegisterRequest(
        String username,
        String email,
        String password,
        String firstName,
        String lastName,
        String major,
        String semester,
        String avatarUrl
) {}
