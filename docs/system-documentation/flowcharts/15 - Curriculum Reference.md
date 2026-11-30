# Curriculum Reference

## Description

Loads a program curriculum data file and PDF viewer; allows selecting courses into the current planner semester.

## Flowchart

```mermaid
flowchart TD
 A([Open curriculum]) --> B[Load selected program JSON]
 B --> C[Fetch PDF from public Storage URL]
 C --> D{PDF available?}
 D -->|No| E[Show document unavailable; course list remains usable]
 D -->|Yes| F[Render PDF; page/zoom/rotation controls]
 E --> G[Search/filter courses]
 F --> G
 G --> H{Add selected courses?}
 H -->|No| Z([Ready])
 H -->|Yes| I{Active semester and not already added?}
 I -->|No| J[Explain missing period/duplicates] --> G
 I -->|Yes| K[Create local curriculum subjects] --> L[Save and CloudSync `subjects`] --> Z
```
