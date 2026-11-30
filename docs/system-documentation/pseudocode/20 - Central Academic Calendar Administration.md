# Central Academic Calendar Administration

## Description

Administers academic years and shared semester dates/status, including activation or archive.

## Purpose

Set the institution-wide academic period consumed by student planner workspaces.

## Actors

Approved Admin, Students, System, Supabase PostgreSQL

## Preconditions

Requires migration 0031 and approved admin.

## Backend and database interactions

Uses `academic_years`, shared rows in `semesters` (`is_university_wide=true,user_id=NULL`), and singleton `system_settings.active_semester_id`. Writes via admin academic calendar RPCs; date/range/admin checks and audit are server-side. One active shared semester is enforced by unique index. Historical student rows are preserved.

## Pseudocode

```text
BEGIN
    VERIFY approved admin
    SELECT `system_settings`, `academic_years`, and shared `semesters`
    IF calendar migration is missing THEN
        DISPLAY unavailable state
        STOP
    ENDIF

    ON academic-year save:
        CALL RPC admin_upsert_academic_year
    ON semester save:
        CALL RPC admin_upsert_academic_semester
    DATABASE validates dates, containment, names, and admin role
    DATABASE logs admin action

    ON semester activation:
        CONFIRM action
        CALL RPC admin_activate_academic_semester
        DATABASE sets sole active period and system setting
    ON semester archive:
        CONFIRM action
        CALL RPC admin_archive_academic_semester
        RETAIN related historical data

    RELOAD calendar
    UPDATE local university-calendar cache
    DISPATCH calendar-change event
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
