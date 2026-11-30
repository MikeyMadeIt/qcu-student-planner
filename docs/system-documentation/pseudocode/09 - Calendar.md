# Calendar

## Description

Combines local subjects, task deadlines and calendar events in month/week/day views; imports ICS and fetches university dates.

## Purpose

See academic commitments in one date-oriented interface.

## Actors

Student, Browser, Supabase PostgreSQL

## Preconditions

Approved student; calendar may render empty without active semester.

## Backend and database interactions

Subjects/tasks/events are local DB data and CloudSync collections (`subjects`, `tasks`, `calendar_events`). User-created event writes are local then sync. ICS import parser is client-side and imported events are saved locally. University events are selected from `university_events` (shared approved read via RLS/migration 0028).

## Pseudocode

```text
BEGIN
    READ active-semester subjects, task due dates, and calendar_events locally
    SELECT public university events from `university_events`
    RENDER month, week, or day agenda with selected filters

    ON add, edit, or delete calendar event:
        VALIDATE fields and semester
        UPDATE local `calendar_events`
        SAVE collection and enqueue CloudSync
    ON ICS import:
        PARSE supported calendar entries in browser
        PREVIEW and validate entries
        ADD selected entries locally
        SAVE and enqueue CloudSync
    ON export:
        GENERATE ICS download in browser from semester events, tasks,
            recurring classes, and university events
        Google Calendar option also downloads an ICS file for import

    CloudSync UPSERTS/DELETES changed `calendar_events`
    IF university-event query fails THEN
        DISPLAY planner data with university-event error state
    ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
