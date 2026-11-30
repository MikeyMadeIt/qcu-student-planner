# Grade Management and GWA

## Description

Stores assessments grouped into weighted components and calculates percentage, QCU grade point and semester GWA.

## Purpose

Track grades and calculate a unit-weighted grade point average.

## Actors

Student, Browser, CloudSync, Supabase PostgreSQL

## Preconditions

Approved student; subject and active semester for new grades.

## Backend and database interactions

UI edits local `grades` collection. CloudSync writes `grades`, `grade_components`, and `grade_assessments`, deleting child assessments/components before removed parents. `gwa.js` aggregates each component by earned/possible points, weights scored components only (normalizing to scored weight), maps percentage to 1.00–5.00 bands, then weights subject points by units. A separate manual GWA calculator is stored as `gwa_calculator`.

## Pseudocode

```text
BEGIN
    FILTER subjects and grades to active semester
    MATCH each grade by subjectId and semesterId

    FOR each grade component:
        DISCARD assessments with missing values, negative score, or total <= 0
        IF valid assessments exist THEN
            COMPUTE component percentage from earned and possible points
            CAP earned points at each assessment's total items
            COMPUTE weighted component contribution
        ENDIF
    ENDFOR

    COMPUTE final subject percentage
        USING only scored components
        NORMALIZE by the weight of scored components
    MAP percentage rounded to two decimals to grade point
        USE configured 1.00 through 3.00 bands
        USE 5.00 below 64.50 percent
    COMPUTE semester GWA
        FROM scored subject points weighted by subject units

    IF no valid scored grades exist OR total scored units = 0 THEN
        MARK GWA unavailable
    ENDIF

    ON grade edit:
        SAVE grade record locally
        SYNCHRONIZE grade, components, and assessments through CloudSync
    ON manual GWA calculator edit:
        KEEP calculator rows separate from subject grades
        IGNORE rows unless units > 0 and grade is from 1 to 5
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
