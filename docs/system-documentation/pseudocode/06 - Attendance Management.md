# Attendance Management

## Description

Records attendance outcomes for class dates and displays rates, per-subject summaries and a semester heatmap.

## Purpose

Let students record presence and review attendance patterns.

## Actors

Student, Browser, CloudSync, Supabase PostgreSQL

## Preconditions

Approved student; active semester and subjects.

## Backend and database interactions

Attendance is entered into local `DB` collection, then CloudSync upserts/deletes `attendance`. Page filters records by active semester; Present, Late, Excused count as attended in shared stats. UI includes edit/delete, notes/online status and bulk date operations; default absence-limit setting is local preferences.

## Pseudocode

```text
BEGIN
    READ active semester, non-archived subjects, and attendance records
    DISPLAY date/subject records, summary rates, and heatmap
    ALLOW statuses Present, Late, Excused, Absent, and No Classes

    ON save attendance:
        VALIDATE subject and date
        FIND record matching subject, date, and semester
        IF matching record exists THEN
            UPDATE status, online flag, and notes
        ELSE
            INSERT generated record with semesterId
        ENDIF
        SAVE local collection
        ENQUEUE CloudSync upsert to `attendance`

    ON bulk operation:
        APPLY selected status and date to applicable subjects
        SAVE local collection and enqueue CloudSync
    ON delete:
        CONFIRM deletion
        DELETE selected record locally
        ENQUEUE CloudSync delete from `attendance`

    CALCULATE rate as:
        (Present + Late + Excused) / (Present + Late + Excused + Absent)
    EXCLUDE No Classes and subjects with no counted records

    IF sync fails THEN
        PRESERVE dirty local record
        DISPLAY sync status/error
    ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
