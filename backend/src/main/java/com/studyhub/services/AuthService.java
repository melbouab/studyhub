package com.studyhub.services;

import com.studyhub.dto.RegisterRequest;
import com.studyhub.dto.UserDto;
import com.studyhub.entities.User;
import com.studyhub.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * FIX: Added @Transactional.
     * register() performs a uniqueness check (read) followed by an INSERT –
     * both operations must participate in the same transaction so that the
     * constraint check and the write are atomic and so Hibernate can flush
     * the new entity correctly.  Without @Transactional, the EntityManager
     * may not be bound to a transaction at the time of the save(), which can
     * cause "No EntityManager with actual transaction available" errors with
     * strict JPA providers / connection-pool configs.
     */
    @Transactional
    public UserDto register(RegisterRequest request) {
        if (userRepository.findByEmail(request.email()).isPresent()
                || userRepository.findByUsername(request.username()).isPresent()) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Email or username already exists");
        }

        User user = User.builder()
                .username(request.username())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .firstName(request.firstName())
                .lastName(request.lastName())
                .major(request.major())
                .semester(request.semester())
                .avatarUrl(request.avatarUrl())
                .role("STUDENT")
                .points(0)
                .createdAt(LocalDateTime.now()
                        .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .build();

        return UserDto.from(userRepository.save(user));
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                List.of(new org.springframework.security.core.authority.SimpleGrantedAuthority(
                        "ROLE_" + user.getRole()))
        );
    }
}
