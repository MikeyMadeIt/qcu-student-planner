# Admin Dashboard and Account Management

## Description

Provides admin statistics, pending/rejected/all-user listings, account detail, status changes, and permanent deletion of rejected accounts.

## Flowchart

```mermaid
flowchart TD
 A([Open admin page]) --> B[Check Supabase session and SELECT own profile]
 B --> C{Approved role=admin?}
 C -->|No| D[Deny/redirect] --> Z([End])
 C -->|Yes| E{Admin section}
 E -->|Dashboard/users/pending/rejected| F[SELECT profiles; filter/page/render]
 F --> G{Action}
 G -->|Approve/reject/suspend/reactivate| H[CALL set_account_status RPC] --> I{RPC succeeds?}
 I -->|No| J[Show error] --> F
 I -->|Yes| K[Audit log written; refresh] --> F
 G -->|Delete rejected| L[Typed confirmation; invoke admin-delete-account]
 L --> M{Edge Function succeeds?}
 M -->|No| J
 M -->|Yes| K
 G -->|View only| Z
```
