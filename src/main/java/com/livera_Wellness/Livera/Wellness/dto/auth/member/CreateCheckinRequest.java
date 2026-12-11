package com.livera_Wellness.Livera.Wellness.dto.member;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreateCheckinRequest(
        @NotNull @Min(1) @Max(52) Integer weekNumber,
        @DecimalMin("20.0") @DecimalMax("400.0") BigDecimal weightKg,
        @NotNull @Min(1) @Max(5) Integer energyLevel,
        @NotNull @Min(1) @Max(5) Integer sleepQuality,
        @NotNull @Min(0) @Max(100) Integer planAdherencePct,
        @Size(max = 2000) String clientNotes
) {}
