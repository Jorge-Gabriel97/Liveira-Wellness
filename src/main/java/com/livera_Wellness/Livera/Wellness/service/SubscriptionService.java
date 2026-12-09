package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.dto.subscription.SubscriptionSummaryResponse;
import com.livera_Wellness.Livera.Wellness.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    public SubscriptionSummaryResponse getCurrentSubscriptionByEmail(String email) {
        UUID userId = userService.getUserIdByEmail(email);

        return subscriptionRepository.findCurrentSummaryByUserId(userId)
                .map(SubscriptionSummaryResponse::fromProjection)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nenhuma assinatura encontrada"));
    }
}
