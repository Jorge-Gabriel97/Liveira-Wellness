package com.livera_Wellness.Livera.Wellness.dto.member;

import com.livera_Wellness.Livera.Wellness.domain.member.MediaCategory;
import com.livera_Wellness.Livera.Wellness.domain.member.PrivateMediaFile;

import java.time.OffsetDateTime;
import java.util.UUID;

public record PrivateMediaResponse(
        UUID id,
        UUID subscriptionId,
        MediaCategory category,
        String originalFilename,
        String contentType,
        Long sizeBytes,
        String description,
        String downloadUrl,
        OffsetDateTime createdAt
) {
    public static PrivateMediaResponse from(PrivateMediaFile f, String presignedUrl) {
        return new PrivateMediaResponse(
                f.getId(),
                f.getSubscription().getId(),
                f.getCategory(),
                f.getOriginalFilename(),
                f.getContentType(),
                f.getSizeBytes(),
                f.getDescription(),
                presignedUrl,
                f.getCreatedAt()
        );
    }
}
