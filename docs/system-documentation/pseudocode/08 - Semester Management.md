# Semester Management

## Description

Combines admin-managed shared QCU academic periods with each student’s active local workspace selection and semester-scoped records.

## Purpose

Publish the university calendar and let students switch between active and historical planner periods.

## Actors

Admin, Student, System, Supabase PostgreSQL, Browser

## Preconditions

Admin actions require approved administrator. Student workspace requires approved account; university calendar migration must exist for centralized admin feature.

## Backend and database interactions

Admin reads `system_settings`, `academic_years`, and university-wide `semesters`; writes through `admin_upsert_academic_year`, `admin_upsert_academic_semester`, `admin_activate_academic_semester`, `admin_archive_academic_semester`. DB limits to one active university semester and audits changes. Student CloudSync reads personal `semesters` and selected shared period, and stores active selection locally. Tables subjects/tasks/notes/calendar_events/attendance/grades/gwa_calculator carry semester_id. Migrations 0034/0036 enforce shared-period rules and parent consistency.

## Pseudocode

```text
BEGIN
    ADMINISTRATOR PROCESS:
        VERIFY approved admin role
        SELECT academic years, shared semesters, and active_semester_id
        IF migration or required table is unavailable THEN
            DISPLAY unavailable state
            STOP administrator process
        ENDIF

        ON academic-year or semester create/edit:
            VALIDATE names and dates in UI
            CALL matching admin RPC
        ON semester activate/archive:
            ASK for confirmation
            CALL activation or archive RPC
        DATABASE validates role, date ranges, status, and uniqueness
        DATABASE records administrative audit action
        RELOAD calendar and update local shared-calendar cache

    STUDENT WORKSPACE PROCESS:
        HYDRATE personal semester rows and shared university active period
        RESTORE saved active-semester selection
        IF no saved selection exists THEN
            SELECT available active period according to storage rules
        ENDIF
        ON period switch:
            UPDATE local selection
            FILTER planner modules by semesterId
        PRESERVE historical-semester records
        REQUIRE new shared-period records to use current university active period
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
