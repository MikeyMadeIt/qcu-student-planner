# Attendance Management

## Description

Records attendance outcomes for class dates and displays rates, per-subject summaries and a semester heatmap.

## Flowchart

```mermaid
flowchart TD
 A([Open attendance]) --> B[Read active semester, subjects and records]
 B --> C[Render rates, records and heatmap]
 C --> D{Record action}
 D -->|Add/edit| E[Validate date, subject and status]
 E --> F{Matching subject/date/semester exists?}
 F -->|Yes| G[Update local record]
 F -->|No| H[Insert local record]
 D -->|Bulk| I[Apply selected status/date locally]
 D -->|Delete| J[Confirm and remove local record]
 G --> K[Save and sync `attendance`] 
 H --> K
 I --> K
 J --> K
 K --> L{Sync succeeds?}
 L -->|No| M[Keep local data; show sync error] --> C
 L -->|Yes| N[Recompute summary and heatmap] --> C
```
