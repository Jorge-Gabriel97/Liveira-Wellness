package com.livera_Wellness.Livera.Wellness.dto.consultation;

import com.livera_Wellness.Livera.Wellness.repository.ConsultationSlotRepository.AvailableSlotProjection;

import java.time.Instant;
import java.util.UUID;

public record AvailableSlotResponse(
        UUID id,
        Instant startTime,
        Instant endTime
) {
    public static AvailableSlotResponse fromProjection(AvailableSlotProjection p) {
        return new AvailableSlotResponse(p.getId(), p.getStartTime(), p.getEndTime());
    }
}
