package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.program.ProgramPlan;
import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {

    Optional<Subscription> findFirstByUserIdOrderByCreatedAtDesc(UUID userId);

    @Query("""
            SELECT s.id AS id,
                   s.selectedPlan AS selectedPlan,
                   s.approvedPlan AS approvedPlan,
                   s.mainGoal AS mainGoal,
                   s.status AS status,
                   s.approvedPriceBrl AS approvedPriceBrl,
                   s.paymentLink AS paymentLink,
                   s.kitTrackingCode AS kitTrackingCode,
                   s.startDate AS startDate,
                   s.endDate AS endDate,
                   s.createdAt AS createdAt
            FROM Subscription s
            WHERE s.user.id = :userId
            ORDER BY s.createdAt DESC
            LIMIT 1
            """)
    Optional<CurrentSubscriptionProjection> findCurrentSummaryByUserId(UUID userId);

    @Query("""
            SELECT s.id AS subscriptionId,
                   u.id AS userId,
                   u.fullName AS fullName,
                   u.email AS email,
                   u.phoneWhatsapp AS phoneWhatsapp,
                   s.selectedPlan AS selectedPlan,
                   s.approvedPlan AS approvedPlan,
                   s.status AS status,
                   s.approvedPriceBrl AS approvedPriceBrl,
                   s.createdAt AS createdAt
            FROM Subscription s
            JOIN s.user u
            WHERE u.deletedAt IS NULL
            ORDER BY s.createdAt ASC
            """)
    List<AdminSubscriptionProjection> findAllProjected();

    @Query("""
            SELECT s.id AS subscriptionId,
                   u.id AS userId,
                   u.fullName AS fullName,
                   u.email AS email,
                   u.phoneWhatsapp AS phoneWhatsapp,
                   s.selectedPlan AS selectedPlan,
                   s.approvedPlan AS approvedPlan,
                   s.status AS status,
                   s.approvedPriceBrl AS approvedPriceBrl,
                   s.createdAt AS createdAt
            FROM Subscription s
            JOIN s.user u
            WHERE s.status = :status
              AND u.deletedAt IS NULL
            ORDER BY s.createdAt ASC
            """)
    List<AdminSubscriptionProjection> findAllByStatusProjected(SubscriptionStatus status);

    interface CurrentSubscriptionProjection {
        UUID getId();
        ProgramPlan getSelectedPlan();
        ProgramPlan getApprovedPlan();
        String getMainGoal();
        SubscriptionStatus getStatus();
        BigDecimal getApprovedPriceBrl();
        String getPaymentLink();
        String getKitTrackingCode();
        LocalDate getStartDate();
        LocalDate getEndDate();
        Instant getCreatedAt();
    }

    interface AdminSubscriptionProjection {
        UUID getSubscriptionId();
        UUID getUserId();
        String getFullName();
        String getEmail();
        String getPhoneWhatsapp();
        ProgramPlan getSelectedPlan();
        ProgramPlan getApprovedPlan();
        SubscriptionStatus getStatus();
        BigDecimal getApprovedPriceBrl();
        Instant getCreatedAt();
    }
}
