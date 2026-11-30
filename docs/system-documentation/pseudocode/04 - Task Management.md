# Task Management

## Description

Manages semester tasks, status, due dates, subject links, checklists, list/board views and bulk actions.

## Purpose

Track assignments and deadlines.

## Actors

Student, Browser, CloudSync, Supabase PostgreSQL

## Preconditions

Approved student; new tasks require active semester.

## Backend and database interactions

Local `DB` collection; CloudSync syncs `tasks` plus child `task_checklist_items` (deletes/reinserts checklist for changed task). Task ownership and parent/semester matching have SQL triggers in migrations 0033/0036; RLS limits owner.

## Pseudocode

```text
BEGIN
    READ active-semester tasks and subject list from DB
    DISPLAY searchable task list or board
    ALLOW selection and bulk operations

    ON create task:
        REQUIRE active semester
        VALIDATE title and optional due date, subject, and checklist
        INSERT task with generated id and semesterId into local collection
    ON edit, status, progress, checklist, or bulk action:
        UPDATE selected local task records
    ON delete:
        CONFIRM deletion
        DELETE selected tasks from local collection

    SAVE task collection
    ENQUEUE CloudSync
    CloudSync UPSERTS changed tasks
    FOR each changed task:
        REPLACE its `task_checklist_items` rows
    ENDFOR
    DELETE checklist children before deleting removed tasks

    IF Supabase or RLS rejects a write THEN
        RETAIN dirty local state
        DISPLAY sync error
    ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
