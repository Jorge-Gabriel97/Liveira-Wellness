package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.member.*;
import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import com.livera_Wellness.Livera.Wellness.domain.user.User;
import com.livera_Wellness.Livera.Wellness.dto.member.*;
import com.livera_Wellness.Livera.Wellness.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MemberPortalService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf", "image/jpeg", "image/png", "image/webp"
    );

    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final WeeklyCheckinRepository checkinRepository;
    private final PrivateMediaFileRepository mediaRepository;
    private final S3StorageService storageService;

    @Transactional
    public WeeklyCheckinResponse submitCheckin(UUID subscriptionId, String userEmail, CreateCheckinRequest req) {
        User user = getUserByEmail(userEmail);
        Subscription subscription = getOwnedActiveSubscription(subscriptionId, user);

        if (checkinRepository.existsBySubscriptionIdAndWeekNumber(subscriptionId, req.weekNumber())) {
            throw new IllegalArgumentException("Já existe um check-in registrado para a semana " + req.weekNumber());
        }

        WeeklyCheckin checkin = WeeklyCheckin.builder()
                .subscription(subscription)
                .user(user)
                .weekNumber(req.weekNumber())
                .weightKg(req.weightKg())
                .energyLevel(req.energyLevel())
                .sleepQuality(req.sleepQuality())
                .planAdherencePct(req.planAdherencePct())
                .clientNotes(req.clientNotes())
                .build();

        return WeeklyCheckinResponse.from(checkinRepository.save(checkin));
    }

    @Transactional(readOnly = true)
    public List<WeeklyCheckinResponse> listCheckins(UUID subscriptionId, String userEmail, boolean isAdmin) {
        User user = getUserByEmail(userEmail);
        if (!isAdmin) {
            getOwnedSubscription(subscriptionId, user);
        }
        return checkinRepository.findAllBySubscriptionIdOrderByWeekNumberDesc(subscriptionId)
                .stream()
                .map(WeeklyCheckinResponse::from)
                .toList();
    }

    @Transactional
    public WeeklyCheckinResponse addAdminFeedback(UUID checkinId, String adminEmail, CheckinFeedbackRequest req) {
        User admin = getUserByEmail(adminEmail);
        WeeklyCheckin checkin = checkinRepository.findById(checkinId)
                .orElseThrow(() -> new EntityNotFoundException("Check-in não encontrado"));

        checkin.setAdminFeedback(req.adminFeedback());
        checkin.setFeedbackBy(admin);
        checkin.setFeedbackAt(OffsetDateTime.now());

        return WeeklyCheckinResponse.from(checkinRepository.save(checkin));
    }

    @Transactional
    public PrivateMediaResponse uploadMedia(
            UUID subscriptionId,
            String uploaderEmail,
            boolean isAdmin,
            MediaCategory category,
            String description,
            MultipartFile file
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Arquivo obrigatório");
        }
        if (file.getContentType() == null || !ALLOWED_CONTENT_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException("Tipo de arquivo não permitido. Use PDF, JPEG, PNG ou WEBP.");
        }

        User uploader = getUserByEmail(uploaderEmail);
        Subscription subscription = isAdmin
                ? subscriptionRepository.findById(subscriptionId)
                  .orElseThrow(() -> new EntityNotFoundException("Assinatura não encontrada"))
                : getOwnedActiveSubscription(subscriptionId, uploader);

        String objectKey = storageService.uploadPrivateFile(subscriptionId, file);

        PrivateMediaFile media = PrivateMediaFile.builder()
                .subscription(subscription)
                .uploadedBy(uploader)
                .category(category)
                .originalFilename(file.getOriginalFilename() != null ? file.getOriginalFilename() : "arquivo")
                .contentType(file.getContentType())
                .sizeBytes(file.getSize())
                .objectKey(objectKey)
                .description(description)
                .build();

        PrivateMediaFile saved = mediaRepository.save(media);
        return PrivateMediaResponse.from(saved, storageService.generatePresignedDownloadUrl(saved.getObjectKey()));
    }

    @Transactional(readOnly = true)
    public List<PrivateMediaResponse> listMedia(UUID subscriptionId, String userEmail, boolean isAdmin) {
        User user = getUserByEmail(userEmail);
        if (!isAdmin) {
            getOwnedSubscription(subscriptionId, user);
        }
        return mediaRepository.findAllBySubscriptionIdOrderByCreatedAtDesc(subscriptionId)
                .stream()
                .map(f -> PrivateMediaResponse.from(f, storageService.generatePresignedDownloadUrl(f.getObjectKey())))
                .toList();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(email)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado"));
    }


    private Subscription getOwnedSubscription(UUID subscriptionId, User user) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new EntityNotFoundException("Assinatura não encontrada"));
        if (!sub.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Acesso negado a esta assinatura");
        }
        return sub;
    }

    private Subscription getOwnedActiveSubscription(UUID subscriptionId, User user) {
        Subscription sub = getOwnedSubscription(subscriptionId, user);
        if (sub.getStatus() != SubscriptionStatus.ACTIVE) {
            throw new IllegalStateException("Esta assinatura não está ativa (status atual: " + sub.getStatus() + ")");
        }
        return sub;
    }
}
