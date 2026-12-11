CREATE TABLE weekly_checkins (
                                 id UUID PRIMARY KEY,
                                 subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
                                 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                                 week_number INT NOT NULL,
                                 weight_kg NUMERIC(5, 2),
                                 energy_level INT NOT NULL CHECK (energy_level BETWEEN 1 AND 5),
                                 sleep_quality INT NOT NULL CHECK (sleep_quality BETWEEN 1 AND 5),
                                 plan_adherence_pct INT NOT NULL CHECK (plan_adherence_pct BETWEEN 0 AND 100),
                                 client_notes TEXT,
                                 admin_feedback TEXT,
                                 feedback_by UUID REFERENCES users(id),
                                 feedback_at TIMESTAMP WITH TIME ZONE,
                                 created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
                                 CONSTRAINT uq_checkin_subscription_week UNIQUE (subscription_id, week_number)
);

CREATE INDEX idx_weekly_checkins_subscription ON weekly_checkins(subscription_id, week_number DESC);

CREATE TABLE private_media_files (
                                     id UUID PRIMARY KEY,
                                     subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
                                     uploaded_by UUID NOT NULL REFERENCES users(id),
                                     category VARCHAR(30) NOT NULL,
                                     original_filename VARCHAR(255) NOT NULL,
                                     content_type VARCHAR(100) NOT NULL,
                                     size_bytes BIGINT NOT NULL,
                                     object_key VARCHAR(500) NOT NULL UNIQUE,
                                     description VARCHAR(255),
                                     created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_private_media_subscription ON private_media_files(subscription_id, created_at DESC);
