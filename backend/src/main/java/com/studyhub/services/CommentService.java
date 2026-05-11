package com.studyhub.services;

import com.studyhub.dto.CommentDto;
import com.studyhub.dto.CreateCommentRequest;
import com.studyhub.entities.Comment;
import com.studyhub.entities.Post;
import com.studyhub.entities.User;
import com.studyhub.repositories.CommentRepository;
import com.studyhub.repositories.PostRepository;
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
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @Transactional
    public CommentDto createComment(CreateCommentRequest request, String username) {
        User author = userRepository.findByUsername(username).orElseThrow();
        Post post = postRepository.findById(request.postId()).orElseThrow();
        
        Comment comment = Comment.builder()
                .content(request.content())
                .post(post)
                .author(author)
                .createdAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .build();
                
        return CommentDto.from(commentRepository.save(comment));
    }

    @Transactional(readOnly = true)
    public List<CommentDto> getCommentsForPost(Long postId) {
        return commentRepository.findByPostIdOrderByCreatedAtDesc(postId).stream()
                .map(CommentDto::from)
                .collect(Collectors.toList());
    }
}
