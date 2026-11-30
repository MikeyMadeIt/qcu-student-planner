# Curriculum Reference

## Description

Loads a program curriculum data file and PDF viewer; allows selecting courses into the current planner semester.

## Purpose

Browse curriculum reference and optionally create subjects from selected courses.

## Actors

Student, Browser, Supabase Storage public bucket, local planner DB

## Preconditions

A supported program curriculum JSON/PDF exists; adding selected courses requires active semester.

## Backend and database interactions

Course lists are static `assets/data/curriculum-*.json`; PDF is fetched from public Supabase Storage URL and rendered by browser PDF.js. Adding chosen courses creates local `subjects` rows tagged `source="curriculum"` and setup state; CloudSync later writes subjects.

## Pseudocode

```text
BEGIN
    LOAD static curriculum JSON for selected supported program
    IF matching PDF URL is available THEN
        FETCH PDF and render with PDF.js
    ELSE
        DISPLAY unavailable document state
    ENDIF
    ALLOW search/filter and PDF page, zoom, and rotation controls

    ON add selected course:
        REQUIRE active semester
        PREVENT duplicate course code in that semester
        CREATE local subject with course code, title, units,
            curriculum source, and setup metadata
        SAVE subjects and enqueue CloudSync to `subjects`
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
