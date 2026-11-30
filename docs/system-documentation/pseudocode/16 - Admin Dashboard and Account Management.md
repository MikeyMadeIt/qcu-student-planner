# Admin Dashboard and Account Management

## Description

Provides admin statistics, pending/rejected/all-user listings, account detail, status changes, and permanent deletion of rejected accounts.

## Purpose

Review applications and administer user account status.

## Actors

Approved Admin, Supabase Auth, Profiles, Admin Audit Log, Edge Function

## Preconditions

Admin page requires a valid Supabase session and profile role=admin, account_status=approved.

## Backend and database interactions

`AdminService.verifyAdminAccess` selects `profiles`. Dashboard and account lists select `profiles`. Status changes call `set_account_status` RPC, which validates admin/status and writes audit log. Permanent deletion frontend invokes `admin-delete-account` Edge Function; its source validates/deletes using service-side authority and RPC `admin_delete_rejected_account` exists in SQL migration. Admin guard and database `is_admin()`/RLS are enforcement layers.

## Pseudocode

```text
BEGIN
    CALL requireAdmin
        VERIFY Supabase session
        SELECT own `profiles` role and account_status
    IF caller is not approved admin THEN
        REDIRECT or deny page
        STOP
    ENDIF

    DASHBOARD:
        SELECT profiles
        COMPUTE status, program, campus, and registration summaries in browser
    USER LIST:
        SELECT paged profiles with status/search/date/sort filters

    ON approve, reject, suspend, or reactivate:
        COLLECT required reason where applicable
        CALL RPC set_account_status(target, status, reason)
        IF RPC fails THEN
            DISPLAY error
        ELSE
            REFRESH list/dashboard
        ENDIF

    ON permanent deletion:
        REQUIRE target account status = rejected
        REQUIRE typed confirmation
        INVOKE Edge Function admin-delete-account(target_user_id, reason)
        IF function succeeds THEN
            REFRESH rejected-account list
        ELSE
            DISPLAY function error
        ENDIF
    DATABASE admin checks, RLS, and audit log apply to privileged actions
END
```

## Expected output and postconditions

The feature displays its resulting page or state. Changes are committed to the storage layer described above when successful; validation, authorization, network, or persistence failures are reported and are not presented as successful writes.
