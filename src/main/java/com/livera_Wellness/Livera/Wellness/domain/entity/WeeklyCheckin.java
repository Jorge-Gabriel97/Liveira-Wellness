package com.livera_Wellness.Livera.Wellness.domain.member;

import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.user.User; // <-- confirme se o pacote do seu User é .domain.user.User (pressione Alt+Enter se necessário, mas escolha a sua @Entity, nunca o do Spring Security)
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "weekly_checkins",
        uniqueConstraints = @UniqueConstraint(name = "uq_checkin_subscription_week", columnNames = {"subscription_id", "week_number"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WeeklyCheckin {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subscription_id", nullable = false)
    private Subscription subscription;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "week_number", nullable = false)
    private Integer weekNumber;

    @Column(name = "weight_kg", precision = 5, scale = 2)
    private BigDecimal weightKg;

    @Column(name = "energy_level", nullable = false)
    private Integer energyLevel;

    @Column(name = "sleep_quality", nullable = false)
    private Integer sleepQuality;

    @Column(name = "plan_adherence_pct", nullable = false)
    private Integer planAdherencePct;

    @Column(name = "client_notes", columnDefinition = "TEXT")
    private String clientNotes;

    @Column(name = "admin_feedback", columnDefinition = "TEXT")
    private String adminFeedback;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feedback_by")
    private User feedbackBy;

    @Column(name = "feedback_at")
    private OffsetDateTime feedbackAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;
}
