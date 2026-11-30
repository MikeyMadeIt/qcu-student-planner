# Help, Wallpaper and Pomodoro Utilities

## Description

Provides client-side help search, schedule wallpaper generation and a configurable draggable focus timer.

## Purpose

Offer local study aids without a dedicated backend data model.

## Actors

Student, Browser, localStorage

## Preconditions

Planner page/browser available; wallpaper needs schedule data.

## Backend and database interactions

Help topics and search are static frontend data. Wallpaper reads active local subjects and generates/downloads image in browser. Pomodoro state and timer settings persist in localStorage under its own key. No dedicated Supabase tables/functions are called by these modules.

## Pseudocode

```text
BEGIN
    HELP:
        SEARCH/FILTER static help topics
        OPEN selected topic or hash

    WALLPAPER:
        READ active subjects from DB
        CHOOSE dimensions and theme
        RENDER schedule artwork in browser
        DOWNLOAD generated image

    POMODORO:
        LOAD timer state from localStorage
        SHOW, open, minimize, or configure timer
        WHEN timer runs:
            DECREMENT in browser
            PERSIST state to localStorage
        ON visibility return:
            RECONCILE timer tick

    No utility operation writes a dedicated backend record
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
