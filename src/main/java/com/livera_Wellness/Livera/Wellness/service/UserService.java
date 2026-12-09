package com.livera_Wellness.Livera.Wellness.service;

import com.livera_Wellness.Livera.Wellness.domain.user.User;
import com.livera_Wellness.Livera.Wellness.dto.user.UpdateUserProfileRequest;
import com.livera_Wellness.Livera.Wellness.dto.user.UserProfileResponse;
import com.livera_Wellness.Livera.Wellness.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserProfileResponse getProfileByEmail(String email) {
        return userRepository.findProfileByEmail(email)
                .map(UserProfileResponse::fromProjection)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    @Transactional(readOnly = true)
    public UUID getUserIdByEmail(String email) {
        return userRepository.findProfileByEmail(email)
                .map(UserRepository.UserProfileProjection::getId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    @Transactional
    public UserProfileResponse updateProfile(String email, UpdateUserProfileRequest request) {
        User user = userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }
        if (request.phoneWhatsapp() != null && !request.phoneWhatsapp().isBlank()) {
            user.setPhoneWhatsapp(request.phoneWhatsapp().trim());
        }
        if (request.city() != null && !request.city().isBlank()) {
            user.setCity(request.city().trim());
        }
        if (request.state() != null && !request.state().isBlank()) {
            user.setState(request.state().trim());
        }
        if (request.preferredTimezone() != null && !request.preferredTimezone().isBlank()) {
            user.setPreferredTimezone(request.preferredTimezone().trim());
        }

        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneWhatsapp(),
                user.getBirthDate(),
                user.getCity(),
                user.getState(),
                user.getPreferredTimezone(),
                user.getRole().name(),
                user.getCreatedAt()
        );
    }
}
