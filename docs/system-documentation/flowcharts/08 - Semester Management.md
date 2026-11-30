# Semester Management

## Description

Combines admin-managed shared QCU academic periods with each student’s active local workspace selection and semester-scoped records.

## Flowchart

```mermaid
flowchart TD
 A([Admin calendar / student planner]) --> B{Actor?}
 B -->|Admin| C[Verify approved admin]
 C --> D[SELECT system_settings, academic_years, shared semesters]
 D --> E{Calendar schema available?}
 E -->|No| F[Show migration unavailable] --> Z([End])
 E -->|Yes| G{Manage periods?}
 G -->|Create/edit| H[Validate period; CALL admin upsert RPC]
 G -->|Activate/archive| I[Confirm; CALL admin activate/archive RPC]
 H --> J[Database role/date/unique checks and audit] --> D
 I --> J
 B -->|Student| K[CloudSync loads personal semesters and shared active period]
 K --> L[Restore/select active workspace locally]
 L --> M[Filter records by semester_id; retain history] --> Z
```
