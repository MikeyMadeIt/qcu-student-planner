# AI Quiz and Flashcard Makers

## Description

Generate quiz questions or flashcard cards via `ai-study`, persist generated artifacts, and support quiz attempts/history.

## Flowchart

```mermaid
flowchart TD
 A([Open AI maker]) --> B[Load saved semester quizzes/decks]
 B --> C[Choose quiz/flashcard; enter source and options]
 C --> D{Input valid?}
 D -->|No| E[Show validation error] --> C
 D -->|Yes| F[Invoke `ai-study` Edge Function]
 F --> G{Generation succeeds?}
 G -->|No| H[Show error] --> C
 G -->|Yes| I{Requested artifact}
 I -->|Quiz| J[Validate questions; save via `save_ai_quiz`] --> L{Saved?}
 I -->|Flashcards| K[Validate cards; save via `save_ai_flashcard_deck`] --> L
 L -->|No| M[Keep user-bound pending marker; show save error] --> B
 L -->|Yes| N[Set semester; quiz attempts insert into `ai_quiz_attempts`] --> B
```
