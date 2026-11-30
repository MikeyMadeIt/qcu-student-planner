# Student Dashboard

## Description

Builds semester overview, summary cards, grade performance, attendance rate, today schedule and upcoming tasks from the local planner model.

## Flowchart

```mermaid
flowchart TD
 A([Open dashboard]) --> B[Wait for local DB/cloud hydration]
 B --> C[Read active semester and local collections]
 C --> D{Active semester exists?}
 D -->|No| E[Render no academic period and empty metrics] --> Z([Dashboard ready])
 D -->|Yes| F[Filter semester subjects, tasks, grades, attendance]
 F --> G[Compute timeline, task totals, GWA and attendance]
 G --> H{Metrics have source records?}
 H -->|No| I[Render metric empty hints]
 H -->|Yes| J[Render charts and summary values]
 I --> K[Render today's schedule and upcoming tasks]
 J --> K
 K --> L[Refresh on minute tick/calendar change] --> Z
```
