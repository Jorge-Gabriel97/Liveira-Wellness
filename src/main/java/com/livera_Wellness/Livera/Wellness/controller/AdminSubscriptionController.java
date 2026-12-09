package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.domain.program.SubscriptionStatus;
import com.livera_Wellness.Livera.Wellness.dto.admin.ActivateSubscriptionRequest;
import com.livera_Wellness.Livera.Wellness.dto.admin.AdminSubscriptionItemResponse;
import com.livera_Wellness.Livera.Wellness.dto.admin.ApproveSubscriptionRequest;
import com.livera_Wellness.Livera.Wellness.dto.subscription.SubscriptionSummaryResponse;
import com.livera_Wellness.Livera.Wellness.service.AdminSubscriptionService;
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
@RequestMapping("/api/v1/admin/subscriptions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Assinaturas", description = "Fila operacional, aprovação pós-avaliação e ativação de planos")
public class AdminSubscriptionController {

    private final AdminSubscriptionService adminSubscriptionService;

    @GetMapping
    @Operation(summary = "Listar assinaturas com filtro opcional por status")
    public ResponseEntity<List<AdminSubscriptionItemResponse>> list(
            @RequestParam(required = false) SubscriptionStatus status
    ) {
        return ResponseEntity.ok(adminSubscriptionService.listSubscriptions(status));
    }

    @PatchMapping("/{subscriptionId}/approve")
    @Operation(summary = "Aprovar plano após avaliação inicial e liberar link de pagamento")
    public ResponseEntity<SubscriptionSummaryResponse> approve(
            Authentication authentication,
            @PathVariable UUID subscriptionId,
            @Valid @RequestBody ApproveSubscriptionRequest request
    ) {
        return ResponseEntity.ok(
                adminSubscriptionService.approveAfterAssessment(authentication.getName(), subscriptionId, request)
        );
    }

    @PatchMapping("/{subscriptionId}/activate")
    @Operation(summary = "Confirmar pagamento e ativar assinatura do cliente")
    public ResponseEntity<SubscriptionSummaryResponse> activate(
            Authentication authentication,
            @PathVariable UUID subscriptionId,
            @Valid @RequestBody ActivateSubscriptionRequest request
    ) {
        return ResponseEntity.ok(
                adminSubscriptionService.activateSubscription(authentication.getName(), subscriptionId, request)
        );
    }
}
