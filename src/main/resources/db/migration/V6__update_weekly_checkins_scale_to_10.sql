ALTER TABLE weekly_checkins
    DROP CONSTRAINT IF EXISTS weekly_checkins_energy_level_check,
    DROP CONSTRAINT IF EXISTS weekly_checkins_sleep_quality_check;

ALTER TABLE weekly_checkins
    ADD CONSTRAINT weekly_checkins_energy_level_check
        CHECK (energy_level BETWEEN 1 AND 10),
    ADD CONSTRAINT weekly_checkins_sleep_quality_check
        CHECK (sleep_quality BETWEEN 1 AND 10);
