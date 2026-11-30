# Admin Support Tickets and Activity Log

## Description

Admins filter and inspect student reports, update ticket statuses, add internal notes, and review the audit log.

## Purpose

Resolve support requests and provide an auditable record of administrative actions.

## Actors

Approved Admin, Student, Supabase PostgreSQL

## Preconditions

Approved admin; ticket notes are restricted to admin through RLS.

## Backend and database interactions

Ticket reads use `support_tickets` with student join and `support_ticket_notes`; status uses `admin_set_ticket_status` (optional note) and note-only action uses `admin_add_ticket_note`. Audit log reads `admin_audit_log`. SQL functions enforce admin and log status changes; internal notes are hidden from students.

## Pseudocode

```text
BEGIN
    VERIFY approved admin

    TICKETS PAGE:
        SELECT paged `support_tickets` and joined student fields
        APPLY filters
        ON ticket open:
            SELECT ticket detail and internal notes
        ON status save:
            VALIDATE allowed status
            CALL RPC admin_set_ticket_status(ticketId, newStatus, optionalNote)
        ON note-only action:
            VALIDATE non-empty note
            CALL RPC admin_add_ticket_note(ticketId, note)
        IF an RPC fails THEN
            DISPLAY error
        ELSE
            RELOAD ticket detail/list
        ENDIF

    ACTIVITY PAGE:
        SELECT newest `admin_audit_log` rows with actor/target joins
        APPLY pagination
        DISPLAY audit entries read-only
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
