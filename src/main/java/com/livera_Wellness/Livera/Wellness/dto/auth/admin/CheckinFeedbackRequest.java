package com.livera_Wellness.Livera.Wellness.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CheckinFeedbackRequest(
        @NotBlank @Size(max = 3000) String adminFeedback
) {}
