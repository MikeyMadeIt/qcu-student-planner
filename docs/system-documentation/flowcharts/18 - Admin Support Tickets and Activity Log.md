# Admin Support Tickets and Activity Log

## Description

Admins filter and inspect student reports, update ticket statuses, add internal notes, and review the audit log.

## Flowchart

```mermaid
flowchart TD
 A([Open tickets or activity log]) --> B[Verify approved admin]
 B --> C{Page}
 C -->|Tickets| D[SELECT support_tickets; filter/page]
 D --> E[Open details and admin-only notes]
 E --> F{Update status or add note?}
 F -->|Status| G[RPC admin_set_ticket_status]
 F -->|Note| H[RPC admin_add_ticket_note]
 G --> I{Succeeded?}
 H --> I
 I -->|No| J[Show error] --> E
 I -->|Yes| D
 C -->|Activity log| K[SELECT admin_audit_log with actor/target joins] --> L[Display read-only paginated log] --> Z([End])
```
