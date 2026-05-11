package com.studyhub.dto;

public record CreatePostRequest(String title, String body, String fileName, String fileUrl, String fileType, String fileSize, Long moduleId) {}
