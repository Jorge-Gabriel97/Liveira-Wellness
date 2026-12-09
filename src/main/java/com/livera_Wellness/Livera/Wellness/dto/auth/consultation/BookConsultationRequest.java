package com.livera_Wellness.Livera.Wellness.dto.consultation;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record BookConsultationRequest(
        @NotNull UUID slotId,
        @Size(max = 1000) String clientNotes
) {}
