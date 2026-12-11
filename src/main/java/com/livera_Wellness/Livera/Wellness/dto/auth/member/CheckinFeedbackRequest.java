package com.livera_Wellness.Livera.Wellness.dto.member;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CheckinFeedbackRequest(
        @NotBlank @Size(max = 2000) String adminFeedback
) {}
