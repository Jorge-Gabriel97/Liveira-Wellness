package com.livera_Wellness.Livera.Wellness.dto.member;

import com.livera_Wellness.Livera.Wellness.domain.member.WeeklyCheckin;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record WeeklyCheckinResponse(
        UUID id,
        UUID subscriptionId,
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
    public static WeeklyCheckinResponse from(WeeklyCheckin c) {
        return new WeeklyCheckinResponse(
                c.getId(),
                c.getSubscription().getId(),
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
