package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.member.WeeklyCheckin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface WeeklyCheckinRepository extends JpaRepository<WeeklyCheckin, UUID> {

    boolean existsBySubscriptionIdAndWeekNumber(UUID subscriptionId, Integer weekNumber);

    List<WeeklyCheckin> findAllBySubscriptionIdOrderByWeekNumberDesc(UUID subscriptionId);
}
