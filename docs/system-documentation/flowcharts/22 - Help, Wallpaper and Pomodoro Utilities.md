# Help, Wallpaper and Pomodoro Utilities

## Description

Provides client-side help search, schedule wallpaper generation and a configurable draggable focus timer.

## Flowchart

```mermaid
flowchart TD
 A([Open utility]) --> B{Utility}
 B -->|Help| C[Search static help topics; open selected answer] --> Z([Done])
 B -->|Wallpaper| D[Read active local subjects] --> E[Choose size/theme; render and download locally] --> Z
 B -->|Pomodoro| F[Load state from localStorage] --> G[Run/configure/pause timer] --> H[Persist timer state locally] --> Z
```
