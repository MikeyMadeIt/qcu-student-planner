# Student Dashboard

## Description

Builds semester overview, summary cards, grade performance, attendance rate, today schedule and upcoming tasks from the local planner model.

## Purpose

Give a semester-scoped snapshot and navigation starting point.

## Actors

Student, Browser, local planner model

## Preconditions

Approved student session; planner cache may hydrate from cloud.

## Backend and database interactions

Frontend reads `DB` collections and active semester. GWA uses `computeSemesterGWA`; attendance uses shared attendance stats; task totals use task stats. No dashboard-specific query; cloud hydration/sync runs through CloudSync and core tables. Re-renders time-sensitive widgets each minute and on academic-calendar changes.

## Pseudocode

```text
BEGIN
    WAIT for DB.whenCloudReady
    GET active semester and semester id

    IF no active semester exists THEN
        DISPLAY no-period state
    ELSE
        FILTER non-archived subjects, tasks, grades, and attendance
            TO active semester
        CALCULATE semester timeline from period dates
        CALCULATE subject count and total units
        CALCULATE completed and total task counts
        CALCULATE GWA from scored assessments and subject units
        CALCULATE attendance rate from semester attendance records

        IF no scored grades exist THEN
            DISPLAY grade metric empty hint
        ENDIF
        IF no counted attendance records exist THEN
            DISPLAY attendance metric empty hint
        ENDIF

        RENDER grade chart for up to seven subjects
        RENDER attendance, today's schedule, and upcoming tasks
    ENDIF

    EVERY minute:
        REFRESH clock-dependent summary
    ON academic-calendar change:
        REFRESH all dashboard widgets
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
