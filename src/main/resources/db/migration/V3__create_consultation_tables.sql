CREATE TABLE consultation_slots (
                                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                    start_time TIMESTAMPTZ NOT NULL,
                                    end_time TIMESTAMPTZ NOT NULL,
                                    is_available BOOLEAN NOT NULL DEFAULT TRUE,
                                    meeting_url VARCHAR(500),
                                    created_by UUID REFERENCES users(id),
                                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                    CONSTRAINT chk_slot_time_order CHECK (end_time > start_time)
);

CREATE INDEX idx_consultation_slots_available_future
    ON consultation_slots (start_time ASC)
    WHERE is_available = TRUE;

CREATE TABLE consultation_bookings (
                                       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                       subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE RESTRICT,
                                       slot_id UUID NOT NULL UNIQUE REFERENCES consultation_slots(id) ON DELETE RESTRICT,
                                       status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
                                       client_notes TEXT,
                                       admin_notes TEXT,
                                       booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                       CONSTRAINT chk_booking_status CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'))
);

CREATE INDEX idx_consultation_bookings_subscription_id
    ON consultation_bookings (subscription_id);
