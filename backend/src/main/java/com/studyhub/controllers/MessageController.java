package com.studyhub.controllers;

import com.studyhub.dto.MessageDto;
import com.studyhub.dto.SendMessageRequest;
import com.studyhub.services.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MessageController – REST endpoints for the messaging feature.
 *
 * FIXES applied vs the original:
 *  1. Added GET /api/messages/inbox  so the frontend can load a user's
 *     received messages without knowing the sender ID up front.
 *     MessageService.getUserMessages() already existed but had no endpoint.
 */
@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    // ── POST /api/messages ────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<MessageDto> sendMessage(@RequestBody SendMessageRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(messageService.sendMessage(request, username));
    }

    // ── GET /api/messages/conversation/{otherUserId} ──────────────────────────

    @GetMapping("/conversation/{otherUserId}")
    public ResponseEntity<List<MessageDto>> getConversation(@PathVariable Long otherUserId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(messageService.getConversation(username, otherUserId));
    }

    // ── GET /api/messages/inbox ───────────────────────────────────────────────
    // Returns all messages received by the currently authenticated user,
    // ordered newest-first.  MessageService.getUserMessages() already existed
    // but had no controller endpoint wired up.

    @GetMapping("/inbox")
    public ResponseEntity<List<MessageDto>> getInbox() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(messageService.getUserMessages(username));
    }
}
