# Subject and Schedule Management

## Description

Creates and edits semester-scoped subjects and their weekly class schedule; schedule page also records class attendance and cancellations.

## Flowchart

```mermaid
flowchart TD
 A([Open schedule]) --> B[Read active semester and local subjects]
 B --> C[Render day/list/timetable]
 C --> D{Subject action?}
 D -->|Add| E{Active semester?}
 E -->|No| F[Require active period] --> C
 E -->|Yes| G[Validate subject/class fields]
 G --> H[Insert local subject with semesterId]
 D -->|Edit/archive/delete| I[Update or remove local subject]
 H --> J[Save DB collection and queue CloudSync]
 I --> J
 J --> K[UPSERT/DELETE `subjects` for signed-in owner]
 K --> L{Cloud write succeeds?}
 L -->|No| M[Keep local copy; show sync status/error] --> C
 L -->|Yes| C
 D -->|Class date action| N[Update local attendance/cancellation] --> J
```
