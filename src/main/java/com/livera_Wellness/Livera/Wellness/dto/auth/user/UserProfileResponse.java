package com.livera_Wellness.Livera.Wellness.dto.user;

import com.livera_Wellness.Livera.Wellness.repository.UserRepository.UserProfileProjection;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String fullName,
        String email,
        String phoneWhatsapp,
        LocalDate birthDate,
        String city,
        String state,
        String preferredTimezone,
        String role,
        Instant createdAt
) {
    public static UserProfileResponse fromProjection(UserProfileProjection p) {
        return new UserProfileResponse(
                p.getId(),
                p.getFullName(),
                p.getEmail(),
                p.getPhoneWhatsapp(),
                p.getBirthDate(),
                p.getCity(),
                p.getState(),
                p.getPreferredTimezone(),
                p.getRole().name(),
                p.getCreatedAt()
        );
    }
}
