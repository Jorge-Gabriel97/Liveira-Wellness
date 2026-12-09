package com.livera_Wellness.Livera.Wellness.dto.admin;

import com.livera_Wellness.Livera.Wellness.domain.program.ProgramPlan;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ApproveSubscriptionRequest(
        @NotNull ProgramPlan approvedPlan,
        @NotNull @DecimalMin("0.01") BigDecimal approvedPriceBrl,
        @NotBlank @Size(max = 500) String paymentLink,
        @Size(max = 1000) String adminNotes
) {}
