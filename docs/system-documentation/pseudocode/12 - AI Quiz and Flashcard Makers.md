# AI Quiz and Flashcard Makers

## Description

Generate quiz questions or flashcard cards via `ai-study`, persist generated artifacts, and support quiz attempts/history.

## Purpose

Create and review AI study materials.

## Actors

Student, Browser, Supabase Edge Function, Supabase PostgreSQL

## Preconditions

Signed-in approved account; valid topic/notes and supported optional file <=8 MB.

## Backend and database interactions

Generation invokes `ai-study` Edge Function (source absent). Quiz persistence calls `save_ai_quiz`, then reads/deletes `ai_quizzes` and `ai_quiz_questions`; attempts insert to `ai_quiz_attempts`. Flashcards call `save_ai_flashcard_deck`, use `ai_flashcard_decks` and `ai_flashcards`. Stores maintain a user-bound localStorage pending-save marker for retry/reconciliation and set semester_id. RPC definitions/schema are missing from this repository.

## Pseudocode

```text
BEGIN
    SELECT saved quizzes/decks for active semester
    USER selects quiz or flashcard mode
    COLLECT topic/notes and applicable quiz count/difficulty
    VALIDATE prompt and optional supported attachment
    ENCODE attachment when supplied
    CALL `ai-study` Edge Function with requested feature

    IF generation fails THEN
        DISPLAY generation error
        KEEP input available
        RETURN
    ENDIF

    IF quiz mode THEN
        VALIDATE returned questions
        STORE user-bound local pending-save marker
        CALL RPC save_ai_quiz
        IF save succeeds THEN
            CLEAR pending marker
            ALLOW quiz attempt
            ON attempt completion:
                INSERT attempt into `ai_quiz_attempts`
        ELSE
            RETAIN pending marker
            DISPLAY save error
        ENDIF
    ELSE
        VALIDATE returned cards
        STORE user-bound local pending-save marker
        CALL RPC save_ai_flashcard_deck
        IF save succeeds THEN
            CLEAR pending marker
        ELSE
            RETAIN pending marker
            DISPLAY save error
        ENDIF
    ENDIF

    SET saved artifact semester_id
    SUPPORT listing, opening, and deleting via corresponding tables
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
