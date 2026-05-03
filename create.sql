CREATE TABLE countries (
    country_id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    iso_code CHAR(2) UNIQUE
);

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    surname VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    country_id INT REFERENCES countries(country_id) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL
);

CREATE TABLE profiles (
    profile_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) NOT NULL,
    profile_name VARCHAR(255) NOT NULL,
    is_child BOOLEAN NOT NULL
);

CREATE TABLE subscription_plans (
    plan_id SERIAL PRIMARY KEY,
    plan_name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    max_resolution VARCHAR(20) NOT NULL,
    max_screens INT NOT NULL
);

CREATE TABLE user_subscriptions (
    subscription_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) NOT NULL,
    plan_id INT REFERENCES subscription_plans(plan_id) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE NOT NULL
);

CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status VARCHAR(50) NOT NULL
);

CREATE TABLE media_content (
    content_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    release_year INT NOT NULL,
    age_rating VARCHAR(10) NOT NULL,
    total_seasons INT DEFAULT 1 NOT NULL,
    content_type VARCHAR(20) NOT NULL
);

CREATE TABLE seasons (
    season_id SERIAL PRIMARY KEY,
    content_id INT REFERENCES media_content(content_id) NOT NULL,
    season_number INT NOT NULL,
    title VARCHAR(150)
);

CREATE TABLE episodes (
    episode_id SERIAL PRIMARY KEY,
    season_id INT REFERENCES seasons(season_id) NOT NULL,
    episode_number INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    duration_seconds INT NOT NULL
);

CREATE TABLE languages (
    language_id SERIAL PRIMARY KEY,
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(50) NOT NULL
);

CREATE TABLE dubbing_studios (
    studio_id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE video_streams (
    stream_id SERIAL PRIMARY KEY,
    episode_id INT REFERENCES episodes(episode_id) NOT NULL,
    resolution VARCHAR(20) NOT NULL,
    video_url VARCHAR(255) NOT NULL
);

CREATE TABLE audio_tracks (
    audio_id SERIAL PRIMARY KEY,
    episode_id INT REFERENCES episodes(episode_id) NOT NULL,
    language_id INT REFERENCES languages(language_id) NOT NULL,
    studio_id INT REFERENCES dubbing_studios(studio_id),
    audio_url VARCHAR(255) NOT NULL,
    is_original BOOLEAN DEFAULT FALSE NOT NULL
);

CREATE TABLE subtitles (
    subtitle_id SERIAL PRIMARY KEY,
    episode_id INT REFERENCES episodes(episode_id) NOT NULL,
    language_id INT REFERENCES languages(language_id) NOT NULL,
    file_url VARCHAR(255) NOT NULL
);

CREATE TABLE genres (
    genre_id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE content_genres (
    content_id INT REFERENCES media_content(content_id) NOT NULL,
    genre_id INT REFERENCES genres(genre_id) NOT NULL,
    PRIMARY KEY (content_id, genre_id)
);

CREATE TABLE persons (
    person_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    birth_date DATE,
    death_date DATE,
    birth_country_id INT REFERENCES countries(country_id),
    bio TEXT
);

CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE content_cast (
    content_id INT REFERENCES media_content(content_id) NOT NULL,
    person_id INT REFERENCES persons(person_id) NOT NULL,
    role_id INT REFERENCES roles(role_id) NOT NULL,
    character_name VARCHAR(255),
    PRIMARY KEY (content_id, person_id, role_id)
);

CREATE TABLE watch_history (
    history_id SERIAL PRIMARY KEY,
    profile_id INT REFERENCES profiles(profile_id) NOT NULL,
    episode_id INT REFERENCES episodes(episode_id) NOT NULL,
    progress_seconds INT DEFAULT 0 NOT NULL,
    last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    UNIQUE (profile_id, episode_id)
);

CREATE TABLE ratings (
    rating_id SERIAL PRIMARY KEY,
    profile_id INT REFERENCES profiles(profile_id) NOT NULL,
    content_id INT REFERENCES media_content(content_id) NOT NULL,
    score INT CHECK (score BETWEEN 1 AND 10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (profile_id, content_id)
);

CREATE TABLE comments (
    comment_id SERIAL PRIMARY KEY,
    profile_id INT REFERENCES profiles(profile_id) NOT NULL,
    content_id INT REFERENCES media_content(content_id) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE watchlist (
    watchlist_id SERIAL PRIMARY KEY,
    profile_id INT REFERENCES profiles(profile_id) NOT NULL,
    content_id INT REFERENCES media_content(content_id) NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (profile_id, content_id)
);
