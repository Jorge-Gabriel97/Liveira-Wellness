package com.livera_Wellness.Livera.Wellness.dto.admin;

import com.livera_Wellness.Livera.Wellness.domain.member.WeeklyCheckin;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record AdminCheckinItemResponse(
        UUID id,
        UUID subscriptionId,
        UUID userId,
        String memberName,
        String memberEmail,
        String approvedPlan,
        Integer weekNumber,
        BigDecimal weightKg,
        Integer energyLevel,
        Integer sleepQuality,
        Integer planAdherencePct,
        String clientNotes,
        String adminFeedback,
        OffsetDateTime feedbackAt,
        OffsetDateTime createdAt
) {
    public static AdminCheckinItemResponse from(WeeklyCheckin c) {
        return new AdminCheckinItemResponse(
                c.getId(),
                c.getSubscription().getId(),
                c.getUser().getId(),
                c.getUser().getFullName(),
                c.getUser().getEmail(),
                c.getSubscription().getApprovedPlan() != null
                        ? c.getSubscription().getApprovedPlan().name()
                        : c.getSubscription().getSelectedPlan().name(),
                c.getWeekNumber(),
                c.getWeightKg(),
                c.getEnergyLevel(),
                c.getSleepQuality(),
                c.getPlanAdherencePct(),
                c.getClientNotes(),
                c.getAdminFeedback(),
                c.getFeedbackAt(),
                c.getCreatedAt()
        );
    }
}
