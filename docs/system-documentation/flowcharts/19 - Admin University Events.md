# Admin University Events

## Description

Creates, edits and deletes shared university events, including date ranges or specified dates, for calendar display.

## Flowchart

```mermaid
flowchart TD
 A([Open university events]) --> B[Verify approved admin]
 B --> C[SELECT `university_events`; render calendar/list]
 C --> D{Add/edit/delete?}
 D -->|Add/edit| E[Choose date range or specific dates; validate fields]
 E --> F{Valid?}
 F -->|No| E
 F -->|Yes| G[CALL create/update event RPC]
 D -->|Delete| H[Confirm; CALL delete event RPC]
 G --> I{RPC succeeds?}
 H --> I
 I -->|No| J[Show error] --> C
 I -->|Yes| K[Audit and reload] --> C
 C --> L[Approved student calendar can SELECT published events] --> Z([End])
```
