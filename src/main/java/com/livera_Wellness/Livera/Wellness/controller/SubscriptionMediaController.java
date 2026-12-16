package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.domain.member.MediaCategory;
import com.livera_Wellness.Livera.Wellness.dto.member.PrivateMediaResponse;
import com.livera_Wellness.Livera.Wellness.service.AuditLogService;
import com.livera_Wellness.Livera.Wellness.service.MemberPortalService;
import com.livera_Wellness.Livera.Wellness.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/subscriptions/{subscriptionId}/media")
@RequiredArgsConstructor
@Tag(name = "Mídia & Evolução", description = "Upload e visualização privada de fotos de progresso, protocolos e exames via S3")
public class SubscriptionMediaController {

    private final MemberPortalService memberPortalService;
    private final UserService userService;
    private final AuditLogService auditLogService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Enviar foto de evolução, protocolo ou exame para o storage privado S3")
    public ResponseEntity<PrivateMediaResponse> upload(
            Authentication authentication,
            @PathVariable UUID subscriptionId,
            @RequestParam(defaultValue = "PROGRESS_PHOTO") MediaCategory category,
            @RequestParam(required = false) String description,
            @RequestPart("file") MultipartFile file
    ) {
        boolean isAdmin = hasAdminRole(authentication);
        PrivateMediaResponse response = memberPortalService.uploadMedia(
                subscriptionId,
                authentication.getName(),
                isAdmin,
                category,
                description,
                file
        );

        UUID actorId = userService.getUserIdByEmail(authentication.getName());
        auditLogService.record(
                actorId,
                "MEDIA_UPLOADED",
                "PRIVATE_MEDIA_FILE",
                response.id(),
                Map.of(
                        "subscriptionId", subscriptionId.toString(),
                        "category", category.name(),
                        "filename", response.originalFilename()
                )
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar arquivos privados e gerar URLs pré-assinadas temporárias (15 min)")
    public ResponseEntity<List<PrivateMediaResponse>> list(
            Authentication authentication,
            @PathVariable UUID subscriptionId
    ) {
        boolean isAdmin = hasAdminRole(authentication);
        return ResponseEntity.ok(
                memberPortalService.listMedia(subscriptionId, authentication.getName(), isAdmin)
        );
    }

    private boolean hasAdminRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
