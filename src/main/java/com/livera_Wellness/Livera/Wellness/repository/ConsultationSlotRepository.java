package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.consultation.ConsultationSlot;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConsultationSlotRepository extends JpaRepository<ConsultationSlot, UUID> {

    @Query("""
            SELECT s.id AS id,
                   s.startTime AS startTime,
                   s.endTime AS endTime
            FROM ConsultationSlot s
            WHERE s.available = TRUE
              AND s.startTime > :now
            ORDER BY s.startTime ASC
            """)
    List<AvailableSlotProjection> findAllAvailableFutureSlots(Instant now);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ConsultationSlot s WHERE s.id = :id")
    Optional<ConsultationSlot> findByIdForUpdate(UUID id);

    interface AvailableSlotProjection {
        UUID getId();
        Instant getStartTime();
        Instant getEndTime();
    }
}
