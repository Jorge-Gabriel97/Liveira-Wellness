package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.consultation.BookingStatus;
import com.livera_Wellness.Livera.Wellness.domain.consultation.ConsultationBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface ConsultationBookingRepository extends JpaRepository<ConsultationBooking, UUID> {

    Optional<ConsultationBooking> findFirstBySubscriptionIdOrderByBookedAtDesc(UUID subscriptionId);

    @Query("""
            SELECT b.id AS id,
                   b.status AS status,
                   b.clientNotes AS clientNotes,
                   b.bookedAt AS bookedAt,
                   s.startTime AS startTime,
                   s.endTime AS endTime,
                   s.meetingUrl AS meetingUrl
            FROM ConsultationBooking b
            JOIN b.slot s
            WHERE b.subscription.user.id = :userId
            ORDER BY b.bookedAt DESC
            LIMIT 1
            """)
    Optional<MyBookingProjection> findLatestBookingByUserId(UUID userId);

    interface MyBookingProjection {
        UUID getId();
        BookingStatus getStatus();
        String getClientNotes();
        Instant getBookedAt();
        Instant getStartTime();
        Instant getEndTime();
        String getMeetingUrl();
    }
}
