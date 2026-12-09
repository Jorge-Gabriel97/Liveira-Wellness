package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.audit.AuditLog;
import com.livera_Wellness.Livera.Wellness.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional
    public void record(UUID actorUserId, String action, String entityType, UUID entityId, Map<String, Object> metadata) {
        AuditLog log = AuditLog.builder()
                .actorUserId(actorUserId)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .metadata(metadata)
                .build();
        auditLogRepository.save(log);
    }
}
