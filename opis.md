# Database Project Documentation: SqlCinema

## 1. Project Theme and Objectives
The theme of the project is the design and implementation of a relational database for a streaming platform, similar to Netflix.

**Main goals and objectives:**
* Storing a hierarchical structure of video content: movies and series divided into seasons and episodes.
* Managing users, their profiles (including child profiles), and subscription plans.
* Storing detailed metadata about the content: cast, directors, genres, available audio tracks (dubbing, original), subtitles, and video stream quality.
* Tracking user activity: watch history (saving progress in seconds), ratings, comments, and watchlist features.

## 2. Database Schema Description
The designed database is in at least the third normal form (3NF). There are no transitive or partial dependencies. The structure is logically divided into several modules:

* **Users and Finance:** The `users`, `profiles`, and `countries` tables manage client data. Financial aspects and subscriptions are controlled via `subscription_plans`, `user_subscriptions`, and `transactions`.
* **Media Content:** The central table is `media_content`, linked to `seasons` and `episodes`. The `genres` table and the `content_genres` junction table allow assigning multiple genres to a single project.
* **Technical Data and Localization:** The `video_streams`, `audio_tracks`, and `subtitles` tables are tied directly to `episodes`, allowing the storage of links to files in different formats and languages (using the `languages` and `dubbing_studios` dictionaries).
* **Cast and Crew:** Information about people is stored in `persons`, and their professions in the `roles` dictionary. The `content_cast` junction table links specific people and their roles to specific content.
* **Interaction:** This module allows profiles to leave `ratings`, `comments`, save `watch_history`, and maintain a `watchlist`.

## 3. Encountered Problems and Solutions

* **Problem:** How to store movies (a single video) and series (multiple seasons and episodes) in one structure without high redundancy and empty fields (NULL).
    * **Solution:** A universal hierarchy was created: `media_content` -> `seasons` -> `episodes`. For feature films, one virtual season and one episode representing the film itself are created in the database. This unifies the logic for playing video, audio, and subtitles, which are always attached to the episodes level.
* **Problem:** Managing multiple audio tracks (original, various dubbing studios, voiceover).
    * **Solution:** The `audio_tracks` table was separated and linked to language and studio dictionaries. An `is_original` flag was added to make it easier for the application interface to select the default audio track.
* **Problem:** Preventing the duplication of user activity records (e.g., ensuring a user cannot rate the same movie twice or add it to their favorites twice).
    * **Solution:** Database-level constraints were added using unique keys. For example, `UNIQUE (profile_id, episode_id)` for watch history and `UNIQUE (profile_id, content_id)` for ratings and watchlists.

## 4. Structures Considered for Future Stages (Stage 2)
In the upcoming stages of the project, more complex DBMS mechanisms are planned to be implemented to support advanced business logic:

* **Indexes:**
    * Creating B-Tree indexes for frequently searched columns (e.g., `CREATE INDEX idx_content_title ON media_content(title)`).
    * Creating indexes on foreign keys to significantly speed up complex JOIN operations.

* **Views:**
    * `v_active_subscriptions`: To quickly retrieve a list of users with a currently paid subscription.
    * `v_content_details`: An aggregated view collecting information about a series, its average rating (from the ratings table), genres, and main actors.
    * `v_trending_content`: A view to display the most popular content based on recent watch history (e.g., last 7 days) and average ratings.
    * `v_user_watch_statistics`: A view calculating total watch time and favorite genres for each profile, useful for the recommendation system.

* **Functions / Stored Procedures:**
    * Function `check_user_access(profile_id, episode_id)`: To verify profile rights to view content (e.g., blocking 18+ content for a child profile or checking if the subscription is active).
    * Procedure `add_new_season(content_id, episodes_amount)`: A transactional procedure for conveniently adding a new season with the automatic generation of empty episodes in one call.
    * Procedure `process_payment(user_id, plan_id, amount)`: A complex transactional procedure that safely registers a payment in `transactions` and simultaneously creates or extends a record in `user_subscriptions`.

* **Triggers:**
    * `trg_update_subscription_status`: A trigger to automatically update the `is_active` field in the subscription tables after the `end_date` expires.
    * `trg_prevent_last_profile_deletion`: A trigger preventing the deletion of the last (main) profile attached to a user account.
    * `trg_check_screen_limit`: A trigger (or rule) preventing a new stream from starting if the user's active concurrent streams exceed the `max_screens` allowed by their current `subscription_plans`.