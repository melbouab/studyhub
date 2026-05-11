package com.studyhub.dto;

import com.studyhub.entities.Message;

public record MessageDto(Long id, UserDto sender, UserDto receiver, String content, boolean isRead, String createdAt) {
    public static MessageDto from(Message m) {
        return new MessageDto(
                m.getId(),
                UserDto.from(m.getSender()),
                UserDto.from(m.getReceiver()),
                m.getContent(),
                m.isRead(),
                m.getCreatedAt()
        );
    }
}
