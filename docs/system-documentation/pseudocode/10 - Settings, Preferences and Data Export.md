# Settings, Preferences and Data Export

## Description

Manages display options, notification settings, academic period display, sync status, JSON export, and planner-data reset. The repository contains an export path but no JSON import handler.

## Purpose

Configure the browser experience, export saved planner data, or clear planner records.

## Actors

Student, Browser, CloudSync, Supabase PostgreSQL

## Preconditions

Approved student; cloud operations require an active Supabase session.

## Backend and database interactions

Theme/accent, compact/reduced motion, notification toggles, attendance threshold and some settings are stored in localStorage through `DB`. Cloud preferences use `user_preferences` via CloudSync; theme changes have deferred/pending appearance handling. JSON export reads signed-in user rows from `subjects`, `tasks`, `calendar_events`, `notes`, `attendance`, `grades`, `gwa_calculator`, `cancelled_occurrences`, `semesters`, and `user_preferences`, plus checklist, grade-component and assessment child rows. It assembles a versioned JSON file; Supabase RLS remains in effect. Reset invokes `reset_my_planner_data()` (authenticated, caller-scoped, RLS) then clears local cache. Settings has cloud data presence checks over core tables.

## Pseudocode

```text
BEGIN
    LOAD local settings, active university calendar, and CloudSync status
    READ Supabase Auth user and `profiles` row for read-only profile summary

    ON preference change:
        UPDATE local DB settings
        APPLY theme/display change
        CloudSync UPSERTS `user_preferences` where configured

    ON export:
        SELECT signed-in user's saved planner rows from Supabase
        NEST checklist and grade child rows
        SANITIZE exported preferences
        SERIALIZE versioned JSON and download in browser
    NOTE: no JSON import handler is implemented in this repository

    ON reset request:
        EXPLAIN deletion and require exact confirmation
        CALL RPC reset_my_planner_data() for authenticated user
        IF RPC fails THEN
            PRESERVE data
            DISPLAY error
        ELSE
            CLEAR private local cache
            REINITIALIZE empty local planner
        ENDIF

    DISPLAY sync errors and last successful sync time
    ON retry request:
        RETRY CloudSync
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
