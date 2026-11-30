# Login and Account Status

## Description

Google OAuth sign-in, callback session/profile verification, profile completion, approval status routing, and protected-page checks.

## Purpose

Authenticate a user and allow only an approved account into its role-specific workspace.

## Actors

Student, Admin, Supabase Auth, Profiles database, System

## Preconditions

Browser can access the login page; Google provider and Supabase project are configured.

## Backend and database interactions

Supabase Auth `signInWithOAuth(provider=google)` redirects to `pages/auth/callback.html`; callback waits up to 8 seconds for session, then retries profile fetch up to four times at 400 ms. `profiles` is selected by auth user id. `resolveLandingRoute` routes approved admin/student, pending profile completion/pending page, rejection with reason, and blocked/suspended state. `submit_profile_details` RPC saves validated profile details. Approved-page guards recheck session/profile; admin guard requires approved role=admin. DB helpers `is_approved()`/`is_admin()` and RLS enforce protected data access.

## Pseudocode

```text
BEGIN
    DISPLAY login page

    WHEN Google sign-in is clicked:
        CALL Supabase Auth signInWithOAuth
            WITH provider = "google"
            WITH redirect = callback.html
            WITH prompt = "select_account"

        IF OAuth initiation fails THEN
            DISPLAY readable sign-in error
            RETURN to login page
        ENDIF
    ENDWHEN

    AT callback:
        IF OAuth error is present THEN
            DISPLAY sign-in failure
            END
        ENDIF

        WAIT up to 8 seconds for OAuth session
        IF no session is received THEN
            DISPLAY retry message
            END
        ENDIF

        RETRY SELECT profiles row for authenticated user id
            UP TO 4 times
            WAIT 400 milliseconds between attempts

        IF profile is unavailable THEN
            DISPLAY profile-load failure
            END
        ENDIF

        IF account_status = approved AND role = admin THEN
            REDIRECT to admin dashboard
        ELSE IF account_status = approved THEN
            REDIRECT to student dashboard
        ELSE IF account_status = pending AND required details are missing THEN
            REDIRECT to finish-profile page
        ELSE IF account_status = pending THEN
            REDIRECT to pending page
        ELSE IF account_status = rejected THEN
            CALL Supabase Auth signOut
            DISPLAY rejection reason
        ELSE
            CALL Supabase Auth signOut
            DISPLAY blocked or suspended message
        ENDIF
    END CALLBACK

    ON finish-profile submission:
        VALIDATE name, program, campus, year level, and required legal acceptance
        IF validation fails THEN
            DISPLAY field errors
            RETURN to form
        ENDIF

        CALL RPC submit_profile_details(...)
        IF RPC succeeds THEN
            SET one-time sessionStorage preview flag
            REDIRECT to pending page
        ELSE
            DISPLAY save error
        ENDIF
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
