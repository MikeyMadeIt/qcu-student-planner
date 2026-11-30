# Task Management

## Description

Manages semester tasks, status, due dates, subject links, checklists, list/board views and bulk actions.

## Flowchart

```mermaid
flowchart TD
 A([Open tasks]) --> B[Read tasks for active semester]
 B --> C[Render list/board with filters and selection]
 C --> D{Action}
 D -->|Create| E{Active semester?}
 E -->|No| C
 E -->|Yes| F[Validate fields; add local task]
 D -->|Edit/status/checklist/bulk| G[Update local tasks]
 D -->|Delete| H[Confirm then remove local tasks]
 F --> I[Save and queue sync]
 G --> I
 H --> I
 I --> J[CloudSync writes `tasks` and `task_checklist_items`] --> K{Write succeeds?}
 K -->|No| L[Keep dirty local data; show sync error] --> C
 K -->|Yes| C
```
