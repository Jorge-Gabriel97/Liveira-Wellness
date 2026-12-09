CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE user_role AS ENUM ('CLIENT', 'ADMIN');
CREATE TYPE program_plan AS ENUM ('START', 'ESSENTIAL', 'ADVANCED');
CREATE TYPE subscription_status AS ENUM (
    'PENDING_BOOKING',
    'PENDING_ASSESSMENT',
    'APPROVED_AWAITING_PAYMENT',
    'PAID_AWAITING_KIT',
    'ACTIVE',
    'EXPIRED',
    'CANCELLED'
);

-- Users
CREATE TABLE users (
                       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                       full_name VARCHAR(150) NOT NULL,
                       email VARCHAR(180) NOT NULL,
                       password_hash VARCHAR(255) NOT NULL,
                       phone_whatsapp VARCHAR(30) NOT NULL,
                       birth_date DATE NOT NULL,
                       city VARCHAR(100) NOT NULL,
                       state VARCHAR(60) NOT NULL,
                       preferred_timezone VARCHAR(50) NOT NULL DEFAULT 'America/Sao_Paulo',
                       role user_role NOT NULL DEFAULT 'CLIENT',
                       is_active BOOLEAN NOT NULL DEFAULT TRUE,
                       failed_login_count SMALLINT NOT NULL DEFAULT 0,
                       locked_until TIMESTAMPTZ,
                       lgpd_accepted_at TIMESTAMPTZ NOT NULL,
                       lgpd_policy_version VARCHAR(20) NOT NULL DEFAULT '1.0',
                       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       deleted_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX ux_users_email_active ON users (LOWER(email)) WHERE deleted_at IS NULL;

-- Subscriptions
CREATE TABLE subscriptions (
                               id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                               user_id UUID NOT NULL REFERENCES users(id),
                               selected_plan program_plan NOT NULL,
                               approved_plan program_plan,
                               main_goal VARCHAR(500) NOT NULL,
                               status subscription_status NOT NULL DEFAULT 'PENDING_BOOKING',
                               is_renewal BOOLEAN NOT NULL DEFAULT FALSE,
                               previous_subscription_id UUID REFERENCES subscriptions(id),
                               approved_price_brl NUMERIC(10, 2),
                               payment_link VARCHAR(500),
                               external_payment_id VARCHAR(150),
                               paid_at TIMESTAMPTZ,
                               kit_dispatched_at TIMESTAMPTZ,
                               kit_tracking_code VARCHAR(100),
                               start_date DATE,
                               end_date DATE,
                               renewal_notified_at TIMESTAMPTZ,
                               created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                               updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
