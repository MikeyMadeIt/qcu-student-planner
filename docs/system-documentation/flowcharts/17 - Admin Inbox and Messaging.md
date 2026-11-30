# Admin Inbox and Messaging

## Description

Lets admins compose targeted or scoped messages, inspect recipients/read status, filter message history, and archive messages.

## Flowchart

```mermaid
flowchart TD
 A([Open admin inbox]) --> B[Verify admin; load messages and recipient data]
 B --> C[Filter/search/page messages]
 C --> D{Compose or archive?}
 D -->|Compose| E[Validate fields and scope]
 E --> F{Targeted recipients selected if required?}
 F -->|No| G[Show recipient validation] --> E
 F -->|Yes| H[RPC admin_send_message]
 H --> I{Success?}
 I -->|No| J[Show error] --> E
 I -->|Yes| B
 D -->|Archive| K[Confirm; RPC admin_archive_message]
 K --> L{Success?}
 L -->|No| J
 L -->|Yes| B
 D -->|Inspect| B
```
