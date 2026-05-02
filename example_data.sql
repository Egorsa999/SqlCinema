INSERT INTO countries (name, iso_code) VALUES
    ('United States', 'US'),
    ('United Kingdom', 'GB'),
    ('Poland', 'PL'),
    ('Canada', 'CA'),
    ('Australia', 'AU'),
    ('Germany', 'DE');

INSERT INTO subscription_plans (plan_name, price, max_resolution, max_screens) VALUES
    ('Basic', 9.99, '720p', 1),
    ('Standard', 15.49, '1080p', 2),
    ('Premium', 22.99, '4K', 4);

INSERT INTO languages (code, name) VALUES
    ('en', 'English'),
    ('pl', 'Polish'),
    ('es', 'Spanish'),
    ('de', 'German'),
    ('fr', 'French');

INSERT INTO dubbing_studios (name) VALUES
    ('Original Audio'),
    ('Netflix Studio'),
    ('VoiceOver PL'),
    ('Red Head Sound');

INSERT INTO genres (name) VALUES
    ('Sci-Fi'),
    ('Drama'),
    ('Action'),
    ('Comedy'),
    ('Thriller'),
    ('Fantasy'),
    ('Crime');

INSERT INTO roles (role_name) VALUES
    ('Actor'),
    ('Director'),
    ('Producer'),
    ('Writer');

INSERT INTO users (name, surname, password_hash, email, country_id, is_active) VALUES
    ('John', 'Smith', 'hash1', 'john.smith@example.com', 1, TRUE),
    ('Emma', 'Johnson', 'hash2', 'emma.j@example.com', 2, TRUE),
    ('Piotr', 'Kowalski', 'hash3', 'p.kowalski@example.com', 3, TRUE),
    ('Michael', 'Brown', 'hash4', 'mikeb@example.com', 4, TRUE),
    ('Sophia', 'Williams', 'hash5', 'sophia.w@example.com', 5, FALSE);

INSERT INTO media_content (title, description, release_year, age_rating, total_seasons, content_type) VALUES
    ('Breaking Bad', 'A high school chemistry teacher turned meth kingpin.', 2008, '18+', 5, 'series'),
    ('Inception', 'A thief steals corporate secrets through dream-sharing technology.', 2010, 'PG-13', 1, 'movie'),
    ('Stranger Things', 'A group of kids uncover supernatural forces and secret government exploits.', 2016, 'TV-14', 4, 'series'),
    ('The Matrix', 'A computer hacker learns from mysterious rebels about the true nature of his reality.', 1999, 'R', 1, 'movie'),
    ('The Witcher', 'Geralt of Rivia, a mutated monster-hunter for hire, journeys toward his destiny.', 2019, 'TV-MA', 3, 'series');

INSERT INTO persons (full_name, birth_date, death_date, birth_country_id, bio) VALUES
    ('Bryan Cranston', '1956-03-07', NULL, 1, 'American actor known for Walter White.'),
    ('Leonardo DiCaprio', '1974-11-11', NULL, 1, 'Oscar-winning American actor.'),
    ('Christopher Nolan', '1970-07-30', NULL, 2, 'British-American film director.'),
    ('Keanu Reeves', '1964-09-02', NULL, 4, 'Canadian actor known for John Wick and Neo.'),
    ('Henry Cavill', '1983-05-05', NULL, 2, 'British actor known for Superman and Geralt.'),
    ('Lana Wachowski', '1965-06-21', NULL, 1, 'American film and television director.'),
    ('Millie Bobby Brown', '2004-02-19', NULL, 2, 'British actress known for Eleven.');

INSERT INTO profiles (user_id, profile_name, is_child) VALUES
    (1, 'John Main', FALSE),
    (1, 'Kids', TRUE),
    (2, 'Emma', FALSE),
    (3, 'Piotr', FALSE),
    (4, 'Mike', FALSE),
    (4, 'Sarah (Wife)', FALSE);

INSERT INTO user_subscriptions (user_id, plan_id, start_date, end_date, is_active) VALUES
    (1, 3, '2026-01-01', '2026-12-31', TRUE),
    (2, 2, '2026-03-15', '2026-04-15', TRUE),
    (3, 1, '2026-04-01', '2026-05-01', TRUE),
    (4, 3, '2025-11-01', '2026-11-01', TRUE);

INSERT INTO transactions (user_id, amount, status) VALUES
    (1, 22.99, 'SUCCESS'),
    (2, 15.49, 'SUCCESS'),
    (3, 9.99, 'SUCCESS'),
    (4, 22.99, 'SUCCESS'),
    (5, 15.49, 'FAILED');

INSERT INTO seasons (content_id, season_number, title) VALUES
    (1, 1, 'Season 1'),
    (1, 2, 'Season 2'),
    (2, 1, 'Feature Film'),
    (3, 1, 'Season 1'),
    (4, 1, 'Feature Film'),
    (5, 1, 'Season 1');

INSERT INTO content_genres (content_id, genre_id) VALUES
    (1, 2), (1, 5), (1, 7),
    (2, 1), (2, 3), (2, 5),
    (3, 1), (3, 2), (3, 6),
    (4, 1), (4, 3),
    (5, 6), (5, 3);

INSERT INTO content_cast (content_id, person_id, role_id, character_name) VALUES
    (1, 1, 1, 'Walter White'),
    (2, 2, 1, 'Dom Cobb'),
    (2, 3, 2, NULL),
    (4, 4, 1, 'Neo'),
    (4, 6, 2, NULL),
    (5, 5, 1, 'Geralt of Rivia'),
    (3, 7, 1, 'Eleven');

INSERT INTO episodes (season_id, episode_number, title, duration_seconds) VALUES
    (1, 1, 'Pilot', 3480),
    (1, 2, 'Cat''s in the Bag...', 2880),
    (2, 1, 'Seven Thirty-Seven', 2820),
    (3, 1, 'Inception', 8880),
    (4, 1, 'Chapter One: The Vanishing of Will Byers', 2880),
    (4, 2, 'Chapter Two: The Weirdo on Maple Street', 3300),
    (5, 1, 'The Matrix', 8160),
    (6, 1, 'The End''s Beginning', 3660);

INSERT INTO video_streams (episode_id, resolution, video_url) VALUES
    (1, '1080p', 'url1'),
    (1, '4K', 'url2'),
    (4, '4K', 'url3'),
    (7, '1080p', 'url4'),
    (8, '4K', 'url5');

INSERT INTO audio_tracks (episode_id, language_id, studio_id, audio_url, is_original) VALUES
    (1, 1, 1, 'url1', TRUE),
    (1, 2, 3, 'url2', FALSE),
    (4, 1, 1, 'url3', TRUE),
    (4, 4, 2, 'url4', FALSE),
    (7, 1, 1, 'url5', TRUE),
    (8, 1, 1, 'url6', TRUE),
    (8, 2, 2, 'url7', FALSE);

INSERT INTO subtitles (episode_id, language_id, file_url) VALUES
    (1, 1, 'url1'),
    (1, 2, 'url2'),
    (4, 1, 'url3'),
    (7, 1, 'url4'),
    (8, 2, 'url5');

INSERT INTO watch_history (profile_id, episode_id, progress_seconds, is_completed) VALUES
    (1, 1, 3480, TRUE),
    (1, 2, 1500, FALSE),
    (3, 4, 8880, TRUE),
    (4, 7, 4000, FALSE),
    (1, 8, 3660, TRUE);

INSERT INTO ratings (profile_id, content_id, score) VALUES
    (1, 1, 10),
    (3, 2, 9),
    (4, 4, 10),
    (1, 5, 8);

INSERT INTO comments (profile_id, content_id, comment_text) VALUES
    (1, 1, 'Absolutely brilliant writing and character development.'),
    (3, 2, 'Mind-bending masterpiece by Nolan.'),
    (4, 4, 'A classic that redefined the sci-fi genre.');

INSERT INTO watchlist (profile_id, content_id) VALUES
    (1, 2),
    (3, 5),
    (4, 1),
    (6, 3);