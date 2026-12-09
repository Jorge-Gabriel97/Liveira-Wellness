package com.livera_Wellness.Livera.Wellness.dto.user;

import jakarta.validation.constraints.Size;

public record UpdateUserProfileRequest(
        @Size(min = 3, max = 150) String fullName,
        @Size(min = 10, max = 30) String phoneWhatsapp,
        @Size(max = 100) String city,
        @Size(max = 60) String state,
        @Size(max = 50) String preferredTimezone
) {}
