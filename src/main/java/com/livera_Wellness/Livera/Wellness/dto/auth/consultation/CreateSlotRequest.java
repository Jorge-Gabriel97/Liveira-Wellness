package com.livera_Wellness.Livera.Wellness.dto.consultation;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record CreateSlotRequest(
        @NotNull @Future Instant startTime,
        @NotNull @Future Instant endTime,
        @Size(max = 500) String meetingUrl
) {}
