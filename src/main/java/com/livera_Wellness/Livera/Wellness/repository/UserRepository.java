package com.livera_Wellness.Livera.Wellness.repository;

import com.livera_Wellness.Livera.Wellness.domain.user.Role;
import com.livera_Wellness.Livera.Wellness.domain.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCaseAndDeletedAtIsNull(String email);

    boolean existsByEmailIgnoreCaseAndDeletedAtIsNull(String email);

    @Query("""
            SELECT u.id AS id,
                   u.fullName AS fullName,
                   u.email AS email,
                   u.phoneWhatsapp AS phoneWhatsapp,
                   u.birthDate AS birthDate,
                   u.city AS city,
                   u.state AS state,
                   u.preferredTimezone AS preferredTimezone,
                   u.role AS role,
                   u.createdAt AS createdAt
            FROM User u
            WHERE LOWER(u.email) = LOWER(:email)
              AND u.deletedAt IS NULL
            """)
    Optional<UserProfileProjection> findProfileByEmail(String email);

    interface UserProfileProjection {
        UUID getId();
        String getFullName();
        String getEmail();
        String getPhoneWhatsapp();
        LocalDate getBirthDate();
        String getCity();
        String getState();
        String getPreferredTimezone();
        Role getRole();
        Instant getCreatedAt();
    }
}
