# Notes Management

## Description

Creates rich-text notes with categories/tags, favorites, checklists and links to a current-semester subject or task. The implementation uses categories and filters rather than a separate folder entity.

## Flowchart

```mermaid
flowchart TD
 A([Open notes]) --> B[Read notes, active-semester subjects/tasks]
 B --> C[Search/filter/favorite notes]
 C --> D{Create or edit?}
 D -->|No| E{Bulk/delete action?}
 E -->|No| Z([Ready])
 E -->|Yes| F[Update or delete selected local notes] --> J
 D -->|Yes| G[Edit rich text, metadata, checklist and links]
 G --> H{Valid content and active semester?}
 H -->|No| G
 H -->|Yes| I[Save note locally]
 I --> J[CloudSync writes `notes`] --> K{RLS/relationship checks pass?}
 K -->|No| L[Keep dirty local copy; show sync error] --> C
 K -->|Yes| C
```
