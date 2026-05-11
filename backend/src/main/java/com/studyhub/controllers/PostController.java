package com.studyhub.controllers;

import com.studyhub.dto.CreatePostRequest;
import com.studyhub.dto.PostDto;
import com.studyhub.services.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping
    public ResponseEntity<List<PostDto>> getFeed() {
        return ResponseEntity.ok(postService.getFeed());
    }

    @PostMapping(consumes = { "multipart/form-data" })
    public ResponseEntity<PostDto> createPost(
            @RequestPart("data") CreatePostRequest request,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(postService.createPost(request, username, file));
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<Void> likePost(@PathVariable Long postId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        postService.likePost(postId, username);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{postId}/save")
    public ResponseEntity<Void> savePost(@PathVariable Long postId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        postService.savePost(postId, username);
        return ResponseEntity.ok().build();
    }
}
