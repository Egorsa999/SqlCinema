-- ============================================================================
-- SqlCinema — full teardown
-- Drops triggers, functions, views, then tables in reverse dependency order.
-- ============================================================================

-- 1. Triggers (also handled by CASCADE on table drop, but explicit is safer)
DROP TRIGGER IF EXISTS trg_notify_new_episode             ON episodes;
DROP TRIGGER IF EXISTS trg_validate_transaction_amount    ON transactions;
DROP TRIGGER IF EXISTS trg_watch_history_progress         ON watch_history;
DROP TRIGGER IF EXISTS trg_check_screen_limit             ON active_streams;
DROP TRIGGER IF EXISTS trg_prevent_last_profile_deletion  ON profiles;
DROP TRIGGER IF EXISTS trg_update_subscription_status     ON user_subscriptions;

-- 2. Trigger functions
DROP FUNCTION IF EXISTS fn_notify_new_episode()             CASCADE;
DROP FUNCTION IF EXISTS fn_validate_transaction_amount()    CASCADE;
DROP FUNCTION IF EXISTS fn_watch_history_progress()         CASCADE;
DROP FUNCTION IF EXISTS fn_check_screen_limit()             CASCADE;
DROP FUNCTION IF EXISTS fn_prevent_last_profile_deletion()  CASCADE;
DROP FUNCTION IF EXISTS fn_update_subscription_status()     CASCADE;

-- 3. Stored procedures / business functions
DROP FUNCTION IF EXISTS refresh_subscription_statuses()                       CASCADE;
DROP FUNCTION IF EXISTS process_payment(INT, INT, DECIMAL)                    CASCADE;
DROP FUNCTION IF EXISTS add_new_season(INT, INT)                              CASCADE;
DROP FUNCTION IF EXISTS check_user_access(INT, INT)                           CASCADE;

-- 4. Views
DROP VIEW IF EXISTS v_user_watch_statistics CASCADE;
DROP VIEW IF EXISTS v_trending_content      CASCADE;
DROP VIEW IF EXISTS v_content_details       CASCADE;
DROP VIEW IF EXISTS v_active_subscriptions  CASCADE;

-- 5. Tables (children first)
DROP TABLE IF EXISTS recommendations       CASCADE;
DROP TABLE IF EXISTS content_availability  CASCADE;
DROP TABLE IF EXISTS notifications         CASCADE;
DROP TABLE IF EXISTS active_streams        CASCADE;
DROP TABLE IF EXISTS watchlist             CASCADE;
DROP TABLE IF EXISTS comments              CASCADE;
DROP TABLE IF EXISTS ratings               CASCADE;
DROP TABLE IF EXISTS watch_history         CASCADE;
DROP TABLE IF EXISTS content_cast          CASCADE;
DROP TABLE IF EXISTS roles                 CASCADE;
DROP TABLE IF EXISTS persons               CASCADE;
DROP TABLE IF EXISTS content_genres        CASCADE;
DROP TABLE IF EXISTS genres                CASCADE;
DROP TABLE IF EXISTS subtitles             CASCADE;
DROP TABLE IF EXISTS audio_tracks          CASCADE;
DROP TABLE IF EXISTS video_streams         CASCADE;
DROP TABLE IF EXISTS dubbing_studios       CASCADE;
DROP TABLE IF EXISTS languages             CASCADE;
DROP TABLE IF EXISTS episodes              CASCADE;
DROP TABLE IF EXISTS seasons               CASCADE;
DROP TABLE IF EXISTS media_content         CASCADE;
DROP TABLE IF EXISTS transactions          CASCADE;
DROP TABLE IF EXISTS user_subscriptions    CASCADE;
DROP TABLE IF EXISTS subscription_plans    CASCADE;
DROP TABLE IF EXISTS profiles              CASCADE;
DROP TABLE IF EXISTS users                 CASCADE;
DROP TABLE IF EXISTS countries             CASCADE;
