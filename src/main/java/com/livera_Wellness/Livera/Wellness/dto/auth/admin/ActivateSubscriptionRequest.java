package com.livera_Wellness.Livera.Wellness.dto.admin;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ActivateSubscriptionRequest(
        @NotNull LocalDate startDate,
        @NotNull @Min(1) Integer durationDays,
        @Size(max = 100) String kitTrackingCode
) {}
