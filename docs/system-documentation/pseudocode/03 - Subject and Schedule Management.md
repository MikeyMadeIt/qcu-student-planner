# Subject and Schedule Management

## Description

Creates and edits semester-scoped subjects and their weekly class schedule; schedule page also records class attendance and cancellations.

## Purpose

Maintain class details and view timetable/day/list schedules.

## Actors

Student, Browser, CloudSync, Supabase PostgreSQL

## Preconditions

Approved student; adding a subject requires an active semester.

## Backend and database interactions

Subject CRUD is local via `DB.saveSubjects`; CloudSync syncs `subjects` rows (upsert/delete) keyed by user and semester. Fields include course code, description, units, section, days/time, room/building, professor, color, archive/setup fields. Tasks, grades and attendance link by subject id; semester consistency is also database-guarded. Schedule interactions can write attendance records and cancellation records locally.

## Pseudocode

```text
BEGIN
    GET active semester
    FILTER its non-archived subjects
    DISPLAY day, list, or timetable view

    ON add subject:
        IF no active semester exists THEN
            PROMPT user to select or wait for a period
            RETURN
        ENDIF
        COLLECT and validate class fields
        INSERT subject into local DB collection with semesterId

    ON edit subject:
        UPDATE subject fields in local DB collection
    ON archive subject:
        UPDATE archived flag in local DB collection
    ON delete subject:
        CONFIRM deletion
        DELETE subject from local DB collection

    SAVE subject collection
    ENQUEUE CloudSync
    CloudSync UPSERTS changed rows to `subjects`
    CloudSync DELETES removed owned rows from `subjects`

    ON schedule date/class action:
        UPDATE local attendance or cancellation data as requested
        SAVE affected collection and enqueue CloudSync

    IF cloud sync fails THEN
        KEEP local data
        DISPLAY sync error/status
    ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
