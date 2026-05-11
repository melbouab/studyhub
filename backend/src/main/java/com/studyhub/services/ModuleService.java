package com.studyhub.services;

import com.studyhub.dto.ModuleDto;
import com.studyhub.dto.UserModuleGradeDto;
import com.studyhub.entities.Module;
import com.studyhub.entities.User;
import com.studyhub.entities.UserModuleGrade;
import com.studyhub.repositories.ModuleRepository;
import com.studyhub.repositories.UserModuleGradeRepository;
import com.studyhub.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ModuleService {

    private final ModuleRepository           moduleRepository;
    private final UserRepository             userRepository;
    private final UserModuleGradeRepository  gradeRepository;

    // ── List all modules ──────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<ModuleDto> getAllModules() {
        return moduleRepository.findAll().stream()
                .map(m -> new ModuleDto(m.getId(), m.getTitle(), m.getSubject()))
                .collect(Collectors.toList());
    }

    // ── Mark a module as validated (existing feature, unchanged) ──────────────

    @Transactional
    public void validateModule(String username, Long moduleId) {
        User   user   = userRepository.findByUsername(username).orElseThrow();
        Module module = moduleRepository.findById(moduleId).orElseThrow();
        user.getValidatedModules().add(module);
        userRepository.save(user);
    }

    // ── Submit / update a grade ───────────────────────────────────────────────

    /**
     * Upsert: if the user already has a grade for this module, update it;
     * otherwise create a new record.
     *
     * Validation:
     *  • grade must be in [0, 20] (consistent with the Moroccan grading scale).
     *  • grade must not be null.
     */
    @Transactional
    public UserModuleGradeDto submitGrade(String username, Long moduleId, Double grade) {

        if (grade == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Grade must not be null");
        }
        if (grade < 0 || grade > 20) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Grade must be between 0 and 20");
        }

        User   user   = userRepository.findByUsername(username).orElseThrow();
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Module not found: " + moduleId));

        // Upsert — find existing record or prepare a new one
        UserModuleGrade gradeRecord = gradeRepository
                .findByUserIdAndModuleId(user.getId(), moduleId)
                .orElseGet(() -> UserModuleGrade.builder()
                        .user(user)
                        .module(module)
                        .build());

        gradeRecord.setGrade(grade);
        return UserModuleGradeDto.from(gradeRepository.save(gradeRecord));
    }

    // ── Get all grades for the authenticated user ─────────────────────────────

    @Transactional(readOnly = true)
    public List<UserModuleGradeDto> getUserGrades(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return gradeRepository.findByUserId(user.getId()).stream()
                .map(UserModuleGradeDto::from)
                .collect(Collectors.toList());
    }
}
