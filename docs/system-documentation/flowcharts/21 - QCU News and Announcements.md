# QCU News and Announcements

## Description

Displays cached QCU publication records and requests a server-side sync when the page loads.

## Flowchart

```mermaid
flowchart TD
 A([Open news]) --> B[Invoke `sync-qcu-news` Edge Function]
 B --> C[SELECT `qcu_news_articles` with filters/page]
 C --> D{Database query succeeds?}
 D -->|No| E[Show load error] --> Z([End])
 D -->|Yes| F{Rows available?}
 F -->|No| G[Show empty or sync warning] --> H{Filter/page change?}
 F -->|Yes| I[Validate links; render article cards] --> H
 H -->|Yes| C
 H -->|No| Z
```
