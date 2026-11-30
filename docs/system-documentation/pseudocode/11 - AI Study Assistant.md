# AI Study Assistant

## Description

Sends study prompts and optional file attachments to an `ai-study` Edge Function and stores chat history through separate client store operations.

## Purpose

Generate AI study responses and reopen/manage saved conversations.

## Actors

Student, Browser, Supabase Edge Function, Gemini service (server side), PostgreSQL AI tables

## Preconditions

Signed-in approved account, valid prompt; optional PDF/JPG/PNG attachment <=8 MB.

## Backend and database interactions

`AIService` invokes Edge Function `ai-study` (implementation is not present in repository). Chat turns use RPC `save_ai_chat_turn`; history reads `ai_chat_conversations` and `ai_chat_messages`; rename/update and delete conversation rows through Supabase. Edge function behavior/model authorization cannot be verified here.

## Pseudocode

```text
BEGIN
    DISPLAY assistant
    LOAD saved conversations from `ai_chat_conversations`

    ON prompt submission:
        VALIDATE non-empty prompt
        VALIDATE optional attachment is PDF, JPG, or PNG and <= 8 MB
        IF attachment is supplied THEN
            READ and base64-encode file in browser
        ENDIF
        CALL Supabase Edge Function `ai-study`
            WITH feature = "assistant", prompt, and optional file
        IF invocation or response fails THEN
            DISPLAY generation error
            KEEP prompt available
            RETURN
        ENDIF
        DISPLAY returned assistant text
        CALL RPC save_ai_chat_turn with conversation, prompt, and reply
        IF history save fails THEN
            DISPLAY history-save warning
            KEEP generated response visible
        ENDIF

    ON conversation action:
        REOPEN, rename, or delete using AI chat tables/store
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
