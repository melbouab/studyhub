package com.studyhub.services;

import com.studyhub.dto.ChangePasswordRequest;
import com.studyhub.dto.LeaderboardUserDto;
import com.studyhub.dto.UpdateProfileRequest;
import com.studyhub.dto.UserDto;
import com.studyhub.entities.User;
import com.studyhub.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final FileService fileService;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<LeaderboardUserDto> getLeaderboard() {
        return userRepository.findTop10ByOrderByPointsDesc().stream()
                .map(u -> new LeaderboardUserDto(
                        u.getId(), 
                        u.getFirstName(), 
                        u.getLastName(), 
                        u.getAvatarUrl(), 
                        u.getPoints(), 
                        u.getMajor(), 
                        u.getSemester()
                ))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserDto getUser(Long userId) {
        return UserDto.from(userRepository.findById(userId).orElseThrow());
    }

    @Transactional
    public UserDto updateProfile(String username, UpdateProfileRequest request) {
        User user = userRepository.findByUsername(username).orElseThrow();
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setMajor(request.major());
        user.setSemester(request.semester());
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public UserDto updateAvatar(String username, MultipartFile file) throws IOException {
        User user = userRepository.findByUsername(username).orElseThrow();
        String uniqueName = fileService.saveFile(file);
        user.setAvatarUrl("http://localhost:8080/uploads/" + uniqueName);
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public void updatePassword(String username, ChangePasswordRequest request) {
        User user = userRepository.findByUsername(username).orElseThrow();
        if (!passwordEncoder.matches(request.oldPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Incorrect old password");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }
}
