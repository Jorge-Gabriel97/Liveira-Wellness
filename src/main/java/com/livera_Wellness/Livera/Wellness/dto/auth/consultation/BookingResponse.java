package com.livera_Wellness.Livera.Wellness.dto.consultation;

import com.livera_Wellness.Livera.Wellness.repository.ConsultationBookingRepository.MyBookingProjection;

import java.time.Instant;
import java.util.UUID;

public record BookingResponse(
        UUID bookingId,
        String status,
        Instant startTime,
        Instant endTime,
        String meetingUrl,
        String clientNotes,
        Instant bookedAt
) {
    public static BookingResponse fromProjection(MyBookingProjection p) {
        return new BookingResponse(
                p.getId(),
                p.getStatus().name(),
                p.getStartTime(),
                p.getEndTime(),
                p.getMeetingUrl(),
                p.getClientNotes(),
                p.getBookedAt()
        );
    }
}
