# Overall System Flow

## Description

High-level route from public entry through Google authentication, profile and account-status checks, student/admin workspace modules, semester navigation, and logout.

## Flowchart

```mermaid
flowchart TD
 A([Open application]) --> B[Public landing page / login]
 B --> C[Google OAuth through Supabase Auth]
 C --> D{OAuth session received?}
 D -->|No| E[Show sign-in error; return to login] --> Z([End])
 D -->|Yes| F[Load `profiles` row for authenticated user]
 F --> G{Profile available?}
 G -->|No| H[Show profile-load/retry error] --> Z
 G -->|Yes| I{Account status}
 I -->|Pending, details missing| J[Finish profile; submit_profile_details RPC] --> K[Pending approval page] --> Z
 I -->|Pending, complete| K
 I -->|Rejected| L[Show rejection reason; sign out] --> Z
 I -->|Suspended/other blocked| M[Show blocked state; sign out] --> Z
 I -->|Approved| N{Role}
 N -->|Admin| O[Admin dashboard]
 N -->|Student| P[Student dashboard]
 O --> Q[Admin modules: account review, users, messages, tickets, audit, events, academic calendar]
 P --> R[Planner modules: subjects/schedule, tasks, grades, attendance, notes, calendar, settings]
 P --> S[Study and support modules: AI tools, curriculum, inbox/reports, notifications, news, help]
 R --> T[Select active semester; semester-scoped data views]
 S --> T
 T --> U[Local DB model with CloudSync to Supabase where implemented]
 U --> V{Logout requested?}
 V -->|No| W[Continue navigation; guards verify protected routes] --> T
 V -->|Yes| X[Wait for pending cloud sync]
 X --> Y{Sync pending or failed?}
 Y -->|Yes| W
 Y -->|No| AA[Supabase Auth signOut; clear private cache] --> Z
```
