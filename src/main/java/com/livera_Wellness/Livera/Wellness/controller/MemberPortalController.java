package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.domain.member.MediaCategory;
import com.livera_Wellness.Livera.Wellness.dto.member.*;
import com.livera_Wellness.Livera.Wellness.service.MemberPortalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/member/subscriptions/{subscriptionId}")
@RequiredArgsConstructor
@Tag(name = "Member Portal", description = "Check-ins semanais e mídia privada do membro")
public class MemberPortalController {

    private final MemberPortalService portalService;

    @PostMapping("/checkins")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar check-in semanal")
    public WeeklyCheckinResponse createCheckin(
            @PathVariable UUID subscriptionId,
            @Valid @RequestBody CreateCheckinRequest request,
            Authentication auth
    ) {
        return portalService.submitCheckin(subscriptionId, auth.getName(), request);
    }

    @GetMapping("/checkins")
    @Operation(summary = "Listar check-ins semanais da assinatura")
    public List<WeeklyCheckinResponse> listCheckins(
            @PathVariable UUID subscriptionId,
            Authentication auth
    ) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return portalService.listCheckins(subscriptionId, auth.getName(), isAdmin);
    }

    @PostMapping(value = "/media", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Upload privado de exame, foto de evolução ou protocolo (PDF/JPG/PNG/WEBP)")
    public PrivateMediaResponse uploadMedia(
            @PathVariable UUID subscriptionId,
            @RequestParam MediaCategory category,
            @RequestParam(required = false) String description,
            @RequestPart("file") MultipartFile file,
            Authentication auth
    ) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return portalService.uploadMedia(subscriptionId, auth.getName(), isAdmin, category, description, file);
    }

    @GetMapping("/media")
    @Operation(summary = "Listar arquivos privados com URLs temporárias assinadas (15 min)")
    public List<PrivateMediaResponse> listMedia(
            @PathVariable UUID subscriptionId,
            Authentication auth
    ) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return portalService.listMedia(subscriptionId, auth.getName(), isAdmin);
    }
}
