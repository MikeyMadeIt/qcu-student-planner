# Admin University Events

## Description

Creates, edits and deletes shared university events, including date ranges or specified dates, for calendar display.

## Purpose

Publish institutional dates visible to approved student calendars.

## Actors

Approved Admin, Students, Supabase PostgreSQL

## Preconditions

Admin role approved; migration 0028 tables/functions are applied.

## Backend and database interactions

Admin reads `university_events`; writes through `admin_create_university_event`, `admin_update_university_event`, `admin_delete_university_event` RPCs. Database enforces admin and records audit. Student calendar reads shared event rows; RLS grants approved users read access.

## Pseudocode

```text
BEGIN
    VERIFY approved admin
    SELECT `university_events`
    RENDER month/list view

    ON create or edit:
        COLLECT title, category, details, and date range or explicit dates
        VALIDATE required fields and date ordering
        IF creating THEN
            CALL RPC admin_create_university_event
        ELSE
            CALL RPC admin_update_university_event
        ENDIF

    ON delete:
        CONFIRM deletion
        CALL RPC admin_delete_university_event

    IF an RPC fails THEN
        DISPLAY error
    ELSE
        RELOAD event list
    ENDIF
    Student calendar later SELECTS approved-visible events
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
