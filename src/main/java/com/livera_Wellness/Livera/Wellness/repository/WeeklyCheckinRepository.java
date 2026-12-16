package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.member.WeeklyCheckin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface WeeklyCheckinRepository extends JpaRepository<WeeklyCheckin, UUID> {

    boolean existsBySubscriptionIdAndWeekNumber(UUID subscriptionId, Integer weekNumber);

    List<WeeklyCheckin> findAllBySubscriptionIdOrderByWeekNumberAsc(UUID subscriptionId);

    List<WeeklyCheckin> findAllBySubscriptionIdOrderByWeekNumberDesc(UUID subscriptionId);

    List<WeeklyCheckin> findAllByOrderByCreatedAtDesc();

    List<WeeklyCheckin> findAllByAdminFeedbackIsNullOrderByCreatedAtAsc();

    @Query("""
            SELECT c FROM WeeklyCheckin c
            JOIN FETCH c.user
            JOIN FETCH c.subscription
            WHERE (:onlyPending = false OR c.adminFeedback IS NULL)
            ORDER BY c.createdAt DESC
            """)
    List<WeeklyCheckin> findAllForAdmin(@Param("onlyPending") boolean onlyPending);
}
