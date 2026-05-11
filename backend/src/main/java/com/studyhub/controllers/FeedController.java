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

/**
 * FeedController – mirrors PostController but lives at /api/feed.
 *
 * FIXES applied vs the original:
 *  1. Removed all references to the non-existent inner classes
 *     PostService.PostDto and PostService.CreatePostDto.
 *     Both are now imported from com.studyhub.dto.
 *  2. createPost() changed from @RequestBody JSON to multipart/form-data
 *     (matching what PostService.createPost() actually expects) and the
 *     authenticated username is now resolved from SecurityContextHolder
 *     instead of being passed as a DTO field.
 *  3. likePost() and savePost() now resolve the username from the session
 *     instead of accepting a userId query-param (which bypasses auth).
 *  4. getSavedPosts() similarly resolved from the session username.
 */
@RestController
@RequestMapping("/api/feed")
@RequiredArgsConstructor
public class FeedController {

    private final PostService postService;

    // ── GET /api/feed ─────────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<PostDto>> getFeed() {
        return ResponseEntity.ok(postService.getFeed());
    }

    // ── POST /api/feed  (multipart: "data" part + optional "file" part) ───────

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<PostDto> createPost(
            @RequestPart("data") CreatePostRequest request,
            @RequestPart(value = "file", required = false) MultipartFile file) {

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(postService.createPost(request, username, file));
    }

    // ── POST /api/feed/{postId}/like ──────────────────────────────────────────

    @PostMapping("/{postId}/like")
    public ResponseEntity<Void> likePost(@PathVariable Long postId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        postService.likePost(postId, username);
        return ResponseEntity.ok().build();
    }

    // ── POST /api/feed/{postId}/save ──────────────────────────────────────────

    @PostMapping("/{postId}/save")
    public ResponseEntity<Void> savePost(@PathVariable Long postId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        postService.savePost(postId, username);
        return ResponseEntity.ok().build();
    }

    // ── GET /api/feed/saved ───────────────────────────────────────────────────

    @GetMapping("/saved")
    public ResponseEntity<List<PostDto>> getSavedPosts() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(postService.getSavedPosts(username));
    }
}
