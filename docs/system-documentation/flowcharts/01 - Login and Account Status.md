# Login and Account Status

## Description

Google OAuth sign-in, callback session/profile verification, profile completion, approval status routing, and protected-page checks.

## Flowchart

```mermaid
flowchart TD
 A([Start]) --> B[Login page: Google button]
 B --> C[Supabase OAuth Google]
 C --> D{OAuth started?}
 D -->|No| E[Show sign-in error] --> B
 D -->|Yes| F[Callback: parse OAuth error and wait for session]
 F --> G{Session received within 8s?}
 G -->|No| H[Show callback failure] --> Z([End])
 G -->|Yes| I[SELECT profiles by auth user id; retry up to 4 times]
 I --> J{Profile loaded?}
 J -->|No| H
 J -->|Yes| K{Approved?}
 K -->|No: pending, details missing| L[Finish profile form; validate] --> M{Valid and legal consent checked?}
 M -->|No| L
 M -->|Yes| N[RPC submit_profile_details] --> O{RPC succeeds?}
 O -->|No| P[Show save error] --> L
 O -->|Yes| Q[Redirect pending] --> Z
 K -->|No: pending, details complete| Q
 K -->|No: rejected/suspended| R[Sign out; show account status] --> Z
 K -->|Yes| S{Role admin?}
 S -->|Yes| T[Admin dashboard] --> Z
 S -->|No| U[Student dashboard] --> Z
```
