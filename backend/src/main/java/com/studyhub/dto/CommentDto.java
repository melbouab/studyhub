package com.studyhub.dto;

import com.studyhub.entities.Comment;

public record CommentDto(Long id, String content, Long postId, UserDto author, String createdAt) {
    public static CommentDto from(Comment c) {
        return new CommentDto(
                c.getId(),
                c.getContent(),
                c.getPost().getId(),
                UserDto.from(c.getAuthor()),
                c.getCreatedAt()
        );
    }
}
