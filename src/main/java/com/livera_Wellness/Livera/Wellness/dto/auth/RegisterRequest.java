package com.livera_Wellness.Livera.Wellness.dto.auth;

import com.livera_Wellness.Livera.Wellness.domain.program.ProgramPlan;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record RegisterRequest(
        @NotBlank @Size(min = 3, max = 150) String fullName,
        @NotBlank @Email @Size(max = 180) String email,
        @NotBlank @Size(min = 8, max = 100) String password,
        @NotBlank @Size(min = 10, max = 30) String phoneWhatsapp,
        @NotNull @Past LocalDate birthDate,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 60) String state,
        String preferredTimezone,
        @NotNull ProgramPlan selectedPlan,
        @NotBlank @Size(min = 5, max = 500) String mainGoal,
        @AssertTrue(message = "O aceite dos termos LGPD é obrigatório") boolean lgpdAccepted
) {}
