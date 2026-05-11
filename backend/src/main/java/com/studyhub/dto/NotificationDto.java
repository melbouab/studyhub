package com.studyhub.dto;

import com.studyhub.entities.Notification;

public record NotificationDto(Long id, String type, String content, boolean isRead, String createdAt) {
    public static NotificationDto from(Notification n) {
        return new NotificationDto(
                n.getId(),
                n.getType(),
                n.getContent(),
                n.isRead(),
                n.getCreatedAt()
        );
    }
}
