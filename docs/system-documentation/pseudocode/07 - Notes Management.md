# Notes Management

## Description

Creates rich-text notes with categories/tags, favorites, checklists and links to a current-semester subject or task. The implementation uses categories and filters rather than a separate folder entity.

## Purpose

Capture study notes and find/filter them by metadata or linked planner item.

## Actors

Student, Browser, CloudSync, Supabase PostgreSQL

## Preconditions

Approved student; active semester for new notes.

## Backend and database interactions

Notes and folders are localStorage-backed (`notes` data collection); cloud rows sync to `notes`. Formatting/sanitization, search, filters, bulk favorite/category/delete and note links are frontend behavior. Subject/task references are checked against active semester in UI and parent ownership/semester consistency is protected by DB functions/triggers/RLS.

## Pseudocode

```text
BEGIN
    READ active-semester notes, subjects, and tasks
    DISPLAY notes with search, category, link, and favorite filters

    ON create note:
        REQUIRE active semester
        COLLECT title, content, category, tags, checklist, favorite state,
            and optional subject/task links
        SANITIZE and validate editor content
        REQUIRE title or content according to form rules
        INSERT note with generated id, timestamps, and semesterId into local DB
    ON edit or bulk action:
        UPDATE selected local notes
    ON delete:
        CONFIRM deletion
        DELETE selected notes locally

    SAVE notes
    ENQUEUE CloudSync upsert/delete to `notes`
    IF a linked parent belongs to another semester or user THEN
        DATABASE guard or RLS rejects cloud write
    ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
