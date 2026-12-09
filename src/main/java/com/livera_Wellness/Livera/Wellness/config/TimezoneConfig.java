package com.livera_Wellness.Livera.Wellness.config;

import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.TimeZone;

@Configuration
public class TimezoneConfig {

    public static final ZoneId UTC_ZONE = ZoneId.of("UTC");
    public static final ZoneId BRAZIL_ZONE = ZoneId.of("America/Sao_Paulo");
    public static final ZoneId ITALY_ZONE = ZoneId.of("Europe/Rome");

    @PostConstruct
    public void init() {
        // Garante que toda a JVM e o Hibernate operem exclusivamente em UTC
        TimeZone.setDefault(TimeZone.getTimeZone(UTC_ZONE));
    }

    public static ZonedDateTime toBrazilTime(Instant utcInstant) {
        return utcInstant.atZone(BRAZIL_ZONE);
    }

    public static ZonedDateTime toItalyTime(Instant utcInstant) {
        return utcInstant.atZone(ITALY_ZONE);
    }
}
