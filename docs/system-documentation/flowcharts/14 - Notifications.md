# Notifications

## Description

Builds reminders from local planner data and tracks read state per device.

## Flowchart

```mermaid
flowchart TD
 A([Open notifications]) --> B[Derive due-soon and overdue task reminders]
 B --> C[Read device localStorage read state]
 C --> D[Render task reminder list and filters]
 D --> E{User action?}
 E -->|Mark read/all read| F[Update localStorage read map] --> D
 E -->|Planner/settings/storage change| B
 E -->|No| G{Foreground reminder due and permission granted?}
 G -->|Yes| H[Notify through browser/service worker; deduplicate locally] --> G
 G -->|No| G

```
