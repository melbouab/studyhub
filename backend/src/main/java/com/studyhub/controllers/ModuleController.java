package com.studyhub.controllers;

import com.studyhub.dto.GradeRequest;
import com.studyhub.dto.ModuleDto;
import com.studyhub.dto.UserModuleGradeDto;
import com.studyhub.services.ModuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * ModuleController
 *
 * NEW endpoints added:
 *  POST /api/modules/{moduleId}/grade
 *      Body: { "grade": 15.5 }
 *      Saves or updates the authenticated user's grade for that module.
 *      Returns the saved UserModuleGradeDto (200 OK).
 *
 * Existing endpoints unchanged:
 *  GET  /api/modules                  — list all modules
 *  POST /api/modules/{moduleId}/validate — mark module as validated
 */
@RestController
@RequestMapping("/api/modules")
@RequiredArgsConstructor
public class ModuleController {

    private final ModuleService moduleService;

    // ── GET /api/modules ──────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<ModuleDto>> getAllModules() {
        return ResponseEntity.ok(moduleService.getAllModules());
    }

    // ── POST /api/modules/{moduleId}/validate ─────────────────────────────────

    @PostMapping("/{moduleId}/validate")
    public ResponseEntity<Void> validateModule(@PathVariable Long moduleId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        moduleService.validateModule(username, moduleId);
        return ResponseEntity.ok().build();
    }

    // ── POST /api/modules/{moduleId}/grade ────────────────────────────────────
    // Accepts { "grade": 15.5 } and upserts the grade record.
    // Returns the full saved record so the frontend can update its local state.

    @PostMapping("/{moduleId}/grade")
    public ResponseEntity<UserModuleGradeDto> submitGrade(
            @PathVariable Long moduleId,
            @RequestBody GradeRequest request) {

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        UserModuleGradeDto saved = moduleService.submitGrade(
                username, moduleId, request.grade());
        return ResponseEntity.ok(saved);
    }
}
