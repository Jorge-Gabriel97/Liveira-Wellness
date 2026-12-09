package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.dto.subscription.SubscriptionSummaryResponse;
import com.livera_Wellness.Livera.Wellness.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/subscriptions")
@RequiredArgsConstructor
@Tag(name = "Assinaturas", description = "Acompanhamento do plano e status da assinatura do cliente")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/me")
    @Operation(summary = "Obter resumo da assinatura atual do cliente autenticado")
    public ResponseEntity<SubscriptionSummaryResponse> getMySubscription(Authentication authentication) {
        return ResponseEntity.ok(subscriptionService.getCurrentSubscriptionByEmail(authentication.getName()));
    }
}
