package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.consultation.BookingStatus;
import com.livera_Wellness.Livera.Wellness.domain.consultation.ConsultationBooking;
import com.livera_Wellness.Livera.Wellness.domain.consultation.ConsultationSlot;
import com.livera_Wellness.Livera.Wellness.domain.program.Subscription;
import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import com.livera_Wellness.Livera.Wellness.dto.consultation.AvailableSlotResponse;
import com.livera_Wellness.Livera.Wellness.dto.consultation.BookConsultationRequest;
import com.livera_Wellness.Livera.Wellness.dto.consultation.BookingResponse;
import com.livera_Wellness.Livera.Wellness.dto.consultation.CreateSlotRequest;
import com.livera_Wellness.Livera.Wellness.repository.ConsultationBookingRepository;
import com.livera_Wellness.Livera.Wellness.repository.ConsultationSlotRepository;
import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ConsultationService {

    private final ConsultationSlotRepository slotRepository;
    private final ConsultationBookingRepository bookingRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserService userService;

    @Transactional
    public AvailableSlotResponse createSlot(String adminEmail, CreateSlotRequest request) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O horário de término deve ser posterior ao início");
        }

        UUID adminId = userService.getUserIdByEmail(adminEmail);

        ConsultationSlot slot = ConsultationSlot.builder()
                .startTime(request.startTime())
                .endTime(request.endTime())
                .available(true)
                .meetingUrl(request.meetingUrl() != null ? request.meetingUrl().trim() : null)
                .createdBy(adminId)
                .build();

        slot = slotRepository.save(slot);
        return new AvailableSlotResponse(slot.getId(), slot.getStartTime(), slot.getEndTime());
    }

    @Transactional(readOnly = true)
    public List<AvailableSlotResponse> listAvailableSlots() {
        return slotRepository.findAllAvailableFutureSlots(Instant.now()).stream()
                .map(AvailableSlotResponse::fromProjection)
                .toList();
    }

    @Transactional
    public BookingResponse bookConsultation(String clientEmail, BookConsultationRequest request) {
        UUID userId = userService.getUserIdByEmail(clientEmail);

        Subscription subscription = subscriptionRepository.findFirstByUserIdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assinatura não encontrada"));

        if (subscription.getStatus() != SubscriptionStatus.PENDING_BOOKING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Sua assinatura atual não está aguardando agendamento (status atual: " + subscription.getStatus() + ")"
            );
        }

        ConsultationSlot slot = slotRepository.findByIdForUpdate(request.slotId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Horário não encontrado"));

        if (!slot.isAvailable() || !slot.getStartTime().isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este horário não está mais disponível");
        }

        slot.setAvailable(false);
        slotRepository.save(slot);

        ConsultationBooking booking = ConsultationBooking.builder()
                .subscription(subscription)
                .slot(slot)
                .status(BookingStatus.SCHEDULED)
                .clientNotes(request.clientNotes() != null ? request.clientNotes().trim() : null)
                .build();
        booking = bookingRepository.save(booking);

        subscription.setStatus(SubscriptionStatus.PENDING_ASSESSMENT);
        subscription.setUpdatedAt(Instant.now());
        subscriptionRepository.save(subscription);

        return new BookingResponse(
                booking.getId(),
                booking.getStatus().name(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getMeetingUrl(),
                booking.getClientNotes(),
                booking.getBookedAt()
        );
    }

    @Transactional(readOnly = true)
    public BookingResponse getMyBooking(String clientEmail) {
        UUID userId = userService.getUserIdByEmail(clientEmail);
        return bookingRepository.findLatestBookingByUserId(userId)
                .map(BookingResponse::fromProjection)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhum agendamento encontrado"));
    }
}
