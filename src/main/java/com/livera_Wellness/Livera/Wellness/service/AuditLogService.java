package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.audit.AuditLog;

import com.livera_Wellness.Livera.Wellness.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(UUID actorUserId, String action, String entityType, UUID entityId, Map<String, Object> metadata) {
        String detailsJson = serializeMetadata(metadata);
        log(actorUserId, null, action, entityType, entityId != null ? entityId.toString() : "N/A", detailsJson);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(UUID actorUserId, String actorEmail, String action, String entityType, String entityId, String details) {
        AuditLog entry = AuditLog.builder()
                .actorUserId(actorUserId)
                .actorEmail(actorEmail != null ? actorEmail : resolveCurrentEmail())
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build();

        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> listLogs(String action, Pageable pageable) {
        if (action != null && !action.isBlank()) {
            return auditLogRepository.findByActionIgnoreCaseOrderByCreatedAtDesc(action.trim(), pageable);
        }
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    private String serializeMetadata(Map<String, Object> metadata) {
        if (metadata == null || metadata.isEmpty()) {
            return null;
        }
        return metadata.entrySet().stream()
                .map(entry -> "\"" + escapeJson(entry.getKey()) + "\":" + formatJsonValue(entry.getValue()))
                .collect(Collectors.joining(",", "{", "}"));
    }

    private String formatJsonValue(Object value) {
        if (value == null) {
            return "null";
        }
        if (value instanceof Number || value instanceof Boolean) {
            return value.toString();
        }
        return "\"" + escapeJson(value.toString()) + "\"";
    }

    private String escapeJson(String input) {
        return input
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    private String resolveCurrentEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getName() != null) {
            return auth.getName();
        }
        return "SYSTEM";
    }
}
