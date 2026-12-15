package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.audit.AuditLog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<AuditLog> findByActionIgnoreCaseOrderByCreatedAtDesc(String action, Pageable pageable);
}
