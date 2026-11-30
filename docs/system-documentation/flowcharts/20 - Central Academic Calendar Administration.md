# Central Academic Calendar Administration

## Description

Administers academic years and shared semester dates/status, including activation or archive.

## Flowchart

```mermaid
flowchart TD
 A([Open academic calendar admin]) --> B[Verify approved admin]
 B --> C[Load system setting, academic years and shared semesters]
 C --> D{Migration available?}
 D -->|No| E[Show unavailable state] --> Z([End])
 D -->|Yes| F{Action}
 F -->|Create/edit year| G[RPC admin_upsert_academic_year]
 F -->|Create/edit semester| H[RPC admin_upsert_academic_semester]
 F -->|Activate| I[Confirm; RPC admin_activate_academic_semester]
 F -->|Archive| J[Confirm; RPC admin_archive_academic_semester]
 G --> K[Database validates/admin-checks/audits]
 H --> K
 I --> K
 J --> K
 K --> L{Success?}
 L -->|No| M[Show error] --> C
 L -->|Yes| N[Reload and publish shared calendar cache] --> C
```
