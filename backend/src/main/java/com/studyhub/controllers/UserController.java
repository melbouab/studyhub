package com.studyhub.controllers;

import com.studyhub.dto.*;
import com.studyhub.services.ModuleService;
import com.studyhub.services.PostService;
import com.studyhub.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/**
 * UserController
 *
 * NEW endpoint added:
 *  GET /api/users/me/grades
 *      Returns all UserModuleGradeDtos for the authenticated user.
 *      Used by the CreatePost page to know which modules are unlocked.
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService   userService;
    private final PostService   postService;
    private final ModuleService moduleService;

    // ── GET /api/users/{userId} ───────────────────────────────────────────────

    @GetMapping("/{userId}")
    public ResponseEntity<UserDto> getUser(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getUser(userId));
    }

    // ── GET /api/users/leaderboard ────────────────────────────────────────────

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardUserDto>> getLeaderboard() {
        return ResponseEntity.ok(userService.getLeaderboard());
    }

    // ── PUT /api/users/me ─────────────────────────────────────────────────────

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateProfile(@RequestBody UpdateProfileRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(userService.updateProfile(username, request));
    }

    // ── POST /api/users/me/avatar ─────────────────────────────────────────────

    @PostMapping(value = "/me/avatar", consumes = {"multipart/form-data"})
    public ResponseEntity<UserDto> updateAvatar(
            @RequestPart("file") MultipartFile file) throws IOException {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(userService.updateAvatar(username, file));
    }

    // ── PUT /api/users/me/password ────────────────────────────────────────────

    @PutMapping("/me/password")
    public ResponseEntity<Void> updatePassword(@RequestBody ChangePasswordRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        userService.updatePassword(username, request);
        return ResponseEntity.ok().build();
    }

    // ── GET /api/users/{userId}/posts ─────────────────────────────────────────

    @GetMapping("/{userId}/posts")
    public ResponseEntity<List<PostDto>> getUserPosts(@PathVariable Long userId) {
        return ResponseEntity.ok(postService.getUserPosts(userId));
    }

    // ── GET /api/users/me/saved ───────────────────────────────────────────────

    @GetMapping("/me/saved")
    public ResponseEntity<List<PostDto>> getMySavedPosts() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(postService.getSavedPosts(username));
    }

    // ── GET /api/users/me/grades ──────────────────────────────────────────────
    // Returns all grade records for the authenticated user so the frontend
    // can display them in Settings and gate modules in CreatePost.

    @GetMapping("/me/grades")
    public ResponseEntity<List<UserModuleGradeDto>> getMyGrades() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(moduleService.getUserGrades(username));
    }
}
