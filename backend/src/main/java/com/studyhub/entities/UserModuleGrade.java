package com.studyhub.entities;

import jakarta.persistence.*;
import lombok.*;

/**
 * UserModuleGrade — records a student's grade for a specific module.
 *
 * Design notes:
 *  • The unique constraint on (user_id, module_id) enforces one grade per
 *    student/module pair at the DB level. The service layer does an upsert
 *    (find-then-update or create) so submitting twice just overwrites.
 *  • grade is a Double (boxed) so we can distinguish "not set" (null) from
 *    a genuine zero, though the column is NOT NULL — null means the row
 *    simply doesn't exist yet.
 *  • Both relations are LAZY: PostService only needs the grade value, not
 *    the full User/Module objects, so eager fetching is wasteful.
 */
@Entity
@Table(
    name = "user_module_grades",
    uniqueConstraints = @UniqueConstraint(
        name  = "uq_user_module",
        columnNames = {"user_id", "module_id"}
    )
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserModuleGrade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "module_id", nullable = false)
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private Module module;

    /**
     * The student's grade for this module (0 – 20 scale).
     * Strictly greater than 14 is required to post within that module.
     */
    @Column(nullable = false)
    private Double grade;
}
