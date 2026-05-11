package com.studyhub.repositories;

import com.studyhub.entities.UserModuleGrade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * UserModuleGradeRepository
 *
 * Derived queries used:
 *  • findByUserIdAndModuleId  — point lookup for the grade-gate check in
 *    PostService (one user + one module → does a qualifying grade exist?).
 *  • findByUserId             — list all grades for a user (Settings page,
 *    CreatePost dropdown, GET /users/me/grades).
 */
@Repository
public interface UserModuleGradeRepository extends JpaRepository<UserModuleGrade, Long> {

    /** Returns the grade record for a specific user/module pair, if any. */
    Optional<UserModuleGrade> findByUserIdAndModuleId(Long userId, Long moduleId);

    /** Returns every grade record belonging to a user. */
    List<UserModuleGrade> findByUserId(Long userId);
}
