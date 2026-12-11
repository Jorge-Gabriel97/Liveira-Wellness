package com.livera_Wellness.Livera.Wellness.controller;

import com.livera_Wellness.Livera.Wellness.dto.member.CheckinFeedbackRequest;
import com.livera_Wellness.Livera.Wellness.dto.member.WeeklyCheckinResponse;
import com.livera_Wellness.Livera.Wellness.service.MemberPortalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/checkins")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Member Management", description = "Feedback clínico nos check-ins dos membros")
public class AdminMemberController {

    private final MemberPortalService portalService;

    @PatchMapping("/{checkinId}/feedback")
    @Operation(summary = "Adicionar feedback da especialista ao check-in semanal")
    public WeeklyCheckinResponse addFeedback(
            @PathVariable UUID checkinId,
            @Valid @RequestBody CheckinFeedbackRequest request,
            Authentication auth
    ) {
        return portalService.addAdminFeedback(checkinId, auth.getName(), request);
    }
}
