package com.studyhub.services;

import com.studyhub.dto.NotificationDto;
import com.studyhub.entities.Notification;
import com.studyhub.entities.User;
import com.studyhub.repositories.NotificationRepository;
import com.studyhub.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional
    public NotificationDto createNotification(User user, String type, String content) {
        Notification notification = Notification.builder()
                .user(user)
                .type(type)
                .content(content)
                .isRead(false)
                .createdAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .build();
        return NotificationDto.from(notificationRepository.save(notification));
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getUsersNotifications(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(NotificationDto::from)
                .collect(Collectors.toList());
    }

    /**
     * Marks a single notification as read.
     * Only the notification's owner can mark it — we verify ownership by checking
     * that the notification belongs to the authenticated user.
     */
    @Transactional
    public NotificationDto markAsRead(Long notificationId, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "Notification not found"));

        if (!notification.getUser().getId().equals(user.getId())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "Not your notification");
        }

        notification.setRead(true);
        return NotificationDto.from(notificationRepository.save(notification));
    }
}
