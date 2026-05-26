# Database Project Documentation: SqlCinema — Stage 2

## 1. Project Theme and Objectives

The theme of the project is the design and implementation of a relational database for a streaming platform, similar to Netflix. Stage 2 extends the schema with **indexes, views, stored procedures, and triggers**, and wraps the database in a full-stack application: a Python (FastAPI) REST API and a React (Vite + Tailwind) cinema-themed frontend including a dedicated administration panel.

**Main goals and objectives:**

* Storing a hierarchical structure of video content: movies and series divided into seasons and episodes.
* Managing users, their profiles (including child profiles), and subscription plans with explicit validity periods.
* Storing detailed metadata about the content: cast, directors, genres, available audio tracks (dubbing, original), subtitles, and video stream quality.
* Tracking user activity: watch history (with monotonically increasing progress in seconds), ratings, comments, and watchlist features.
* Enforcing business rules at the database level: age-rating restrictions for child profiles, concurrent-stream limits per subscription, monotonic playback progress, transactional payment processing.

## 2. Database Schema Description

The database is in at least third normal form (3NF) — there are no transitive or partial dependencies. The structure is logically divided into several modules:

* **Users and Finance.** `users`, `profiles`, and `countries` manage client data. Financial aspects and subscriptions are controlled via `subscription_plans` (with `valid_from` / `valid_to`), `user_subscriptions`, and `transactions` (with `plan_id` FK and a `CHECK` on `status`).
* **Media Content.** The central table `media_content` (with `poster_url`, `backdrop_url`, and a `CHECK` on `content_type`) is linked to `seasons` and `episodes`. The `genres` table and `content_genres` junction allow many-to-many genre assignment.
* **Technical Data & Localization.** `video_streams`, `audio_tracks` (composite PK without a surrogate), and `subtitles` attach directly to episodes. `languages` and `dubbing_studios` are dictionaries.
* **Cast & Crew.** `persons` and `roles` are linked through `content_cast` with optional `character_name`.
* **Interaction.** Profiles leave `ratings`, `comments`, `watch_history` (composite PK), and `watchlist` entries.
* **Stage-2 enhancements.** `active_streams`, `notifications`, `content_availability`, `recommendations`, plus an `is_admin` column on `users` to gate the administration panel.

## 3. Encountered Problems and Solutions

* **Storing movies and series uniformly.** Universal hierarchy `media_content → seasons → episodes`. Feature films get one virtual season with one episode, unifying the video / audio / subtitle attachment logic.
* **Multiple audio tracks per episode.** `audio_tracks` references both `languages` and `dubbing_studios`, with an `is_original` flag. The composite primary key `(episode_id, language_id, is_original)` removes the previous artificial surrogate key.
* **Watch history monotonicity.** `watch_history` uses a composite primary key `(profile_id, episode_id)` instead of a surrogate `history_id`. A `BEFORE UPDATE` trigger (`trg_watch_history_progress`) blocks accidental "rewind to zero" updates: progress can only decrease when the completion flag also changes.
* **Free-text vs. ENUM-like fields.** Replaced with explicit `CHECK` constraints on `transactions.status`, `media_content.age_rating`, `media_content.content_type`, and `video_streams.resolution` to enforce a controlled vocabulary at the database level.
* **Transaction amount drift.** `transactions.plan_id` references `subscription_plans`. The `trg_validate_transaction_amount` trigger rejects completed transactions whose amount does not match the plan's current price.

## 4. Stage 2 Implementation

### 4.1 Indexes

B-tree indexes on `media_content(title)`, `media_content(content_type)`, `episodes(season_id)`, `watch_history(profile_id)`, `watch_history(last_watched_at)`, `ratings(content_id)`, `user_subscriptions(user_id, is_active)`, `audio_tracks(episode_id)`, `subtitles(episode_id)`, `video_streams(episode_id)`, `transactions(user_id, transaction_date DESC)`, `active_streams(user_id)`, `notifications(user_id, is_read)`, `content_cast(person_id)`, `persons(full_name)`.

### 4.2 Views

* **`v_active_subscriptions`** — joins `users`, `user_subscriptions`, `subscription_plans`; filters for `is_active = TRUE` and unexpired `end_date`.
* **`v_content_details`** — aggregates avg rating, rating count, comma-separated genres, main actors, and directors per title.
* **`v_trending_content`** — most-watched content over the last 7 days, sorted by view count then rating.
* **`v_user_watch_statistics`** — total watch seconds, episodes watched, favorite genres per profile.

### 4.3 Functions and Stored Procedures

* **`check_user_access(profile_id, episode_id) RETURNS BOOLEAN`** — returns `TRUE` iff the parent user has an active subscription and the profile is not a child profile trying to access age-restricted content (`R`, `NC-17`, `TV-MA`, `TV-14`).
* **`add_new_season(content_id, episodes_amount) RETURNS INT`** — transactionally creates a new season (auto-incremented `season_number`), generates the requested number of stub episodes, updates `media_content.total_seasons`, and inserts notifications for users who have already watched the series.
* **`process_payment(user_id, plan_id, amount) RETURNS INT`** — verifies the amount matches the plan price, inserts a `completed` transaction, deactivates any current subscription, and creates a fresh `user_subscriptions` row valid for 30 days. Atomic.
* **`refresh_subscription_statuses() RETURNS INT`** — sets `is_active = FALSE` for any subscription whose `end_date` is in the past. Called by the backend at startup and exposed for cron-style invocation.

### 4.4 Triggers

* **`trg_update_subscription_status`** — `BEFORE INSERT OR UPDATE` on `user_subscriptions`; flips `is_active` to `FALSE` when `end_date` is in the past.
* **`trg_prevent_last_profile_deletion`** — `BEFORE DELETE` on `profiles`; raises an exception if it would leave the user with zero profiles.
* **`trg_check_screen_limit`** — `BEFORE INSERT` on `active_streams`; rejects new streams once the user's active-subscription `max_screens` is reached.
* **`trg_watch_history_progress`** — `BEFORE UPDATE` on `watch_history`; clamps `progress_seconds` to its previous maximum unless completion state flips.
* **`trg_validate_transaction_amount`** — `BEFORE INSERT OR UPDATE` on `transactions`; validates the amount equals the linked plan's current price for `completed` transactions.
* **`trg_notify_new_episode`** — `AFTER INSERT` on `episodes`; on the first episode of a new season, emits notifications to every user who has the parent series on their watchlist.

## 5. Application Architecture

* **Backend.** Python 3.11 + FastAPI. PostgreSQL is accessed through `psycopg2` with a thread-safe connection pool. Every query is parameterized (no string concatenation), passwords are bcrypt-hashed, and authentication uses JWTs. Admin endpoints are gated by `Depends(require_admin)`.
* **Frontend.** React 18 + Vite + Tailwind, with React Router for the route tree and Zustand for client state (token, user, currently selected profile). The visual language is a dark "luxury cinema" theme — deep ink, gold accents, Playfair Display for headings, smooth fade-ins on scroll, hover scale on cards.
* **Admin panel.** Same React app under `/admin`, guarded by `is_admin`. It exposes a dashboard, full user / content / plan / transaction management, and a **raw database viewer** that lets administrators inspect any whitelisted table or view, or run read-only `SELECT` queries directly against the database.

## 6. Sample Data

Sample data lives at the bottom of `create.sql` and provides a realistic working dataset:

* 10 countries, 7 languages, 6 dubbing studios.
* 4 subscription plans (Basic / Standard / Premium / a retired Legacy plan).
* 31 users (1 administrator + 30 regular users) with 36 profiles including 5 child profiles.
* 22 titles (mix of movies and series), 29 seasons, 50+ episodes, with genres, cast, video streams, audio tracks and subtitles.
* Watch history, ratings, comments, watchlists, transactions, notifications, recommendations, content-availability rows — enough to make every view return real data on first run.

## 7. Future Work

* Materialized views with periodic refresh for `v_trending_content` (currently a regular view, fine for the dataset size).
* Full-text search via `tsvector` on `media_content.title` + `media_content.description`.
* Real video streaming integration (HLS).
* A real recommendation engine using `v_user_watch_statistics` as input.
