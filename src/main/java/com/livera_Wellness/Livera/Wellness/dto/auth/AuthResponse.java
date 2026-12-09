package com.livera_Wellness.Livera.Wellness.dto.auth;

import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        UUID userId,
        String fullName,
        String email,
        String role,
        String approvedPlan,
        String subscriptionStatus
) {}
