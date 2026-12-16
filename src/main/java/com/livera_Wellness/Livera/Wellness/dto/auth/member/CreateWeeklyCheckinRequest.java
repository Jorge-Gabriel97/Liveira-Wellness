package com.livera_Wellness.Livera.Wellness.dto.member;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CreateWeeklyCheckinRequest(
        @NotNull @Min(1) Integer weekNumber,
        @DecimalMin("20.0") @DecimalMax("500.0") BigDecimal weightKg,
        @NotNull @Min(1) @Max(10) Integer energyLevel,
        @NotNull @Min(1) @Max(10) Integer sleepQuality,
        @NotNull @Min(0) @Max(100) Integer planAdherencePct,
        @Size(max = 2000) String clientNotes
) {}
