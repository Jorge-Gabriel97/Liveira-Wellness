package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.consultation.BookingStatus;
import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import com.livera_Wellness.Livera.Wellness.dto.admin.ActivateSubscriptionRequest;
import com.livera_Wellness.Livera.Wellness.dto.admin.AdminSubscriptionItemResponse;
import com.livera_Wellness.Livera.Wellness.dto.admin.ApproveSubscriptionRequest;
import com.livera_Wellness.Livera.Wellness.dto.subscription.SubscriptionSummaryResponse;
import com.livera_Wellness.Livera.Wellness.repository.ConsultationBookingRepository;
import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminSubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final ConsultationBookingRepository bookingRepository;
    private final UserService userService;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<AdminSubscriptionItemResponse> listSubscriptions(SubscriptionStatus status) {
        var results = (status == null)
                ? subscriptionRepository.findAllProjected()
                : subscriptionRepository.findAllByStatusProjected(status);

        return results.stream()
                .map(AdminSubscriptionItemResponse::fromProjection)
                .toList();
    }

    @Transactional
    public SubscriptionSummaryResponse approveAfterAssessment(
            String adminEmail,
            UUID subscriptionId,
            ApproveSubscriptionRequest request
    ) {
        UUID adminId = userService.getUserIdByEmail(adminEmail);

        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assinatura não encontrada"));

        if (subscription.getStatus() != SubscriptionStatus.PENDING_ASSESSMENT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A assinatura precisa estar em PENDING_ASSESSMENT para ser aprovada (atual: " + subscription.getStatus() + ")"
            );
        }

        bookingRepository.findFirstBySubscriptionIdOrderByBookedAtDesc(subscriptionId).ifPresent(booking -> {
            booking.setStatus(BookingStatus.COMPLETED);
            if (request.adminNotes() != null && !request.adminNotes().isBlank()) {
                booking.setAdminNotes(request.adminNotes().trim());
            }
            booking.setUpdatedAt(Instant.now());
            bookingRepository.save(booking);
        });

        subscription.setApprovedPlan(request.approvedPlan());
        subscription.setApprovedPriceBrl(request.approvedPriceBrl());
        subscription.setPaymentLink(request.paymentLink().trim());
        subscription.setStatus(SubscriptionStatus.APPROVED_AWAITING_PAYMENT);
        subscription.setUpdatedAt(Instant.now());
        subscription = subscriptionRepository.save(subscription);

        auditLogService.record(
                adminId,
                "SUBSCRIPTION_APPROVED",
                "SUBSCRIPTION",
                subscription.getId(),
                Map.of(
                        "approvedPlan", request.approvedPlan().name(),
                        "approvedPriceBrl", request.approvedPriceBrl()
                )
        );

        return toSummary(subscription);
    }

    @Transactional
    public SubscriptionSummaryResponse activateSubscription(
            String adminEmail,
            UUID subscriptionId,
            ActivateSubscriptionRequest request
    ) {
        UUID adminId = userService.getUserIdByEmail(adminEmail);

        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assinatura não encontrada"));

        if (subscription.getStatus() != SubscriptionStatus.APPROVED_AWAITING_PAYMENT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A assinatura precisa estar em APPROVED_AWAITING_PAYMENT para ser ativada (atual: " + subscription.getStatus() + ")"
            );
        }

        LocalDate endDate = request.startDate().plusDays(request.durationDays());

        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setStartDate(request.startDate());
        subscription.setEndDate(endDate);
        if (request.kitTrackingCode() != null && !request.kitTrackingCode().isBlank()) {
            subscription.setKitTrackingCode(request.kitTrackingCode().trim());
        }
        subscription.setUpdatedAt(Instant.now());
        subscription = subscriptionRepository.save(subscription);

        auditLogService.record(
                adminId,
                "SUBSCRIPTION_ACTIVATED",
                "SUBSCRIPTION",
                subscription.getId(),
                Map.of(
                        "startDate", request.startDate().toString(),
                        "endDate", endDate.toString(),
                        "kitTrackingCode", subscription.getKitTrackingCode() != null ? subscription.getKitTrackingCode() : ""
                )
        );

        return toSummary(subscription);
    }

    private SubscriptionSummaryResponse toSummary(Subscription s) {
        return new SubscriptionSummaryResponse(
                s.getId(),
                s.getSelectedPlan().name(),
                s.getApprovedPlan() != null ? s.getApprovedPlan().name() : null,
                s.getMainGoal(),
                s.getStatus().name(),
                s.getApprovedPriceBrl(),
                s.getPaymentLink(),
                s.getKitTrackingCode(),
                s.getStartDate(),
                s.getEndDate(),
                s.getCreatedAt()
        );
    }
}
