# Student Inbox and Support Reports

## Description

Students read admin messages and manage read state; submit support reports and view ticket status.

## Purpose

Provide a read-only admin message channel and a support ticket submission/status view.

## Actors

Student, Admin, Supabase PostgreSQL

## Preconditions

Signed-in approved student; approved-only RLS expected for rows.

## Backend and database interactions

Inbox selects `admin_message_recipients` joined to `admin_messages`, filters recipient/user and read state; read toggle uses `set_message_read_status` RPC. Report submit calls `submit_support_report`; lists/details select `support_tickets`. RLS limits ticket to student or admin; internal `support_ticket_notes` are admin-only.

## Pseudocode

```text
BEGIN
    VERIFY Supabase session

    INBOX:
        SELECT recipient rows joined to `admin_messages` for authenticated user
        APPLY unread, search, and page filters
        ON open or read-state toggle:
            CALL RPC set_message_read_status(messageId, requestedReadState)

    SUPPORT REPORT:
        ON report submission:
            VALIDATE category
            VALIDATE subject length from 1 to 150
            VALIDATE description length from 1 to 4000
            CALL RPC submit_support_report(category, subject, description)
            IF RPC returns ticket id and reference THEN
                DISPLAY confirmation
                REFRESH own ticket list
            ELSE
                DISPLAY submission error
            ENDIF
        SELECT own `support_tickets` by student_id
        DISPLAY ticket status and details
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
