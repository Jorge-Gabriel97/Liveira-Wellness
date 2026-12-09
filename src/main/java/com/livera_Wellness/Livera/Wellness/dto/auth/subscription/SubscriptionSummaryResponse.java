package com.livera_Wellness.Livera.Wellness.dto.subscription;

import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository.CurrentSubscriptionProjection;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record SubscriptionSummaryResponse(
        UUID id,
        String selectedPlan,
        String approvedPlan,
        String mainGoal,
        String status,
        BigDecimal approvedPriceBrl,
        String paymentLink,
        String kitTrackingCode,
        LocalDate startDate,
        LocalDate endDate,
        Instant createdAt
) {
    public static SubscriptionSummaryResponse fromProjection(CurrentSubscriptionProjection p) {
        return new SubscriptionSummaryResponse(
                p.getId(),
                p.getSelectedPlan().name(),
                p.getApprovedPlan() != null ? p.getApprovedPlan().name() : null,
                p.getMainGoal(),
                p.getStatus().name(),
                p.getApprovedPriceBrl(),
                p.getPaymentLink(),
                p.getKitTrackingCode(),
                p.getStartDate(),
                p.getEndDate(),
                p.getCreatedAt()
        );
    }
}
