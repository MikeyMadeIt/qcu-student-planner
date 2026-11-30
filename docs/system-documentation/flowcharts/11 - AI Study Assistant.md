# AI Study Assistant

## Description

Sends study prompts and optional file attachments to an `ai-study` Edge Function and stores chat history through separate client store operations.

## Flowchart

```mermaid
flowchart TD
 A([Open assistant]) --> B[Load conversation list from AI tables]
 B --> C[Enter prompt and optional file]
 C --> D{Prompt/file valid?}
 D -->|No| E[Show validation error] --> C
 D -->|Yes| F[Invoke `ai-study` Edge Function]
 F --> G{Function returns success?}
 G -->|No| H[Show generation error] --> C
 G -->|Yes| I[Render assistant reply]
 I --> J[RPC save_ai_chat_turn]
 J --> K{History saved?}
 K -->|No| L[Show save warning; retain reply] --> Z([Ready])
 K -->|Yes| Z
```
