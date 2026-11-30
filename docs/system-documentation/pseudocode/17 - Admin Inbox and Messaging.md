# Admin Inbox and Messaging

## Description

Lets admins compose targeted or scoped messages, inspect recipients/read status, filter message history, and archive messages.

## Purpose

Send one-way notices to approved students and manage sent message records.

## Actors

Approved Admin, Student recipients, Supabase PostgreSQL

## Preconditions

Approved admin; recipient list query includes approved student accounts.

## Backend and database interactions

Recipients from `profiles` filtered role=student/account_status=approved. Send via `admin_send_message` RPC; message/recipient creation and role checks occur server-side. Reads `admin_messages`, joined sender and `admin_message_recipients`; archive calls `admin_archive_message` (soft delete) and logs audit.

## Pseudocode

```text
BEGIN
    VERIFY approved admin
    LOAD sent `admin_messages`
    APPLY search, category, date, sort, and page filters

    ON compose:
        VALIDATE subject, category, scope, and body
        LOAD approved student choices when individual scope is selected
        IF individual scope AND no recipients are selected THEN
            DISPLAY recipient validation
            RETURN to compose form
        ENDIF
        CALL RPC admin_send_message(subject, body, category, scope, recipientIds)
        IF RPC fails THEN
            DISPLAY error
        ELSE
            RELOAD sent messages and recipient/read details
        ENDIF

    ON archive:
        CONFIRM archive
        CALL RPC admin_archive_message(messageId)
        DATABASE soft-deletes message and records audit action
        KEEP recipient rows and read state
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
