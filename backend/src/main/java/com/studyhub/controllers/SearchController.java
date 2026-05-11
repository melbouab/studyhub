package com.studyhub.controllers;

import com.studyhub.dto.ModuleDto;
import com.studyhub.dto.PostDto;
import com.studyhub.dto.SearchResultDto;
import com.studyhub.dto.UserDto;
import com.studyhub.entities.Module;
import com.studyhub.entities.Post;
import com.studyhub.entities.User;
import com.studyhub.repositories.ModuleRepository;
import com.studyhub.repositories.PostRepository;
import com.studyhub.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final ModuleRepository moduleRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<SearchResultDto> search(@RequestParam String query) {
        if (query == null || query.trim().isEmpty()) {
            return ResponseEntity.ok(new SearchResultDto(List.of(), List.of(), List.of()));
        }

        List<Post> posts = postRepository.findByTitleContainingIgnoreCaseOrBodyContainingIgnoreCase(query, query);
        List<User> users = userRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(query, query);
        List<Module> modules = moduleRepository.findByTitleContainingIgnoreCase(query);

        List<PostDto> postDtos = posts.stream().map(post -> {
            int likesCount = post.getLikedBy() != null ? post.getLikedBy().size() : 0;
            String authorName = post.getAuthor().getFirstName() + " " + post.getAuthor().getLastName();
            String moduleTitle = post.getModule() != null ? post.getModule().getTitle() : null;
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
                    post.getAuthor().getAvatarUrl(),
                    moduleTitle,
                    likesCount
            );
        }).collect(Collectors.toList());

        List<UserDto> userDtos = users.stream()
                .map(UserDto::from)
                .collect(Collectors.toList());

        List<ModuleDto> moduleDtos = modules.stream()
                .map(m -> new ModuleDto(m.getId(), m.getTitle(), m.getSubject()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(new SearchResultDto(postDtos, userDtos, moduleDtos));
    }
}
