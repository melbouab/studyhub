package com.studyhub.dto;

public record PostDto(Long id, String title, String body, String fileName, String fileUrl, String fileType, String fileSize, String createdAt, String authorName, String authorAvatar, String moduleTitle, int likesCount) {}
