package com.studyhub.repositories;

import com.studyhub.entities.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * MessageRepository
 *
 * FIXES applied vs the original:
 *  1. The long derived-query method
 *       findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderByCreatedAtAsc(...)
 *     was replaced by an explicit @Query named findConversation().
 *
 *     Reason: Spring Data JPA struggles to bind four parameters correctly for
 *     compound AND/OR derived queries.  The parameter positions in the
 *     generated SQL can be ambiguous – the binding order is determined by the
 *     appearance in the method name, not by the call-site argument order, which
 *     is easy to get wrong and hard to catch at compile-time.  An explicit JPQL
 *     query makes the intent unambiguous and is far easier to maintain.
 *
 *  2. findByReceiverIdOrderByCreatedAtDesc() and
 *     findBySenderIdOrderByCreatedAtDesc() are retained as-is (simple, correct).
 */
@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    /**
     * Returns all messages that belong to the conversation between two users,
     * regardless of who was the sender and who was the receiver, ordered
     * chronologically (oldest first) so a chat view can render them top-to-bottom.
     */
    @Query("""
            SELECT m FROM Message m
            WHERE (m.sender.id = :userId AND m.receiver.id = :otherId)
               OR (m.sender.id = :otherId AND m.receiver.id = :userId)
            ORDER BY m.createdAt ASC
            """)
    List<Message> findConversation(@Param("userId") Long userId,
                                   @Param("otherId") Long otherId);

    /** All messages received by a user, newest first (used for the inbox). */
    List<Message> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);

    /** All messages sent by a user, newest first. */
    List<Message> findBySenderIdOrderByCreatedAtDesc(Long senderId);
}
