package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.dto.member.CreateWeeklyCheckinRequest;
import com.livera_Wellness.Livera.Wellness.dto.member.WeeklyCheckinResponse;
import com.livera_Wellness.Livera.Wellness.service.WeeklyCheckinService;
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
@RequestMapping("/api/v1/checkins")
@RequiredArgsConstructor
@Tag(name = "Check-ins Semanais", description = "Envio e acompanhamento semanal de evolução do membro")
public class WeeklyCheckinController {

    private final WeeklyCheckinService weeklyCheckinService;

    @PostMapping
    @Operation(summary = "Enviar check-in semanal da assinatura ativa")
    public ResponseEntity<WeeklyCheckinResponse> submit(
            Authentication authentication,
            @Valid @RequestBody CreateWeeklyCheckinRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(weeklyCheckinService.submitCheckin(authentication.getName(), request));
    }

    @GetMapping("/me")
    @Operation(summary = "Listar todos os check-ins enviados na assinatura atual")
    public ResponseEntity<List<WeeklyCheckinResponse>> listMine(Authentication authentication) {
        return ResponseEntity.ok(weeklyCheckinService.listMyCheckins(authentication.getName()));
    }
}
