package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import com.livera_Wellness.Livera.Wellness.domain.user.RefreshToken;
import com.livera_Wellness.Livera.Wellness.domain.user.Role;
import com.livera_Wellness.Livera.Wellness.domain.user.User;
import com.livera_Wellness.Livera.Wellness.dto.auth.AuthResponse;
import com.livera_Wellness.Livera.Wellness.dto.auth.LoginRequest;
import com.livera_Wellness.Livera.Wellness.dto.auth.RefreshTokenRequest;
import com.livera_Wellness.Livera.Wellness.dto.auth.RegisterRequest;
import com.livera_Wellness.Livera.Wellness.repository.RefreshTokenRepository;
import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository;
import com.livera_Wellness.Livera.Wellness.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${livera.security.jwt.refresh-expiration-ms:604800000}")
    private long refreshExpirationMs;

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCaseAndDeletedAtIsNull(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(request.email().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .phoneWhatsapp(request.phoneWhatsapp().trim())
                .birthDate(request.birthDate())
                .city(request.city().trim())
                .state(request.state().trim())
                .preferredTimezone(
                        request.preferredTimezone() != null && !request.preferredTimezone().isBlank()
                                ? request.preferredTimezone().trim()
                                : "America/Sao_Paulo"
                )
                .role(Role.CLIENT)
                .active(true)
                .lgpdAcceptedAt(Instant.now())
                .lgpdPolicyVersion("1.0")
                .build();

        user = userRepository.save(user);

        Subscription subscription = Subscription.builder()
                .user(user)
                .selectedPlan(request.selectedPlan())
                .mainGoal(request.mainGoal().trim())
                .status(SubscriptionStatus.PENDING_BOOKING)
                .build();

        subscription = subscriptionRepository.save(subscription);

        return issueTokens(user, subscription);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas"));

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Conta desativada");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.LOCKED, "Conta temporariamente bloqueada. Tente novamente mais tarde.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            short attempts = (short) (user.getFailedLoginCount() + 1);
            user.setFailedLoginCount(attempts);
            if (attempts >= MAX_FAILED_ATTEMPTS) {
                user.setLockedUntil(Instant.now().plus(LOCK_DURATION));
            }
            user.setUpdatedAt(Instant.now());
            userRepository.save(user);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas");
        }

        if (user.getFailedLoginCount() > 0 || user.getLockedUntil() != null) {
            user.setFailedLoginCount((short) 0);
            user.setLockedUntil(null);
            user.setUpdatedAt(Instant.now());
            userRepository.save(user);
        }

        Subscription latestSub = subscriptionRepository.findFirstByUserIdOrderByCreatedAtDesc(user.getId())
                .orElse(null);

        return issueTokens(user, latestSub);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String tokenHash = sha256Hex(request.refreshToken());
        RefreshToken storedToken = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token inválido"));

        if (!storedToken.isValid()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expirado ou revogado");
        }

        storedToken.setRevokedAt(Instant.now());
        refreshTokenRepository.save(storedToken);

        User user = storedToken.getUser();
        Subscription latestSub = subscriptionRepository.findFirstByUserIdOrderByCreatedAtDesc(user.getId())
                .orElse(null);

        return issueTokens(user, latestSub);
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        String tokenHash = sha256Hex(request.refreshToken());
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            if (token.getRevokedAt() == null) {
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            }
        });
    }

    private AuthResponse issueTokens(User user, Subscription subscription) {
        String approvedPlan = (subscription != null && subscription.getApprovedPlan() != null)
                ? subscription.getApprovedPlan().name()
                : null;
        String subStatus = (subscription != null)
                ? subscription.getStatus().name()
                : null;

        String accessToken = jwtService.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole().name(),
                approvedPlan,
                subStatus
        );

        String rawRefreshToken = generateOpaqueToken();
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(sha256Hex(rawRefreshToken))
                .expiresAt(Instant.now().plusMillis(refreshExpirationMs))
                .build();
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                "Bearer",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                approvedPlan,
                subStatus
        );
    }

    private String generateOpaqueToken() {
        byte[] bytes = new byte[48];
        new SecureRandom().nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 não disponível", e);
        }
    }
}
