package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.dto.consultation.AvailableSlotResponse;
import com.livera_Wellness.Livera.Wellness.dto.consultation.BookConsultationRequest;
import com.livera_Wellness.Livera.Wellness.dto.consultation.BookingResponse;
import com.livera_Wellness.Livera.Wellness.service.ConsultationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/consultations")
@RequiredArgsConstructor
@Tag(name = "Agendamentos", description = "Consulta de horários livres e reserva da avaliação inicial")
public class ConsultationController {

    private final ConsultationService consultationService;

    @GetMapping("/slots/available")
    @Operation(summary = "Listar horários futuros disponíveis para avaliação")
    public ResponseEntity<List<AvailableSlotResponse>> listAvailable() {
        return ResponseEntity.ok(consultationService.listAvailableSlots());
    }

    @PostMapping("/book")
    @Operation(summary = "Agendar avaliação inicial em um horário disponível")
    public ResponseEntity<BookingResponse> book(
            Authentication authentication,
            @Valid @RequestBody BookConsultationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(consultationService.bookConsultation(authentication.getName(), request));
    }

    @GetMapping("/me")
    @Operation(summary = "Consultar o agendamento de avaliação do cliente autenticado")
    public ResponseEntity<BookingResponse> getMyBooking(Authentication authentication) {
        return ResponseEntity.ok(consultationService.getMyBooking(authentication.getName()));
    }
}
