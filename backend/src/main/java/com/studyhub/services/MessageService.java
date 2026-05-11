package com.studyhub.services;

import com.studyhub.dto.MessageDto;
import com.studyhub.dto.SendMessageRequest;
import com.studyhub.entities.Message;
import com.studyhub.entities.User;
import com.studyhub.repositories.MessageRepository;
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
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    // ── Send ──────────────────────────────────────────────────────────────────

    @Transactional
    public MessageDto sendMessage(SendMessageRequest request, String senderUsername) {
        User sender   = userRepository.findByUsername(senderUsername).orElseThrow();
        User receiver = userRepository.findById(request.receiverId()).orElseThrow();

        Message msg = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(request.content())
                .isRead(false)
                .createdAt(LocalDateTime.now()
                        .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .build();

        return MessageDto.from(messageRepository.save(msg));
    }

    // ── Conversation (bidirectional) ──────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<MessageDto> getConversation(String username, Long otherUserId) {
        User user  = userRepository.findByUsername(username).orElseThrow();
        Long myId  = user.getId();
        return messageRepository
                .findConversation(myId, otherUserId)
                .stream()
                .map(MessageDto::from)
                .collect(Collectors.toList());
    }

    // ── Inbox (messages received by the authenticated user) ───────────────────

    /**
     * FIX: Added a String-username overload so MessageController can call this
     * without a separate userRepository lookup in the controller layer.
     * The original Long-id variant is kept for any internal usages.
     */
    @Transactional(readOnly = true)
    public List<MessageDto> getUserMessages(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return getUserMessages(user.getId());
    }

    @Transactional(readOnly = true)
    public List<MessageDto> getUserMessages(Long userId) {
        return messageRepository.findByReceiverIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(MessageDto::from)
                .collect(Collectors.toList());
    }
}
