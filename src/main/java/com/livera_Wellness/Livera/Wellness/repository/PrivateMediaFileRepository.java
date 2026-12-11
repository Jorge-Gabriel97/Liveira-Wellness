package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.member.PrivateMediaFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PrivateMediaFileRepository extends JpaRepository<PrivateMediaFile, UUID> {

    List<PrivateMediaFile> findAllBySubscriptionIdOrderByCreatedAtDesc(UUID subscriptionId);
}
