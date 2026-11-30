# Settings, Preferences and Data Export

## Description

Manages display options, local notification settings, academic period display, sync status, JSON export, and reset.

## Flowchart

```mermaid
flowchart TD
 A([Open settings]) --> B[Load local preferences, academic calendar and sync status]
 B --> C{Action}
 C -->|Display/notification preference| D[Save local preference; apply immediately] --> E[CloudSync user_preferences when applicable] --> B
 C -->|Export| F[Read saved Supabase planner data; build versioned JSON; download] --> B
 C -->|Reset data| J{User confirms?}
 J -->|No| B
 J -->|Yes| K[CALL reset_my_planner_data()] --> L{RPC succeeds?}
 L -->|No| M[Show error; retain local data] --> B
 L -->|Yes| N[Clear private local cache] --> B
```
