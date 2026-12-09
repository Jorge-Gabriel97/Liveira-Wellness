package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.dto.consultation.AvailableSlotResponse;
import com.livera_Wellness.Livera.Wellness.dto.consultation.CreateSlotRequest;
import com.livera_Wellness.Livera.Wellness.service.ConsultationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/consultations")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Agendamentos", description = "Gestão de janelas de horários para avaliações iniciais")
public class AdminConsultationController {

    private final ConsultationService consultationService;

    @PostMapping("/slots")
    @Operation(summary = "Criar novo horário disponível para avaliação (Apenas ADMIN)")
    public ResponseEntity<AvailableSlotResponse> createSlot(
            Authentication authentication,
            @Valid @RequestBody CreateSlotRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(consultationService.createSlot(authentication.getName(), request));
    }
}
