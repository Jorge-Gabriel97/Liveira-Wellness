package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.member.WeeklyCheckin;
import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import com.livera_Wellness.Livera.Wellness.domain.user.User;
import com.livera_Wellness.Livera.Wellness.dto.admin.AdminCheckinItemResponse;
import com.livera_Wellness.Livera.Wellness.dto.admin.CheckinFeedbackRequest;
import com.livera_Wellness.Livera.Wellness.dto.member.CreateWeeklyCheckinRequest;
import com.livera_Wellness.Livera.Wellness.dto.member.WeeklyCheckinResponse;
import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository;
import com.livera_Wellness.Livera.Wellness.repository.UserRepository;
import com.livera_Wellness.Livera.Wellness.repository.WeeklyCheckinRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WeeklyCheckinService {

    private final WeeklyCheckinRepository checkinRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final AuditLogService auditLogService;

    @Transactional
    public WeeklyCheckinResponse submitCheckin(String memberEmail, CreateWeeklyCheckinRequest request) {
        User member = userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(memberEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        Subscription subscription = subscriptionRepository.findFirstByUserIdOrderByCreatedAtDesc(member.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assinatura não encontrada"));

        if (subscription.getStatus() != SubscriptionStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Apenas assinaturas ativas podem enviar check-ins semanais (status atual: " + subscription.getStatus() + ")"
            );
        }

        if (checkinRepository.existsBySubscriptionIdAndWeekNumber(subscription.getId(), request.weekNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe um check-in enviado para a semana " + request.weekNumber()
            );
        }

        WeeklyCheckin checkin = WeeklyCheckin.builder()
                .subscription(subscription)
                .user(member)
                .weekNumber(request.weekNumber())
                .weightKg(request.weightKg())
                .energyLevel(request.energyLevel())
                .sleepQuality(request.sleepQuality())
                .planAdherencePct(request.planAdherencePct())
                .clientNotes(request.clientNotes() != null && !request.clientNotes().isBlank()
                        ? request.clientNotes().trim()
                        : null)
                .build();

        checkin = checkinRepository.save(checkin);

        auditLogService.record(
                member.getId(),
                "WEEKLY_CHECKIN_SUBMITTED",
                "WEEKLY_CHECKIN",
                checkin.getId(),
                Map.of(
                        "subscriptionId", subscription.getId().toString(),
                        "weekNumber", request.weekNumber(),
                        "planAdherencePct", request.planAdherencePct()
                )
        );

        return WeeklyCheckinResponse.from(checkin);
    }

    @Transactional(readOnly = true)
    public List<WeeklyCheckinResponse> listMyCheckins(String memberEmail) {
        UUID userId = userService.getUserIdByEmail(memberEmail);

        return subscriptionRepository.findFirstByUserIdOrderByCreatedAtDesc(userId)
                .map(sub -> checkinRepository.findAllBySubscriptionIdOrderByWeekNumberAsc(sub.getId())
                        .stream()
                        .map(WeeklyCheckinResponse::from)
                        .toList())
                .orElse(List.of());
    }

    @Transactional(readOnly = true)
    public List<AdminCheckinItemResponse> listAllForAdmin(boolean onlyPending) {
        return checkinRepository.findAllForAdmin(onlyPending)
                .stream()
                .map(AdminCheckinItemResponse::from)
                .toList();
    }

    @Transactional
    public AdminCheckinItemResponse respondWithFeedback(
            String adminEmail,
            UUID checkinId,
            CheckinFeedbackRequest request
    ) {
        User admin = userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(adminEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Administrador não encontrado"));

        WeeklyCheckin checkin = checkinRepository.findById(checkinId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Check-in não encontrado"));

        checkin.setAdminFeedback(request.adminFeedback().trim());
        checkin.setFeedbackBy(admin);
        checkin.setFeedbackAt(OffsetDateTime.now());
        checkin = checkinRepository.save(checkin);

        auditLogService.record(
                admin.getId(),
                "WEEKLY_CHECKIN_REVIEWED",
                "WEEKLY_CHECKIN",
                checkin.getId(),
                Map.of(
                        "memberId", checkin.getUser().getId().toString(),
                        "weekNumber", checkin.getWeekNumber()
                )
        );

        return AdminCheckinItemResponse.from(checkin);
    }
}
