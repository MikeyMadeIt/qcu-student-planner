# Calendar

## Description

Combines local subjects, task deadlines and calendar events in month/week/day views; imports ICS and fetches university dates.

## Flowchart

```mermaid
flowchart TD
 A([Open calendar]) --> B[Read active-semester subjects/tasks/events locally]
 B --> C[SELECT `university_events`] 
 C --> D{University query succeeds?}
 D -->|No| E[Render planner data and university error state]
 D -->|Yes| F[Merge display sources]
 E --> G[Render filtered month/week/day agenda]
 F --> G
 G --> H{User action?}
 H -->|Add/edit/delete event| I[Save local `calendar_events`] --> J[CloudSync upsert/delete] --> G
 H -->|Import ICS| K[Parse/validate file in browser] --> L[Preview and add selected events locally] --> J
 H -->|Export| N[Generate and download ICS locally] --> G
 H -->|Navigate/filter| G
```
