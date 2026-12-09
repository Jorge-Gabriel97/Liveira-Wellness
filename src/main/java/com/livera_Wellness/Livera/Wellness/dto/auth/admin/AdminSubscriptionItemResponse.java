package com.livera_Wellness.Livera.Wellness.dto.admin;

import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository.AdminSubscriptionProjection;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record AdminSubscriptionItemResponse(
        UUID subscriptionId,
        UUID userId,
        String fullName,
        String email,
        String phoneWhatsapp,
        String selectedPlan,
        String approvedPlan,
        String status,
        BigDecimal approvedPriceBrl,
        Instant createdAt
) {
    public static AdminSubscriptionItemResponse fromProjection(AdminSubscriptionProjection p) {
        return new AdminSubscriptionItemResponse(
                p.getSubscriptionId(),
                p.getUserId(),
                p.getFullName(),
                p.getEmail(),
                p.getPhoneWhatsapp(),
                p.getSelectedPlan().name(),
                p.getApprovedPlan() != null ? p.getApprovedPlan().name() : null,
                p.getStatus().name(),
                p.getApprovedPriceBrl(),
                p.getCreatedAt()
        );
    }
}
