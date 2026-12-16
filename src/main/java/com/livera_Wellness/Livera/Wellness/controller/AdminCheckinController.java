package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.dto.admin.AdminCheckinItemResponse;
import com.livera_Wellness.Livera.Wellness.dto.admin.CheckinFeedbackRequest;
import com.livera_Wellness.Livera.Wellness.service.WeeklyCheckinService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/checkins")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Check-ins", description = "Revisão de check-ins semanais e envio de feedback clínico/nutricional")
public class AdminCheckinController {

    private final WeeklyCheckinService weeklyCheckinService;

    @GetMapping
    @Operation(summary = "Listar check-ins semanais dos membros (com filtro opcional de pendentes)")
    public ResponseEntity<List<AdminCheckinItemResponse>> list(
            @RequestParam(defaultValue = "false") boolean onlyPending
    ) {
        return ResponseEntity.ok(weeklyCheckinService.listAllForAdmin(onlyPending));
    }

    @PatchMapping("/{checkinId}/feedback")
    @Operation(summary = "Registrar ou atualizar feedback do especialista em um check-in semanal")
    public ResponseEntity<AdminCheckinItemResponse> respond(
            Authentication authentication,
            @PathVariable UUID checkinId,
            @Valid @RequestBody CheckinFeedbackRequest request
    ) {
        return ResponseEntity.ok(
                weeklyCheckinService.respondWithFeedback(authentication.getName(), checkinId, request)
        );
    }
}
