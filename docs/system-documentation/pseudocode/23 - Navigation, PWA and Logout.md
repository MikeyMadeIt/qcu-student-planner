# Navigation, PWA and Logout

## Description

Routes between static pages, provides soft navigation/PWA caching, guards protected pages and safely signs out after pending cloud sync settles.

## Purpose

Load the correct role workspace and terminate authenticated sessions without losing pending local changes.

## Actors

Student, Admin, Browser, Supabase Auth, Service Worker, CloudSync

## Preconditions

User navigates to app; protected pages require approved profile; sign-out requires sync complete/no sync error.

## Backend and database interactions

`index.html` links to login; page navigation/sidebar links provide module routes. `app-guard.js` checks Supabase SDK/session/profile before exposing protected content; `admin-guard` requires admin. Soft navigation loads scripts/pages where supported. Service worker cache behavior described in `service-worker.js`; auth/admin routes are excluded. Logout waits pending CloudSync and refuses sign-out on pending/error, calls Supabase Auth signOut and clears private DB cache.

## Pseudocode

```text
BEGIN
    ON entry:
        ROUTE to landing/login or requested page

    IF student or admin page is protected THEN
        HIDE content while loading Supabase session and profile
        IF session/profile is missing or account is unauthorized/pending/rejected/suspended THEN
            REDIRECT or show recovery/status state
            STOP
        ENDIF
        IF admin page AND caller is not approved admin THEN
            DENY access
            STOP
        ENDIF
    ENDIF

    NAVIGATE via links or supported soft navigation
    APPLY configured service-worker cache strategy

    ON logout:
        WAIT for pending CloudSync writes
        IF sync is pending OR last sync has an error THEN
            KEEP session
            ASK user to retry synchronization
        ELSE
            CALL Supabase Auth signOut
            CLEAR private local cache
            REDIRECT to login
        ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
