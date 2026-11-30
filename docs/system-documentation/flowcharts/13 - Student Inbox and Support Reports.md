# Student Inbox and Support Reports

## Description

Students read admin messages and manage read state; submit support reports and view ticket status.

## Flowchart

```mermaid
flowchart TD
 A([Open student inbox/report]) --> B{Page}
 B -->|Inbox| C[SELECT recipient rows joined to admin_messages]
 C --> D[Filter/search/page; display message]
 D --> E{Read-state action?}
 E -->|Yes| F[RPC set_message_read_status] --> D
 E -->|No| Z([Ready])
 B -->|Report| G[Validate category, subject, description]
 G --> H{Valid?}
 H -->|No| I[Show field error] --> G
 H -->|Yes| J[RPC submit_support_report]
 J --> K{Ticket created?}
 K -->|No| L[Show submit error] --> G
 K -->|Yes| M[SELECT own support_tickets; show reference/status] --> Z
```
