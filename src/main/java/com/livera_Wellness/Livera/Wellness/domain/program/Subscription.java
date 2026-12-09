package com.livera_Wellness.Livera.Wellness.domain.program;

import com.livera_Wellness.Livera.Wellness.domain.user.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "subscriptions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "selected_plan", nullable = false, columnDefinition = "program_plan")
    private ProgramPlan selectedPlan;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "approved_plan", columnDefinition = "program_plan")
    private ProgramPlan approvedPlan;

    @Column(name = "main_goal", nullable = false, length = 500)
    private String mainGoal;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, columnDefinition = "subscription_status")
    @Builder.Default
    private SubscriptionStatus status = SubscriptionStatus.PENDING_BOOKING;

    @Column(name = "is_renewal", nullable = false)
    @Builder.Default
    private boolean renewal = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_subscription_id")
    private Subscription previousSubscription;

    @Column(name = "approved_price_brl", precision = 10, scale = 2)
    private BigDecimal approvedPriceBrl;

    @Column(name = "payment_link", length = 500)
    private String paymentLink;

    @Column(name = "external_payment_id", length = 150)
    private String externalPaymentId;

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "kit_dispatched_at")
    private Instant kitDispatchedAt;

    @Column(name = "kit_tracking_code", length = 100)
    private String kitTrackingCode;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "renewal_notified_at")
    private Instant renewalNotifiedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();

    public void activateCycle(LocalDate manualStartDate) {
        this.startDate = manualStartDate;
        this.endDate = manualStartDate.plusDays(30);
        this.status = SubscriptionStatus.ACTIVE;
    }
}
