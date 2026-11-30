# QCU News and Announcements

## Description

Displays cached QCU publication records and requests a server-side sync when the page loads.

## Purpose

Provide searchable, categorized links to QCU website publications.

## Actors

Visitor/Student, Supabase Edge Function, PostgreSQL, QCU website (server-side source)

## Preconditions

Supabase news migration/function configured; public/approved read policy allows access.

## Backend and database interactions

Frontend invokes `sync-qcu-news` with `{pages:1, force:true}` then selects `qcu_news_articles`, filters category/title, paginates, and accepts only HTTPS qcu.edu.ph article/image URLs. Edge Function implementation is present at `supabase/functions/sync-qcu-news`; network fetch/cache details there.

## Pseudocode

```text
BEGIN
    DISPLAY loading state
    INVOKE Edge Function `sync-qcu-news`
        WITH pages = 1 and force = true
    RETAIN returned count or sync error for UI state
    SELECT `qcu_news_articles` newest first
        WITH category, search, and page filters
    FILTER rendered article/image URLs to HTTPS qcu.edu.ph hosts

    IF database query fails THEN
        DISPLAY load error
    ELSE
        DISPLAY results or appropriate empty/sync state
    ENDIF

    ON filter, search, page, or viewport-size change:
        RELOAD appropriate result page
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
