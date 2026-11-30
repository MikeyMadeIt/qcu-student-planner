# Notifications

## Description

Builds reminders from local planner data and tracks read state per device.

## Purpose

Show due-task and upcoming-class reminders without a server notification feed.

## Actors

Student, Browser, localStorage

## Preconditions

Planner page available; browser local data initialized.

## Backend and database interactions

Frontend notification engine reads local tasks/subjects/preferences; read/dismiss state uses device localStorage. The notification engine checks every 30 seconds while an app page is open and uses browser Notification/service-worker display when permission is granted. No server push schedule or Supabase notification table is present.

## Pseudocode

```text
BEGIN
    NOTIFICATIONS PAGE:
        DERIVE due-soon/overdue items from active tasks
        READ per-device read map from localStorage
        DISPLAY task reminders with all/read/unread filters and paging
        ON open or mark-all-read:
            UPDATE localStorage read map
        ON task/storage change:
            RECOMPUTE and rerender task reminders

    BROWSER REMINDER ENGINE:
        EVERY 30 seconds while an app page is open:
            READ local notification preferences and active-semester data
            IF browser notification permission is granted THEN
                NOTIFY for configured upcoming-class and task-due times,
                    and at/over absence limits
                DEDUPLICATE fired reminders in localStorage
                PRUNE fired-reminder entries older than 48 hours
            ENDIF
        IF no app page is open THEN
            DO NOT send scheduled background notification
        ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
