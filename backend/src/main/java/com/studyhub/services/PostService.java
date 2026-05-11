package com.studyhub.services;

import com.studyhub.dto.CreatePostRequest;
import com.studyhub.dto.PostDto;
import com.studyhub.entities.Module;
import com.studyhub.entities.Post;
import com.studyhub.entities.User;
import com.studyhub.entities.UserModuleGrade;
import com.studyhub.repositories.ModuleRepository;
import com.studyhub.repositories.PostRepository;
import com.studyhub.repositories.UserModuleGradeRepository;
import com.studyhub.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository            postRepository;
    private final UserRepository            userRepository;
    private final ModuleRepository          moduleRepository;
    private final UserModuleGradeRepository gradeRepository;
    private final FileService               fileService;

    // ── Create ────────────────────────────────────────────────────────────────

    /**
     * Creates a new post after enforcing two strict domain rules:
     *
     * 1. PROFILE COMPLETENESS CHECK
     *    A user must have firstName, lastName, major, and semester filled in
     *    before they can contribute content. This encourages a well-maintained
     *    profile and gives other users meaningful context.
     *    → throws 400 BAD_REQUEST if any field is blank/null.
     *
     * 2. MODULE GRADE GATE
     *    If the post is linked to a module, the author must have a recorded
     *    grade strictly greater than 14 for that module. This ensures that
     *    only students who demonstrably know the subject are sharing notes.
     *    → throws 403 FORBIDDEN if no grade exists or grade ≤ 14.
     */
    @Transactional
    public PostDto createPost(CreatePostRequest request, String username, MultipartFile file) {

        User author = userRepository.findByUsername(username).orElseThrow();

        // ── Guard 1: Profile completeness ─────────────────────────────────────
        // All four fields must be non-null and non-blank.
        // firstName / lastName are technically NOT NULL in the DB but could be
        // empty strings if a user registered before the constraint was enforced.

        boolean profileComplete =
                StringUtils.hasText(author.getFirstName())
                && StringUtils.hasText(author.getLastName())
                && StringUtils.hasText(author.getMajor())
                && StringUtils.hasText(author.getSemester());

        if (!profileComplete) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incomplete profile. Please fill in your first name, last name, "
                    + "major, and semester in Settings before posting.");
        }

        // ── Guard 2: Module grade gate ────────────────────────────────────────
        Module module = null;
        if (request.moduleId() != null) {
            module = moduleRepository.findById(request.moduleId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Module not found: " + request.moduleId()));

            Optional<UserModuleGrade> gradeOpt =
                    gradeRepository.findByUserIdAndModuleId(author.getId(), request.moduleId());

            // Grade must exist AND be strictly greater than 14
            if (gradeOpt.isEmpty() || gradeOpt.get().getGrade() <= 14.0) {
                double actual = gradeOpt.map(UserModuleGrade::getGrade).orElse(0.0);
                log.warn("User {} attempted to post in module {} with grade {}",
                        username, request.moduleId(), actual);
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "A grade strictly greater than 14 is required to post in this module. "
                        + "Your recorded grade: " + (gradeOpt.isEmpty() ? "none" : actual));
            }
        }

        // ── File handling ─────────────────────────────────────────────────────
        String fileUrl  = request.fileUrl();
        String fileType = request.fileType();
        String fileSize = request.fileSize();
        String fileName = request.fileName();

        if (file != null && !file.isEmpty()) {
            try {
                String uniqueName = fileService.saveFile(file);
                fileUrl  = "http://localhost:8080/uploads/" + uniqueName;
                String contentType = file.getContentType();
                if (contentType != null && contentType.startsWith("image")) {
                    fileType = "IMAGE";
                } else if (contentType != null && contentType.contains("pdf")) {
                    fileType = "PDF";
                } else {
                    fileType = "DOCUMENT";
                }
                fileSize = (file.getSize() / 1024) + " KB";
                fileName = file.getOriginalFilename();
            } catch (Exception e) {
                throw new RuntimeException("Failed to store file", e);
            }
        }

        Post post = Post.builder()
                .title(request.title())
                .body(request.body())
                .fileName(fileName)
                .fileUrl(fileUrl)
                .fileType(fileType)
                .fileSize(fileSize)
                .author(author)
                .module(module)
                .build();

        post = postRepository.save(post);
        return mapToDto(post);
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<PostDto> getFeed() {
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PostDto> getUserPosts(Long userId) {
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PostDto> getSavedPosts(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return user.getSavedPosts().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // ── Mutations ─────────────────────────────────────────────────────────────

    @Transactional
    public void likePost(Long postId, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Post post = postRepository.findById(postId).orElseThrow();
        user.getLikedPosts().add(post);
        userRepository.save(user);
    }

    @Transactional
    public void savePost(Long postId, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Post post = postRepository.findById(postId).orElseThrow();
        user.getSavedPosts().add(post);
        userRepository.save(user);
    }

    // ── Mapping ───────────────────────────────────────────────────────────────

    /**
     * Defensive mapToDto: wraps every LAZY relation access in try-catch so that
     * one orphaned FK (e.g. deleted author after schema reset) never poisons the
     * entire feed response.
     */
    private PostDto mapToDto(Post post) {

        String authorName   = "Unknown User";
        String authorAvatar = null;
        try {
            User author = post.getAuthor();
            if (author != null) {
                authorName   = author.getFirstName() + " " + author.getLastName();
                authorAvatar = author.getAvatarUrl();
            }
        } catch (Exception e) {
            log.warn("Post id={} references missing author. Cause: {}", post.getId(), e.getMessage());
        }

        String moduleTitle = null;
        try {
            if (post.getModule() != null) {
                moduleTitle = post.getModule().getTitle();
            }
        } catch (Exception e) {
            log.warn("Post id={} references missing module. Cause: {}", post.getId(), e.getMessage());
        }

        int likesCount = 0;
        try {
            if (post.getLikedBy() != null) {
                likesCount = post.getLikedBy().size();
            }
        } catch (Exception e) {
            log.warn("Post id={} could not load likedBy. Cause: {}", post.getId(), e.getMessage());
        }

        return new PostDto(
                post.getId(),
                post.getTitle(),
                post.getBody(),
                post.getFileName(),
                post.getFileUrl(),
                post.getFileType(),
                post.getFileSize(),
                post.getCreatedAt(),
                authorName,
                authorAvatar,
                moduleTitle,
                likesCount
        );
    }
}
