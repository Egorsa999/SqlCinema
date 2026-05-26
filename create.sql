-- ============================================================================
-- SqlCinema — Stage 2
-- Complete schema + indexes + views + functions + triggers + sample data
--
-- Run order: this script is self-contained. To reset everything first,
-- run clear.sql, then this file.
-- ============================================================================


-- ============================================================================
-- 1. CORE TABLES
-- ============================================================================

CREATE TABLE countries (
    country_id SERIAL PRIMARY KEY,
    name       VARCHAR(100) UNIQUE NOT NULL,
    iso_code   CHAR(2) UNIQUE
);

CREATE TABLE users (
    user_id        SERIAL PRIMARY KEY,
    name           VARCHAR(255) NOT NULL,
    surname        VARCHAR(255) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    email          VARCHAR(255) UNIQUE NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    country_id     INT REFERENCES countries(country_id) NOT NULL,
    is_active      BOOLEAN DEFAULT TRUE NOT NULL,
    is_admin       BOOLEAN DEFAULT FALSE NOT NULL
);

CREATE TABLE profiles (
    profile_id    SERIAL PRIMARY KEY,
    user_id       INT REFERENCES users(user_id) ON DELETE CASCADE NOT NULL,
    profile_name  VARCHAR(255) NOT NULL,
    is_child      BOOLEAN NOT NULL
);

CREATE TABLE subscription_plans (
    plan_id         SERIAL PRIMARY KEY,
    plan_name       VARCHAR(100) NOT NULL,
    price           DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    max_resolution  VARCHAR(20) NOT NULL,
    max_screens     INT NOT NULL CHECK (max_screens > 0),
    valid_from      DATE NOT NULL DEFAULT CURRENT_DATE,
    valid_to        DATE,
    CONSTRAINT chk_plan_validity     CHECK (valid_to IS NULL OR valid_to > valid_from),
    CONSTRAINT chk_plan_resolution   CHECK (max_resolution IN ('480p', '720p', '1080p', '4K'))
);

CREATE TABLE user_subscriptions (
    subscription_id  SERIAL PRIMARY KEY,
    user_id          INT REFERENCES users(user_id) ON DELETE CASCADE NOT NULL,
    plan_id          INT REFERENCES subscription_plans(plan_id) NOT NULL,
    start_date       DATE NOT NULL,
    end_date         DATE,
    is_active        BOOLEAN DEFAULT TRUE NOT NULL,
    CONSTRAINT chk_subscription_dates CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE TABLE transactions (
    transaction_id    SERIAL PRIMARY KEY,
    user_id           INT REFERENCES users(user_id) ON DELETE CASCADE NOT NULL,
    plan_id           INT REFERENCES subscription_plans(plan_id),
    amount            DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
    transaction_date  TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status            VARCHAR(20) NOT NULL,
    CONSTRAINT chk_transaction_status CHECK (status IN ('pending', 'completed', 'failed', 'refunded'))
);

CREATE TABLE media_content (
    content_id     SERIAL PRIMARY KEY,
    title          VARCHAR(255) NOT NULL,
    description    TEXT,
    release_year   INT NOT NULL CHECK (release_year BETWEEN 1888 AND 2100),
    age_rating     VARCHAR(10) NOT NULL,
    total_seasons  INT DEFAULT 1 NOT NULL CHECK (total_seasons >= 1),
    content_type   VARCHAR(20) NOT NULL,
    poster_url     TEXT,
    backdrop_url   TEXT,
    CONSTRAINT chk_age_rating   CHECK (age_rating IN ('G', 'PG', 'PG-13', 'R', 'NC-17',
                                                       'TV-Y', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA')),
    CONSTRAINT chk_content_type CHECK (content_type IN ('movie', 'series'))
);

CREATE TABLE seasons (
    season_id      SERIAL PRIMARY KEY,
    content_id     INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    season_number  INT NOT NULL CHECK (season_number >= 1),
    title          VARCHAR(150),
    UNIQUE (content_id, season_number)
);

CREATE TABLE episodes (
    episode_id        SERIAL PRIMARY KEY,
    season_id         INT REFERENCES seasons(season_id) ON DELETE CASCADE NOT NULL,
    episode_number    INT NOT NULL CHECK (episode_number >= 1),
    title             VARCHAR(255) NOT NULL,
    duration_seconds  INT NOT NULL CHECK (duration_seconds >= 0),
    UNIQUE (season_id, episode_number)
);

CREATE TABLE languages (
    language_id  SERIAL PRIMARY KEY,
    code         VARCHAR(10) UNIQUE NOT NULL,
    name         VARCHAR(50) NOT NULL
);

CREATE TABLE dubbing_studios (
    studio_id  SERIAL PRIMARY KEY,
    name       VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE video_streams (
    stream_id   SERIAL PRIMARY KEY,
    episode_id  INT REFERENCES episodes(episode_id) ON DELETE CASCADE NOT NULL,
    resolution  VARCHAR(20) NOT NULL,
    video_url   VARCHAR(255) NOT NULL,
    UNIQUE (episode_id, resolution),
    CONSTRAINT chk_resolution CHECK (resolution IN ('480p', '720p', '1080p', '4K'))
);

-- audio_tracks: composite PK, no surrogate key
CREATE TABLE audio_tracks (
    episode_id    INT REFERENCES episodes(episode_id) ON DELETE CASCADE NOT NULL,
    language_id   INT REFERENCES languages(language_id) NOT NULL,
    studio_id     INT REFERENCES dubbing_studios(studio_id),
    audio_url     VARCHAR(255) NOT NULL,
    is_original   BOOLEAN DEFAULT FALSE NOT NULL,
    PRIMARY KEY (episode_id, language_id, is_original)
);

CREATE TABLE subtitles (
    episode_id   INT REFERENCES episodes(episode_id) ON DELETE CASCADE NOT NULL,
    language_id  INT REFERENCES languages(language_id) NOT NULL,
    file_url     VARCHAR(255) NOT NULL,
    PRIMARY KEY (episode_id, language_id)
);

CREATE TABLE genres (
    genre_id  SERIAL PRIMARY KEY,
    name      VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE content_genres (
    content_id  INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    genre_id    INT REFERENCES genres(genre_id) NOT NULL,
    PRIMARY KEY (content_id, genre_id)
);

CREATE TABLE persons (
    person_id         SERIAL PRIMARY KEY,
    full_name         VARCHAR(255) NOT NULL,
    birth_date        DATE,
    death_date        DATE,
    birth_country_id  INT REFERENCES countries(country_id),
    bio               TEXT,
    CONSTRAINT chk_person_dates CHECK (death_date IS NULL OR birth_date IS NULL OR death_date >= birth_date)
);

CREATE TABLE roles (
    role_id    SERIAL PRIMARY KEY,
    role_name  VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE content_cast (
    content_id      INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    person_id       INT REFERENCES persons(person_id) NOT NULL,
    role_id         INT REFERENCES roles(role_id) NOT NULL,
    character_name  VARCHAR(255),
    PRIMARY KEY (content_id, person_id, role_id)
);

-- watch_history: composite PK (profile_id, episode_id), no surrogate
CREATE TABLE watch_history (
    profile_id        INT REFERENCES profiles(profile_id) ON DELETE CASCADE NOT NULL,
    episode_id        INT REFERENCES episodes(episode_id) ON DELETE CASCADE NOT NULL,
    progress_seconds  INT DEFAULT 0 NOT NULL CHECK (progress_seconds >= 0),
    last_watched_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_completed      BOOLEAN DEFAULT FALSE NOT NULL,
    PRIMARY KEY (profile_id, episode_id)
);

CREATE TABLE ratings (
    rating_id   SERIAL PRIMARY KEY,
    profile_id  INT REFERENCES profiles(profile_id) ON DELETE CASCADE NOT NULL,
    content_id  INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    score       INT CHECK (score BETWEEN 1 AND 10) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (profile_id, content_id)
);

CREATE TABLE comments (
    comment_id    SERIAL PRIMARY KEY,
    profile_id    INT REFERENCES profiles(profile_id) ON DELETE CASCADE NOT NULL,
    content_id    INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    comment_text  TEXT NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE watchlist (
    watchlist_id  SERIAL PRIMARY KEY,
    profile_id    INT REFERENCES profiles(profile_id) ON DELETE CASCADE NOT NULL,
    content_id    INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    added_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (profile_id, content_id)
);

-- ============================================================================
-- 2. EXTRA TABLES (Stage 2 enhancements)
-- ============================================================================

-- active concurrent streams; consumed by trg_check_screen_limit
CREATE TABLE active_streams (
    stream_id   SERIAL PRIMARY KEY,
    user_id     INT REFERENCES users(user_id) ON DELETE CASCADE NOT NULL,
    profile_id  INT REFERENCES profiles(profile_id) ON DELETE CASCADE NOT NULL,
    episode_id  INT REFERENCES episodes(episode_id) ON DELETE CASCADE NOT NULL,
    started_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- notifications: emitted by triggers (e.g. new season of a watched series)
CREATE TABLE notifications (
    notification_id  SERIAL PRIMARY KEY,
    user_id          INT REFERENCES users(user_id) ON DELETE CASCADE NOT NULL,
    message          TEXT NOT NULL,
    is_read          BOOLEAN DEFAULT FALSE NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- geo-availability per country
CREATE TABLE content_availability (
    content_id      INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    country_id      INT REFERENCES countries(country_id) NOT NULL,
    available_from  DATE NOT NULL DEFAULT CURRENT_DATE,
    available_to    DATE,
    PRIMARY KEY (content_id, country_id),
    CONSTRAINT chk_availability_dates CHECK (available_to IS NULL OR available_to >= available_from)
);

-- personalized recommendations
CREATE TABLE recommendations (
    profile_id  INT REFERENCES profiles(profile_id) ON DELETE CASCADE NOT NULL,
    content_id  INT REFERENCES media_content(content_id) ON DELETE CASCADE NOT NULL,
    score       DECIMAL(5,2) NOT NULL,
    reason      VARCHAR(255),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    PRIMARY KEY (profile_id, content_id)
);


-- ============================================================================
-- 3. INDEXES
-- ============================================================================

CREATE INDEX idx_content_title         ON media_content(title);
CREATE INDEX idx_content_type          ON media_content(content_type);
CREATE INDEX idx_content_release_year  ON media_content(release_year);
CREATE INDEX idx_episodes_season       ON episodes(season_id);
CREATE INDEX idx_watch_history_prof    ON watch_history(profile_id);
CREATE INDEX idx_watch_history_time    ON watch_history(last_watched_at);
CREATE INDEX idx_ratings_content       ON ratings(content_id);
CREATE INDEX idx_user_subs_user        ON user_subscriptions(user_id);
CREATE INDEX idx_user_subs_active      ON user_subscriptions(user_id, is_active);
CREATE INDEX idx_audio_episode         ON audio_tracks(episode_id);
CREATE INDEX idx_subtitles_episode     ON subtitles(episode_id);
CREATE INDEX idx_video_streams_episode ON video_streams(episode_id);
CREATE INDEX idx_transactions_user     ON transactions(user_id, transaction_date DESC);
CREATE INDEX idx_active_streams_user   ON active_streams(user_id);
CREATE INDEX idx_notifications_user    ON notifications(user_id, is_read);
CREATE INDEX idx_content_cast_person   ON content_cast(person_id);
CREATE INDEX idx_persons_name          ON persons(full_name);


-- ============================================================================
-- 4. SAMPLE DATA
--    (Inserted before triggers are created so that historic/seed rows
--    aren't blocked by business-rule triggers.)
-- ============================================================================

-- Countries
INSERT INTO countries (name, iso_code) VALUES
    ('United States',  'US'),
    ('United Kingdom', 'GB'),
    ('Poland',         'PL'),
    ('Canada',         'CA'),
    ('Australia',      'AU'),
    ('Germany',        'DE'),
    ('France',         'FR'),
    ('Spain',          'ES'),
    ('Japan',          'JP'),
    ('Brazil',         'BR');

-- Languages
INSERT INTO languages (code, name) VALUES
    ('en', 'English'),
    ('pl', 'Polish'),
    ('es', 'Spanish'),
    ('de', 'German'),
    ('fr', 'French'),
    ('ja', 'Japanese'),
    ('pt', 'Portuguese');

-- Dubbing studios
INSERT INTO dubbing_studios (name) VALUES
    ('Original Audio'),
    ('Netflix Studio'),
    ('VoiceOver PL'),
    ('Red Head Sound'),
    ('Studio Cinema'),
    ('Iyuno Media Group');

-- Subscription plans
INSERT INTO subscription_plans (plan_name, price, max_resolution, max_screens, valid_from, valid_to) VALUES
    ('Basic',    9.99,  '720p',  1, '2024-01-01', NULL),
    ('Standard', 15.49, '1080p', 2, '2024-01-01', NULL),
    ('Premium',  22.99, '4K',    4, '2024-01-01', NULL),
    ('Legacy',   7.99,  '480p',  1, '2020-01-01', '2024-01-01');

-- Genres
INSERT INTO genres (name) VALUES
    ('Sci-Fi'),
    ('Drama'),
    ('Action'),
    ('Comedy'),
    ('Thriller'),
    ('Fantasy'),
    ('Crime'),
    ('Romance'),
    ('Horror'),
    ('Documentary'),
    ('Animation'),
    ('Adventure');

-- Roles
INSERT INTO roles (role_name) VALUES
    ('Actor'),
    ('Director'),
    ('Producer'),
    ('Writer'),
    ('Composer');

-- Users (passwords: 'password123' for everyone, 'admin123' for the admin)
-- admin@sqlcinema.com / admin123  (is_admin = TRUE)
-- all others / password123
INSERT INTO users (name, surname, password_hash, email, country_id, is_active, is_admin) VALUES
    ('Admin',    'Root',       '$2b$10$GeLmlVuOr/pLeA0CkIIbiOv2hF7fO.wHZef09t3GzP/puqyOneZPa', 'admin@sqlcinema.com',  1, TRUE, TRUE),
    ('John',     'Smith',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'john.smith@example.com',     1, TRUE, FALSE),
    ('Emma',     'Johnson',    '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'emma.j@example.com',         2, TRUE, FALSE),
    ('Piotr',    'Kowalski',   '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'p.kowalski@example.com',     3, TRUE, FALSE),
    ('Michael',  'Brown',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'mikeb@example.com',          4, TRUE, FALSE),
    ('Sophia',   'Williams',   '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'sophia.w@example.com',       5, FALSE, FALSE),
    ('Liam',     'Anderson',   '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'liam.a@example.com',         1, TRUE, FALSE),
    ('Olivia',   'Martinez',   '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'olivia.m@example.com',       8, TRUE, FALSE),
    ('Noah',     'Davis',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'noah.d@example.com',         1, TRUE, FALSE),
    ('Ava',      'Garcia',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'ava.g@example.com',          8, TRUE, FALSE),
    ('Elijah',   'Rodriguez',  '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'elijah.r@example.com',       1, TRUE, FALSE),
    ('Isabella', 'Wilson',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'isabella.w@example.com',     2, TRUE, FALSE),
    ('Lucas',    'Schmidt',    '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'lucas.s@example.com',        6, TRUE, FALSE),
    ('Mia',      'Müller',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'mia.m@example.com',          6, TRUE, FALSE),
    ('Mason',    'Dupont',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'mason.d@example.com',        7, TRUE, FALSE),
    ('Amelia',   'Bernard',    '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'amelia.b@example.com',       7, TRUE, FALSE),
    ('Ethan',    'Nowak',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'ethan.n@example.com',        3, TRUE, FALSE),
    ('Harper',   'Wójcik',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'harper.w@example.com',       3, TRUE, FALSE),
    ('Logan',    'Tanaka',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'logan.t@example.com',        9, TRUE, FALSE),
    ('Evelyn',   'Suzuki',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'evelyn.s@example.com',       9, TRUE, FALSE),
    ('Alexander','Silva',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'alex.s@example.com',         10, TRUE, FALSE),
    ('Charlotte','Costa',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'charlotte.c@example.com',    10, TRUE, FALSE),
    ('James',    'Taylor',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'james.t@example.com',        2, TRUE, FALSE),
    ('Abigail',  'Thomas',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'abigail.t@example.com',      2, TRUE, FALSE),
    ('Benjamin', 'Walker',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'benjamin.w@example.com',     4, TRUE, FALSE),
    ('Emily',    'Hall',       '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'emily.h@example.com',        4, TRUE, FALSE),
    ('Henry',    'Allen',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'henry.a@example.com',        5, TRUE, FALSE),
    ('Ella',     'Young',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'ella.y@example.com',         5, TRUE, FALSE),
    ('Daniel',   'King',       '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'daniel.k@example.com',       1, TRUE, FALSE),
    ('Grace',    'Wright',     '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'grace.w@example.com',        2, TRUE, FALSE),
    ('Owen',     'Lopez',      '$2b$10$S7ei9QQt0Me07Ws6zCKHA.qJyrXv5x6D/.wTWej5.JD5zl3V1GuTa', 'owen.l@example.com',         8, TRUE, FALSE);

-- Profiles (each user gets 1–3 profiles, some include child profiles)
INSERT INTO profiles (user_id, profile_name, is_child) VALUES
    (1,  'Admin',           FALSE),
    (2,  'John',            FALSE),
    (2,  'Kids',            TRUE),
    (3,  'Emma',            FALSE),
    (3,  'Family',          FALSE),
    (4,  'Piotr',           FALSE),
    (5,  'Mike',            FALSE),
    (5,  'Sarah',           FALSE),
    (5,  'Mike Jr.',        TRUE),
    (6,  'Sophia',          FALSE),
    (7,  'Liam',            FALSE),
    (8,  'Olivia',          FALSE),
    (8,  'Little Olivia',   TRUE),
    (9,  'Noah',            FALSE),
    (10, 'Ava',             FALSE),
    (11, 'Elijah',          FALSE),
    (12, 'Isabella',        FALSE),
    (13, 'Lucas',           FALSE),
    (13, 'Lucas Kids',      TRUE),
    (14, 'Mia',             FALSE),
    (15, 'Mason',           FALSE),
    (16, 'Amelia',          FALSE),
    (17, 'Ethan',           FALSE),
    (18, 'Harper',          FALSE),
    (19, 'Logan',           FALSE),
    (20, 'Evelyn',          FALSE),
    (21, 'Alexander',       FALSE),
    (22, 'Charlotte',       FALSE),
    (23, 'James',           FALSE),
    (24, 'Abigail',         FALSE),
    (25, 'Benjamin',        FALSE),
    (26, 'Emily',           FALSE),
    (27, 'Henry',           FALSE),
    (28, 'Ella',            FALSE),
    (29, 'Daniel',          FALSE),
    (30, 'Grace',           FALSE),
    (31, 'Owen',            FALSE);

-- User subscriptions
INSERT INTO user_subscriptions (user_id, plan_id, start_date, end_date, is_active) VALUES
    (1,  3, '2026-01-01', '2026-12-31', TRUE),
    (2,  3, '2026-01-01', '2026-12-31', TRUE),
    (3,  2, '2026-03-15', '2026-06-15', TRUE),
    (4,  1, '2026-04-01', '2026-07-01', TRUE),
    (5,  3, '2025-11-01', '2026-11-01', TRUE),
    (7,  2, '2026-02-10', '2026-08-10', TRUE),
    (8,  3, '2026-01-15', '2026-07-15', TRUE),
    (9,  1, '2026-03-01', '2026-06-01', TRUE),
    (10, 2, '2026-02-20', '2026-08-20', TRUE),
    (11, 3, '2026-01-05', '2026-07-05', TRUE),
    (12, 2, '2026-03-12', '2026-09-12', TRUE),
    (13, 1, '2026-04-08', '2026-07-08', TRUE),
    (14, 3, '2026-02-25', '2026-08-25', TRUE),
    (15, 2, '2026-01-30', '2026-07-30', TRUE),
    (16, 1, '2026-03-18', '2026-06-18', TRUE),
    (17, 3, '2026-02-14', '2026-08-14', TRUE),
    (18, 2, '2026-04-10', '2026-10-10', TRUE),
    (19, 1, '2025-12-01', '2026-03-01', FALSE),
    (20, 3, '2026-01-22', '2026-07-22', TRUE),
    (21, 2, '2026-03-05', '2026-06-05', TRUE),
    (22, 1, '2026-02-17', '2026-05-17', FALSE),
    (23, 3, '2026-04-02', '2026-10-02', TRUE),
    (24, 2, '2026-01-28', '2026-07-28', TRUE);

-- Transactions (linked to plans)
INSERT INTO transactions (user_id, plan_id, amount, transaction_date, status) VALUES
    (1,  3, 22.99, '2026-01-01 10:00:00', 'completed'),
    (2,  3, 22.99, '2026-01-01 11:00:00', 'completed'),
    (3,  2, 15.49, '2026-03-15 09:30:00', 'completed'),
    (4,  1,  9.99, '2026-04-01 14:20:00', 'completed'),
    (5,  3, 22.99, '2025-11-01 08:00:00', 'completed'),
    (6,  2, 15.49, '2026-04-12 12:00:00', 'failed'),
    (7,  2, 15.49, '2026-02-10 10:15:00', 'completed'),
    (8,  3, 22.99, '2026-01-15 16:40:00', 'completed'),
    (9,  1,  9.99, '2026-03-01 07:25:00', 'completed'),
    (10, 2, 15.49, '2026-02-20 18:00:00', 'completed'),
    (11, 3, 22.99, '2026-01-05 11:30:00', 'completed'),
    (12, 2, 15.49, '2026-03-12 13:50:00', 'completed'),
    (13, 1,  9.99, '2026-04-08 20:00:00', 'completed'),
    (14, 3, 22.99, '2026-02-25 09:00:00', 'completed'),
    (15, 2, 15.49, '2026-01-30 21:45:00', 'completed'),
    (16, 1,  9.99, '2026-03-18 06:30:00', 'completed'),
    (17, 3, 22.99, '2026-02-14 19:15:00', 'completed'),
    (18, 2, 15.49, '2026-04-10 17:00:00', 'completed'),
    (19, 1,  9.99, '2025-12-01 10:00:00', 'completed'),
    (20, 3, 22.99, '2026-01-22 22:00:00', 'completed'),
    (21, 2, 15.49, '2026-03-05 15:00:00', 'completed'),
    (22, 1,  9.99, '2026-02-17 08:30:00', 'refunded'),
    (23, 3, 22.99, '2026-04-02 14:00:00', 'completed'),
    (24, 2, 15.49, '2026-01-28 12:30:00', 'completed'),
    (25, 1,  9.99, '2026-05-10 09:00:00', 'pending'),
    (26, 2, 15.49, '2026-05-12 11:00:00', 'pending');

-- Media content
-- Sample data deliberately leaves poster_url / backdrop_url NULL.
-- The frontend renders beautiful CSS-only posters from each title's hash.
INSERT INTO media_content (title, description, release_year, age_rating, total_seasons, content_type) VALUES
    ('Breaking Bad',         'A high school chemistry teacher diagnosed with cancer turns to manufacturing methamphetamine to secure his family''s future.',                          2008, 'TV-MA', 5, 'series'),
    ('Inception',            'A skilled thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into a CEO''s mind.',       2010, 'PG-13', 1, 'movie'),
    ('Stranger Things',      'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange little girl.', 2016, 'TV-14', 4, 'series'),
    ('The Matrix',           'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',                 1999, 'R',     1, 'movie'),
    ('The Witcher',          'Geralt of Rivia, a solitary monster hunter, struggles to find his place in a world where people often prove more wicked than beasts.',                  2019, 'TV-MA', 3, 'series'),
    ('Interstellar',         'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.',                                                  2014, 'PG-13', 1, 'movie'),
    ('The Crown',            'Follows the political rivalries and romance of Queen Elizabeth II''s reign and the events that shaped the second half of the twentieth century.',       2016, 'TV-MA', 6, 'series'),
    ('Dark',                 'A family saga with a supernatural twist set in a German town where the disappearance of two young children exposes the double lives of four families.', 2017, 'TV-MA', 3, 'series'),
    ('Parasite',             'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',           2019, 'R',     1, 'movie'),
    ('Money Heist',          'An unusual group of robbers attempt to carry out the most perfect robbery in Spanish history.',                                                         2017, 'TV-MA', 5, 'series'),
    ('Pulp Fiction',         'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.',                                    1994, 'R',     1, 'movie'),
    ('Black Mirror',         'An anthology series exploring a twisted, high-tech multiverse where humanity''s greatest innovations and darkest instincts collide.',                   2011, 'TV-MA', 6, 'series'),
    ('The Godfather',        'The aging patriarch of an organized crime dynasty in postwar New York City transfers control of his clandestine empire to his reluctant son.',          1972, 'R',     1, 'movie'),
    ('Peaky Blinders',       'A gangster family epic set in 1900s England, centering on a gang who sew razor blades in the peaks of their caps.',                                     2013, 'TV-MA', 6, 'series'),
    ('Spirited Away',        'During her family''s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.',                         2001, 'PG',    1, 'movie'),
    ('The Office',           'A mockumentary on a group of typical office workers, where the workday consists of ego clashes, inappropriate behavior, and tedium.',                   2005, 'TV-14', 9, 'series'),
    ('The Lion King',        'Lion prince Simba and his father are targeted by his bitter uncle, who wants to ascend the throne himself.',                                            1994, 'G',     1, 'movie'),
    ('Better Call Saul',     'The trials and tribulations of criminal lawyer Jimmy McGill in the years leading up to his fateful run-in with Walter White and Jesse Pinkman.',         2015, 'TV-MA', 6, 'series'),
    ('Joker',                'In Gotham City, mentally troubled comedian Arthur Fleck is disregarded and mistreated by society. He then embarks on a downward spiral.',               2019, 'R',     1, 'movie'),
    ('Wednesday',            'Wednesday Addams investigates a monstrous mystery while navigating new relationships at Nevermore Academy.',                                            2022, 'TV-14', 1, 'series'),
    ('Whiplash',             'A promising young drummer enrolls at a cut-throat music conservatory whose ruthless instructor will stop at nothing to realize a student''s potential.', 2014, 'R',     1, 'movie'),
    ('Squid Game',           'Hundreds of cash-strapped players accept a strange invitation to compete in children''s games with deadly high stakes.',                                2021, 'TV-MA', 2, 'series');

-- Persons
INSERT INTO persons (full_name, birth_date, birth_country_id, bio) VALUES
    ('Bryan Cranston',     '1956-03-07', 1, 'American actor known for Walter White in Breaking Bad.'),
    ('Aaron Paul',         '1979-08-27', 1, 'American actor known for Jesse Pinkman in Breaking Bad.'),
    ('Leonardo DiCaprio',  '1974-11-11', 1, 'Oscar-winning American actor.'),
    ('Christopher Nolan',  '1970-07-30', 2, 'British-American film director.'),
    ('Keanu Reeves',       '1964-09-02', 4, 'Canadian actor known for John Wick and Neo.'),
    ('Henry Cavill',       '1983-05-05', 2, 'British actor known for Superman and Geralt.'),
    ('Lana Wachowski',     '1965-06-21', 1, 'American film and television director.'),
    ('Millie Bobby Brown', '2004-02-19', 2, 'British actress known for Eleven.'),
    ('Matthew McConaughey','1969-11-04', 1, 'American actor, Oscar winner.'),
    ('Olivia Colman',      '1974-01-30', 2, 'British actress, Oscar winner.'),
    ('Cillian Murphy',     '1976-05-25', 2, 'Irish actor known for Tommy Shelby and Oppenheimer.'),
    ('Joaquin Phoenix',    '1974-10-28', 1, 'American actor known for Joker and Her.'),
    ('Jenna Ortega',       '2002-09-27', 1, 'American actress known for Wednesday.'),
    ('Bob Odenkirk',       '1962-10-22', 1, 'American actor known for Saul Goodman.'),
    ('Hayao Miyazaki',     '1941-01-05', 9, 'Japanese animator and filmmaker.'),
    ('Miles Teller',       '1987-02-20', 1, 'American actor known for Whiplash and Top Gun.'),
    ('Lee Jung-jae',       '1972-12-15', 1, 'South Korean actor known for Squid Game.'),
    ('Steve Carell',       '1962-08-16', 1, 'American actor known for Michael Scott in The Office.'),
    ('Quentin Tarantino',  '1963-03-27', 1, 'American film director and screenwriter.'),
    ('Francis Ford Coppola','1939-04-07',1, 'American film director, Oscar winner.'),
    ('Marlon Brando',      '1924-04-03', 1, 'Legendary American actor.');

-- Cast & crew
INSERT INTO content_cast (content_id, person_id, role_id, character_name) VALUES
    (1,  1, 1, 'Walter White'),
    (1,  2, 1, 'Jesse Pinkman'),
    (2,  3, 1, 'Dom Cobb'),
    (2,  4, 2, NULL),
    (3,  8, 1, 'Eleven'),
    (4,  5, 1, 'Neo'),
    (4,  7, 2, NULL),
    (5,  6, 1, 'Geralt of Rivia'),
    (6,  9, 1, 'Cooper'),
    (6,  4, 2, NULL),
    (7, 10, 1, 'Queen Elizabeth II'),
    (11, 19, 2, NULL),
    (12, 11, 1, 'Tommy Shelby'),
    (13, 20, 2, NULL),
    (13, 21, 1, 'Vito Corleone'),
    (14, 11, 1, 'Tommy Shelby'),
    (15, 15, 2, NULL),
    (16, 18, 1, 'Michael Scott'),
    (18, 14, 1, 'Saul Goodman'),
    (19, 12, 1, 'Arthur Fleck'),
    (20, 13, 1, 'Wednesday Addams'),
    (21, 16, 1, 'Andrew'),
    (22, 17, 1, 'Seong Gi-hun');

-- Content genres
INSERT INTO content_genres (content_id, genre_id) VALUES
    (1, 2), (1, 5), (1, 7),
    (2, 1), (2, 3), (2, 5),
    (3, 1), (3, 2), (3, 6),
    (4, 1), (4, 3),
    (5, 6), (5, 3),
    (6, 1), (6, 2),
    (7, 2),
    (8, 1), (8, 5), (8, 2),
    (9, 5), (9, 2),
    (10, 7), (10, 5), (10, 2),
    (11, 7), (11, 2),
    (12, 1), (12, 5),
    (13, 7), (13, 2),
    (14, 7), (14, 2),
    (15, 6), (15, 11), (15, 12),
    (16, 4),
    (17, 11), (17, 12), (17, 4),
    (18, 7), (18, 2),
    (19, 7), (19, 2),
    (20, 5), (20, 6), (20, 4),
    (21, 2),
    (22, 5), (22, 2), (22, 3);

-- Seasons
INSERT INTO seasons (content_id, season_number, title) VALUES
    (1,  1, 'Season 1'),  (1,  2, 'Season 2'),  (1,  3, 'Season 3'),
    (2,  1, 'Feature Film'),
    (3,  1, 'Season 1'),  (3,  2, 'Season 2'),
    (4,  1, 'Feature Film'),
    (5,  1, 'Season 1'),  (5,  2, 'Season 2'),
    (6,  1, 'Feature Film'),
    (7,  1, 'Season 1'),  (7,  2, 'Season 2'),
    (8,  1, 'Season 1'),
    (9,  1, 'Feature Film'),
    (10, 1, 'Part 1'),    (10, 2, 'Part 2'),
    (11, 1, 'Feature Film'),
    (12, 1, 'Season 1'),  (12, 2, 'Season 2'),
    (13, 1, 'Feature Film'),
    (14, 1, 'Season 1'),  (14, 2, 'Season 2'),
    (15, 1, 'Feature Film'),
    (16, 1, 'Season 1'),  (16, 2, 'Season 2'),
    (17, 1, 'Feature Film'),
    (18, 1, 'Season 1'),
    (19, 1, 'Feature Film'),
    (20, 1, 'Season 1'),
    (21, 1, 'Feature Film'),
    (22, 1, 'Season 1');

-- Episodes (movies get a single episode; series get a few each)
INSERT INTO episodes (season_id, episode_number, title, duration_seconds) VALUES
    -- Breaking Bad
    (1, 1, 'Pilot',                      3480),
    (1, 2, 'Cat''s in the Bag...',       2880),
    (1, 3, '...And the Bag''s in the River', 2880),
    (2, 1, 'Seven Thirty-Seven',         2820),
    (2, 2, 'Grilled',                    2820),
    (3, 1, 'No Más',                     2820),
    -- Inception
    (4, 1, 'Inception',                  8880),
    -- Stranger Things
    (5, 1, 'Chapter One: The Vanishing of Will Byers', 2880),
    (5, 2, 'Chapter Two: The Weirdo on Maple Street',  3300),
    (5, 3, 'Chapter Three: Holly, Jolly', 3120),
    (6, 1, 'MADMAX',                     2880),
    (6, 2, 'Trick or Treat, Freak',      3000),
    -- The Matrix
    (7, 1, 'The Matrix',                 8160),
    -- The Witcher
    (8, 1, 'The End''s Beginning',       3660),
    (8, 2, 'Four Marks',                 3540),
    (9, 1, 'A Grain of Truth',           3720),
    -- Interstellar
    (10, 1, 'Interstellar',              10140),
    -- The Crown
    (11, 1, 'Wolferton Splash',          3420),
    (11, 2, 'Hyde Park Corner',          3540),
    (12, 1, 'Misadventure',              3420),
    -- Dark
    (13, 1, 'Secrets',                   3120),
    (13, 2, 'Lies',                      2880),
    -- Parasite
    (14, 1, 'Parasite',                  7920),
    -- Money Heist
    (15, 1, 'On Perfect Strangers',      4500),
    (15, 2, 'Pongamos que hablo de Madrid', 3900),
    (16, 1, 'Game Plan',                 3300),
    -- Pulp Fiction
    (17, 1, 'Pulp Fiction',              9240),
    -- Black Mirror
    (18, 1, 'The National Anthem',       2700),
    (18, 2, 'Fifteen Million Merits',    3720),
    (18, 3, 'The Entire History of You', 2880),
    -- The Godfather
    (19, 1, 'The Godfather',             10500),
    -- Peaky Blinders
    (20, 1, 'Episode 1',                 3540),
    (20, 2, 'Episode 2',                 3480),
    (21, 1, 'Episode 1',                 3540),
    -- Spirited Away
    (22, 1, 'Spirited Away',             7500),
    -- The Office
    (23, 1, 'Pilot',                     1320),
    (23, 2, 'Diversity Day',             1320),
    (23, 3, 'Health Care',               1320),
    (24, 1, 'The Dundies',               1320),
    -- Better Call Saul
    (25, 1, 'Uno',                       3420),
    (25, 2, 'Mijo',                      2820),
    -- Joker
    (26, 1, 'Joker',                     7320),
    -- Wednesday
    (27, 1, 'Wednesday''s Child Is Full of Woe', 3240),
    (27, 2, 'Woe Is the Loneliest Number', 2940),
    -- Whiplash
    (28, 1, 'Whiplash',                  6660),
    -- Squid Game
    (29, 1, 'Red Light, Green Light',    3540),
    (29, 2, 'Hell',                      3360);

-- Video streams (a handful of representative entries; not exhaustive)
INSERT INTO video_streams (episode_id, resolution, video_url) VALUES
    (1,  '1080p', 'https://stream.example.com/bb-s01e01-1080p.m3u8'),
    (1,  '4K',    'https://stream.example.com/bb-s01e01-4k.m3u8'),
    (2,  '1080p', 'https://stream.example.com/bb-s01e02-1080p.m3u8'),
    (7,  '4K',    'https://stream.example.com/inception-4k.m3u8'),
    (7,  '1080p', 'https://stream.example.com/inception-1080p.m3u8'),
    (8,  '1080p', 'https://stream.example.com/st-s01e01-1080p.m3u8'),
    (13, '1080p', 'https://stream.example.com/matrix-1080p.m3u8'),
    (13, '4K',    'https://stream.example.com/matrix-4k.m3u8'),
    (14, '4K',    'https://stream.example.com/witcher-s01e01-4k.m3u8'),
    (17, '4K',    'https://stream.example.com/interstellar-4k.m3u8'),
    (24, '4K',    'https://stream.example.com/parasite-4k.m3u8'),
    (25, '1080p', 'https://stream.example.com/heist-s01e01-1080p.m3u8'),
    (28, '4K',    'https://stream.example.com/pulp-fiction-4k.m3u8'),
    (33, '4K',    'https://stream.example.com/godfather-4k.m3u8'),
    (37, '1080p', 'https://stream.example.com/spirited-away-1080p.m3u8'),
    (44, '4K',    'https://stream.example.com/joker-4k.m3u8'),
    (47, '4K',    'https://stream.example.com/whiplash-4k.m3u8');

-- Audio tracks (use composite PK, only original and at most one dub per language)
INSERT INTO audio_tracks (episode_id, language_id, studio_id, audio_url, is_original) VALUES
    (1,  1, 1, 'https://audio.example.com/bb-s01e01-en.m4a',  TRUE),
    (1,  2, 3, 'https://audio.example.com/bb-s01e01-pl.m4a',  FALSE),
    (7,  1, 1, 'https://audio.example.com/inception-en.m4a',  TRUE),
    (7,  4, 2, 'https://audio.example.com/inception-de.m4a',  FALSE),
    (8,  1, 1, 'https://audio.example.com/st-s01e01-en.m4a',  TRUE),
    (13, 1, 1, 'https://audio.example.com/matrix-en.m4a',     TRUE),
    (13, 2, 3, 'https://audio.example.com/matrix-pl.m4a',     FALSE),
    (14, 1, 1, 'https://audio.example.com/witcher-en.m4a',    TRUE),
    (17, 1, 1, 'https://audio.example.com/interstellar-en.m4a', TRUE),
    (17, 5, 5, 'https://audio.example.com/interstellar-fr.m4a', FALSE),
    (24, 3, 1, 'https://audio.example.com/parasite-es.m4a',   TRUE),
    (37, 6, 1, 'https://audio.example.com/spirited-away-ja.m4a', TRUE),
    (37, 1, 2, 'https://audio.example.com/spirited-away-en.m4a', FALSE),
    (47, 1, 1, 'https://audio.example.com/whiplash-en.m4a',   TRUE);

-- Subtitles
INSERT INTO subtitles (episode_id, language_id, file_url) VALUES
    (1,  1, 'https://subs.example.com/bb-s01e01-en.vtt'),
    (1,  2, 'https://subs.example.com/bb-s01e01-pl.vtt'),
    (7,  1, 'https://subs.example.com/inception-en.vtt'),
    (7,  4, 'https://subs.example.com/inception-de.vtt'),
    (8,  1, 'https://subs.example.com/st-s01e01-en.vtt'),
    (13, 1, 'https://subs.example.com/matrix-en.vtt'),
    (17, 1, 'https://subs.example.com/interstellar-en.vtt'),
    (24, 1, 'https://subs.example.com/parasite-en.vtt'),
    (37, 1, 'https://subs.example.com/spirited-away-en.vtt'),
    (44, 1, 'https://subs.example.com/joker-en.vtt');

-- Watch history
INSERT INTO watch_history (profile_id, episode_id, progress_seconds, is_completed, last_watched_at) VALUES
    (2,  1,  3480, TRUE,  NOW() - INTERVAL '1 day'),
    (2,  2,  1500, FALSE, NOW() - INTERVAL '2 days'),
    (2,  7,  8880, TRUE,  NOW() - INTERVAL '3 days'),
    (4,  7,  8880, TRUE,  NOW() - INTERVAL '4 days'),
    (4,  8,  2880, TRUE,  NOW() - INTERVAL '5 days'),
    (6,  4,  4000, FALSE, NOW() - INTERVAL '1 day'),
    (7,  13, 8160, TRUE,  NOW() - INTERVAL '2 days'),
    (7,  14, 3000, FALSE, NOW() - INTERVAL '6 days'),
    (10, 17, 10140, TRUE, NOW() - INTERVAL '3 days'),
    (12, 22, 3000, FALSE, NOW() - INTERVAL '1 day'),
    (14, 25, 4500, TRUE,  NOW() - INTERVAL '2 days'),
    (16, 28, 9240, TRUE,  NOW() - INTERVAL '5 days'),
    (18, 33, 10500, TRUE, NOW() - INTERVAL '4 days'),
    (20, 37, 7500, TRUE,  NOW() - INTERVAL '2 days'),
    (22, 44, 7320, TRUE,  NOW() - INTERVAL '1 day'),
    (24, 1,  3480, TRUE,  NOW() - INTERVAL '3 days'),
    (24, 2,  2880, TRUE,  NOW() - INTERVAL '2 days'),
    (26, 7,  8880, TRUE,  NOW() - INTERVAL '5 days'),
    (28, 47, 6660, TRUE,  NOW() - INTERVAL '6 days'),
    (30, 13, 8160, TRUE,  NOW() - INTERVAL '4 days'),
    (4, 25, 4500, TRUE, NOW() - INTERVAL '1 day'),
    (4, 26, 3000, FALSE, NOW() - INTERVAL '1 day'),
    (10, 1, 3480, TRUE, NOW() - INTERVAL '2 days'),
    (12, 7, 8880, TRUE, NOW() - INTERVAL '3 days'),
    (16, 17, 10140, TRUE, NOW() - INTERVAL '1 day');

-- Ratings
INSERT INTO ratings (profile_id, content_id, score) VALUES
    (2,  1, 10),
    (4,  2,  9),
    (6,  4, 10),
    (2,  5,  8),
    (4,  6, 10),
    (7,  6,  9),
    (10, 1,  9),
    (12, 8, 10),
    (14, 10, 9),
    (16, 11, 10),
    (18, 13, 10),
    (20, 15, 9),
    (22, 19, 8),
    (24, 1, 10),
    (26, 2, 9),
    (28, 21, 9),
    (30, 4, 10);

-- Comments
INSERT INTO comments (profile_id, content_id, comment_text) VALUES
    (2,  1, 'Absolutely brilliant writing and character development.'),
    (4,  2, 'Mind-bending masterpiece by Nolan.'),
    (6,  4, 'A classic that redefined the sci-fi genre.'),
    (10, 1, 'Greatest show of all time.'),
    (12, 8, 'The most complex narrative ever filmed.'),
    (16, 11, 'Iconic and unforgettable.'),
    (20, 15, 'A visual triumph from Miyazaki.'),
    (22, 19, 'Phoenix gives the performance of his career.');

-- Watchlist
INSERT INTO watchlist (profile_id, content_id) VALUES
    (2,  2),
    (4,  5),
    (6,  1),
    (10, 8),
    (12, 11),
    (14, 13),
    (16, 6),
    (18, 14),
    (20, 18),
    (22, 20);

-- Content availability (most content available in major markets)
INSERT INTO content_availability (content_id, country_id, available_from) VALUES
    (1, 1, '2008-01-01'), (1, 2, '2008-01-01'), (1, 3, '2008-01-01'),
    (2, 1, '2010-07-16'), (2, 2, '2010-07-16'), (2, 3, '2010-07-16'),
    (3, 1, '2016-07-15'), (3, 2, '2016-07-15'), (3, 3, '2016-07-15'),
    (4, 1, '1999-03-31'), (4, 2, '1999-03-31'),
    (5, 1, '2019-12-20'), (5, 2, '2019-12-20'), (5, 3, '2019-12-20'),
    (6, 1, '2014-11-07'), (6, 2, '2014-11-07'),
    (7, 1, '2016-11-04'), (7, 2, '2016-11-04'),
    (15, 9, '2001-07-20'), (15, 1, '2002-09-20'),
    (22, 1, '2021-09-17'), (22, 2, '2021-09-17'), (22, 3, '2021-09-17');

-- Recommendations (a few sample personalized suggestions)
INSERT INTO recommendations (profile_id, content_id, score, reason) VALUES
    (2, 18, 0.92, 'Because you watched Breaking Bad'),
    (2, 12, 0.85, 'Sci-fi & Thriller fans loved this'),
    (4, 6,  0.91, 'Because you watched Inception'),
    (4, 8,  0.83, 'Mind-bending series for fans of Inception'),
    (6, 12, 0.88, 'Sci-fi & Thriller fans loved this'),
    (10, 18,0.90, 'Because you enjoyed Breaking Bad'),
    (12, 5, 0.84, 'Fantasy & Action recommendation');

-- Notifications
INSERT INTO notifications (user_id, message, is_read) VALUES
    (2, 'New season of Stranger Things is now available!', FALSE),
    (4, 'Welcome back! Your Premium subscription has been renewed.', TRUE),
    (7, 'Your password was changed successfully.', TRUE),
    (10, 'Don''t miss the new release: Wednesday Season 2!', FALSE);


-- ============================================================================
-- 5. VIEWS
-- ============================================================================

CREATE OR REPLACE VIEW v_active_subscriptions AS
SELECT u.user_id, u.name, u.surname, u.email,
       sp.plan_id, sp.plan_name, sp.price, sp.max_resolution, sp.max_screens,
       us.subscription_id, us.start_date, us.end_date
FROM users u
JOIN user_subscriptions us ON u.user_id = us.user_id
JOIN subscription_plans sp ON us.plan_id = sp.plan_id
WHERE us.is_active = TRUE
  AND (us.end_date IS NULL OR us.end_date >= CURRENT_DATE);

CREATE OR REPLACE VIEW v_content_details AS
SELECT mc.content_id, mc.title, mc.description, mc.content_type, mc.release_year,
       mc.age_rating, mc.total_seasons, mc.poster_url, mc.backdrop_url,
       ROUND(AVG(r.score)::numeric, 2)         AS avg_rating,
       COUNT(DISTINCT r.rating_id)             AS rating_count,
       STRING_AGG(DISTINCT g.name, ', ')       AS genres,
       STRING_AGG(DISTINCT p.full_name, ', ') FILTER (WHERE ro.role_name = 'Actor')    AS main_actors,
       STRING_AGG(DISTINCT p.full_name, ', ') FILTER (WHERE ro.role_name = 'Director') AS directors
FROM media_content mc
LEFT JOIN ratings r        ON mc.content_id = r.content_id
LEFT JOIN content_genres cg ON mc.content_id = cg.content_id
LEFT JOIN genres g          ON cg.genre_id = g.genre_id
LEFT JOIN content_cast cc   ON mc.content_id = cc.content_id
LEFT JOIN persons p         ON cc.person_id = p.person_id
LEFT JOIN roles ro          ON cc.role_id = ro.role_id
GROUP BY mc.content_id;

CREATE OR REPLACE VIEW v_trending_content AS
SELECT mc.content_id, mc.title, mc.content_type, mc.poster_url, mc.backdrop_url,
       COUNT(wh.episode_id)                AS views_last_7_days,
       ROUND(AVG(r.score)::numeric, 2)     AS avg_rating
FROM media_content mc
JOIN seasons s         ON mc.content_id = s.content_id
JOIN episodes e        ON s.season_id    = e.season_id
JOIN watch_history wh  ON e.episode_id   = wh.episode_id
LEFT JOIN ratings r    ON mc.content_id  = r.content_id
WHERE wh.last_watched_at >= NOW() - INTERVAL '7 days'
GROUP BY mc.content_id
ORDER BY views_last_7_days DESC, avg_rating DESC NULLS LAST;

CREATE OR REPLACE VIEW v_user_watch_statistics AS
SELECT pr.profile_id, pr.profile_name, u.user_id, u.email,
       COALESCE(SUM(wh.progress_seconds), 0)       AS total_watch_seconds,
       COUNT(DISTINCT wh.episode_id)               AS episodes_watched,
       STRING_AGG(DISTINCT g.name, ', ')           AS favorite_genres
FROM profiles pr
JOIN users u          ON pr.user_id     = u.user_id
LEFT JOIN watch_history wh   ON pr.profile_id = wh.profile_id
LEFT JOIN episodes e         ON wh.episode_id = e.episode_id
LEFT JOIN seasons s          ON e.season_id   = s.season_id
LEFT JOIN content_genres cg  ON s.content_id  = cg.content_id
LEFT JOIN genres g           ON cg.genre_id   = g.genre_id
GROUP BY pr.profile_id, pr.profile_name, u.user_id, u.email;


-- ============================================================================
-- 6. FUNCTIONS / STORED PROCEDURES
-- ============================================================================

-- 6.1 check_user_access: subscription active + age rating allowed for profile
CREATE OR REPLACE FUNCTION check_user_access(p_profile_id INT, p_episode_id INT)
RETURNS BOOLEAN AS $$
DECLARE
    v_is_child         BOOLEAN;
    v_age_rating       VARCHAR(10);
    v_user_id          INT;
    v_has_subscription BOOLEAN;
BEGIN
    SELECT pr.is_child, pr.user_id
      INTO v_is_child, v_user_id
      FROM profiles pr
     WHERE pr.profile_id = p_profile_id;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    SELECT mc.age_rating
      INTO v_age_rating
      FROM episodes e
      JOIN seasons s        ON e.season_id  = s.season_id
      JOIN media_content mc ON s.content_id = mc.content_id
     WHERE e.episode_id = p_episode_id;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM v_active_subscriptions vas
         WHERE vas.user_id = v_user_id
    ) INTO v_has_subscription;

    IF NOT v_has_subscription THEN
        RETURN FALSE;
    END IF;

    IF v_is_child AND v_age_rating IN ('R', 'NC-17', 'TV-MA', 'TV-14') THEN
        RETURN FALSE;
    END IF;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql STABLE;


-- 6.2 add_new_season: transactionally create a season + N empty episodes
CREATE OR REPLACE FUNCTION add_new_season(p_content_id INT, p_episodes_amount INT)
RETURNS INT AS $$
DECLARE
    v_next_season_number INT;
    v_new_season_id      INT;
    v_user_id            INT;
    i                    INT;
BEGIN
    IF p_episodes_amount < 1 THEN
        RAISE EXCEPTION 'Episodes amount must be >= 1';
    END IF;

    SELECT COALESCE(MAX(season_number), 0) + 1
      INTO v_next_season_number
      FROM seasons
     WHERE content_id = p_content_id;

    INSERT INTO seasons (content_id, season_number, title)
    VALUES (p_content_id, v_next_season_number, 'Season ' || v_next_season_number)
    RETURNING season_id INTO v_new_season_id;

    FOR i IN 1..p_episodes_amount LOOP
        INSERT INTO episodes (season_id, episode_number, title, duration_seconds)
        VALUES (v_new_season_id, i, 'Episode ' || i, 0);
    END LOOP;

    UPDATE media_content
       SET total_seasons = v_next_season_number
     WHERE content_id   = p_content_id
       AND total_seasons < v_next_season_number;

    -- Notify users who have watched any episode of this series
    INSERT INTO notifications (user_id, message)
    SELECT DISTINCT pr.user_id,
           'New season ' || v_next_season_number || ' of "' || mc.title || '" is now available!'
      FROM profiles pr
      JOIN watch_history wh ON pr.profile_id = wh.profile_id
      JOIN episodes e       ON wh.episode_id = e.episode_id
      JOIN seasons s        ON e.season_id   = s.season_id
      JOIN media_content mc ON s.content_id  = mc.content_id
     WHERE s.content_id = p_content_id;

    RETURN v_new_season_id;
END;
$$ LANGUAGE plpgsql;


-- 6.3 process_payment: insert transaction + (re-)activate subscription
CREATE OR REPLACE FUNCTION process_payment(
    p_user_id INT,
    p_plan_id INT,
    p_amount  DECIMAL(10,2)
) RETURNS INT AS $$
DECLARE
    v_plan_price       DECIMAL(10,2);
    v_transaction_id   INT;
    v_subscription_id  INT;
BEGIN
    SELECT price INTO v_plan_price
      FROM subscription_plans
     WHERE plan_id = p_plan_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Plan % does not exist', p_plan_id;
    END IF;

    IF ROUND(p_amount, 2) <> ROUND(v_plan_price, 2) THEN
        RAISE EXCEPTION 'Payment amount % does not match plan price %', p_amount, v_plan_price;
    END IF;

    INSERT INTO transactions (user_id, plan_id, amount, status)
    VALUES (p_user_id, p_plan_id, p_amount, 'completed')
    RETURNING transaction_id INTO v_transaction_id;

    UPDATE user_subscriptions
       SET is_active = FALSE,
           end_date  = CURRENT_DATE
     WHERE user_id   = p_user_id
       AND is_active = TRUE;

    INSERT INTO user_subscriptions (user_id, plan_id, start_date, end_date, is_active)
    VALUES (p_user_id, p_plan_id, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', TRUE)
    RETURNING subscription_id INTO v_subscription_id;

    RETURN v_transaction_id;
END;
$$ LANGUAGE plpgsql;


-- 6.4 refresh_subscription_statuses: deactivate expired subscriptions
CREATE OR REPLACE FUNCTION refresh_subscription_statuses()
RETURNS INT AS $$
DECLARE
    v_updated INT;
BEGIN
    UPDATE user_subscriptions
       SET is_active = FALSE
     WHERE is_active = TRUE
       AND end_date IS NOT NULL
       AND end_date < CURRENT_DATE;

    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN v_updated;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 7. TRIGGERS
-- ============================================================================

-- 7.1 trg_update_subscription_status:
-- Sync is_active with end_date on INSERT/UPDATE.
CREATE OR REPLACE FUNCTION fn_update_subscription_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.end_date IS NOT NULL AND NEW.end_date < CURRENT_DATE THEN
        NEW.is_active := FALSE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_subscription_status
BEFORE INSERT OR UPDATE ON user_subscriptions
FOR EACH ROW EXECUTE FUNCTION fn_update_subscription_status();


-- 7.2 trg_prevent_last_profile_deletion
CREATE OR REPLACE FUNCTION fn_prevent_last_profile_deletion()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT COUNT(*) FROM profiles WHERE user_id = OLD.user_id) <= 1 THEN
        RAISE EXCEPTION 'Cannot delete the last profile of a user account.';
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_last_profile_deletion
BEFORE DELETE ON profiles
FOR EACH ROW EXECUTE FUNCTION fn_prevent_last_profile_deletion();


-- 7.3 trg_check_screen_limit: enforce max_screens from active subscription
CREATE OR REPLACE FUNCTION fn_check_screen_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_max_screens   INT;
    v_active_count  INT;
BEGIN
    SELECT sp.max_screens
      INTO v_max_screens
      FROM v_active_subscriptions vas
      JOIN subscription_plans sp ON vas.plan_id = sp.plan_id
     WHERE vas.user_id = NEW.user_id
     LIMIT 1;

    IF v_max_screens IS NULL THEN
        RAISE EXCEPTION 'User % has no active subscription', NEW.user_id;
    END IF;

    SELECT COUNT(*) INTO v_active_count
      FROM active_streams
     WHERE user_id = NEW.user_id;

    IF v_active_count >= v_max_screens THEN
        RAISE EXCEPTION 'Screen limit reached (% / %)', v_active_count, v_max_screens;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_screen_limit
BEFORE INSERT ON active_streams
FOR EACH ROW EXECUTE FUNCTION fn_check_screen_limit();


-- 7.4 trg_watch_history_progress: only let progress_seconds increase
-- (unless is_completed flips, indicating an explicit reset/rewatch)
CREATE OR REPLACE FUNCTION fn_watch_history_progress()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_completed = OLD.is_completed
       AND NEW.progress_seconds < OLD.progress_seconds THEN
        NEW.progress_seconds := OLD.progress_seconds;
    END IF;
    NEW.last_watched_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_watch_history_progress
BEFORE UPDATE ON watch_history
FOR EACH ROW EXECUTE FUNCTION fn_watch_history_progress();


-- 7.5 trg_validate_transaction_amount: when status='completed' and plan_id is set,
-- amount must match the plan's current price.
CREATE OR REPLACE FUNCTION fn_validate_transaction_amount()
RETURNS TRIGGER AS $$
DECLARE
    v_plan_price DECIMAL(10,2);
BEGIN
    IF NEW.status = 'completed' AND NEW.plan_id IS NOT NULL THEN
        SELECT price INTO v_plan_price
          FROM subscription_plans
         WHERE plan_id = NEW.plan_id;

        IF v_plan_price IS NOT NULL
           AND ROUND(NEW.amount, 2) <> ROUND(v_plan_price, 2) THEN
            RAISE EXCEPTION
              'Transaction amount % does not match plan % current price %',
              NEW.amount, NEW.plan_id, v_plan_price;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_transaction_amount
BEFORE INSERT OR UPDATE ON transactions
FOR EACH ROW EXECUTE FUNCTION fn_validate_transaction_amount();


-- 7.6 trg_notify_new_episode: when a new episode is added to a series that
-- users have on their watchlist, notify them. We fire only on the first episode
-- of each season to keep notifications meaningful (one per new season, not per episode).
CREATE OR REPLACE FUNCTION fn_notify_new_episode()
RETURNS TRIGGER AS $$
DECLARE
    v_content_title  VARCHAR(255);
    v_content_id     INT;
    v_season_number  INT;
BEGIN
    IF NEW.episode_number <> 1 THEN
        RETURN NEW;
    END IF;

    SELECT s.content_id, s.season_number, mc.title
      INTO v_content_id, v_season_number, v_content_title
      FROM seasons s
      JOIN media_content mc ON s.content_id = mc.content_id
     WHERE s.season_id = NEW.season_id;

    INSERT INTO notifications (user_id, message)
    SELECT DISTINCT pr.user_id,
           'New season ' || v_season_number || ' of "' || v_content_title || '" is available!'
      FROM watchlist w
      JOIN profiles pr ON w.profile_id = pr.profile_id
     WHERE w.content_id = v_content_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_notify_new_episode
AFTER INSERT ON episodes
FOR EACH ROW EXECUTE FUNCTION fn_notify_new_episode();
