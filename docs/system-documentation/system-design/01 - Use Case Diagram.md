# Use Case Diagram

## Description

This diagram shows the implemented interactions available to student and administrator accounts, plus the external authentication services used to establish and end a session.

## Purpose

Show the system boundary, actual actors, and the application features those actors can access. The diagram follows the current pages, modules, service calls, and existing system pseudocode.

## Actors

- **Student** — approved student account; can use student planner, study, support, and account settings features.
- **Admin** — approved administrator account; can review accounts, manage shared academic periods and events, send messages, and handle tickets.
- **Google OAuth** — external identity provider used by the Google sign-in flow.
- **Supabase Auth** — external authentication/session service. The frontend initiates OAuth and uses Supabase Auth session APIs.

New users are created as pending student profiles. They can submit their profile details and check their status, but cannot access protected student features until approved. Admin features require an approved profile with role `admin`.

## Use Cases

### Student

- Sign in with Google and check account status
- Complete pending profile details
- View student dashboard
- Manage subjects and class schedules
- Manage tasks and checklists
- Manage grades and calculate GWA
- Record and review attendance
- Manage notes, categories, tags, and favorites (there is no separate folder entity)
- View and switch semester workspace
- View calendar, import/export ICS, and see university events
- Manage settings and appearance
- Export saved planner data as JSON
- Reset personal planner data
- Use AI study assistant, quiz maker, and flashcard maker
- Browse curriculum references and add selected courses as subjects
- Read admin inbox messages and update message read state
- Submit support reports and view ticket status
- View task reminders and receive foreground browser reminders when permitted
- Read QCU news and announcements
- Use help, wallpaper, and Pomodoro utilities
- Sign out

### Admin

- Sign in with Google and check account status
- View admin dashboard
- Search, inspect, filter, and monitor user profiles
- Approve, reject, suspend, or reactivate accounts
- Permanently delete rejected accounts after confirmation
- Manage university academic years and shared semesters
- Manage shared university events
- Compose, send, inspect, and archive student messages
- Review support tickets, change status, and add internal notes
- View read-only administrative activity log
- Sign out

## Diagram Source

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam shadowing false
skinparam actorStyle awesome

actor Student
actor Admin
actor "Google OAuth" as Google
actor "Supabase Auth" as SupaAuth

rectangle "Kyusiyu Student Planner" {
  usecase "Sign in with Google" as UC_SignIn
  usecase "Authenticate with Google OAuth" as UC_OAuth
  usecase "Create/manage Supabase session" as UC_Session
  usecase "Check profile and account status" as UC_Status
  usecase "Complete pending profile" as UC_Profile
  usecase "Sign out" as UC_SignOut

  usecase "View student dashboard" as UC_Dashboard
  usecase "Manage subjects and class schedule" as UC_Schedule
  usecase "Manage tasks and checklists" as UC_Tasks
  usecase "Manage grades and calculate GWA" as UC_Grades
  usecase "Record and review attendance" as UC_Attendance
  usecase "Manage notes and metadata" as UC_Notes
  usecase "View/switch semester workspace" as UC_SemesterStudent
  usecase "View calendar and import/export ICS" as UC_Calendar
  usecase "Manage settings and appearance" as UC_Settings
  usecase "Export saved planner data" as UC_Export
  usecase "Reset personal planner data" as UC_Reset
  usecase "Use AI study assistant" as UC_AIChat
  usecase "Generate quizzes and flashcards" as UC_AIGenerate
  usecase "Browse curriculum references" as UC_Curriculum
  usecase "Read admin messages" as UC_Inbox
  usecase "Submit support report and view status" as UC_Support
  usecase "View reminders / receive browser reminders" as UC_Notifications
  usecase "Read QCU news" as UC_News
  usecase "Use help, wallpaper, and Pomodoro" as UC_Utilities

  usecase "View admin dashboard" as UC_AdminDashboard
  usecase "Search and inspect user accounts" as UC_Users
  usecase "Approve/reject/suspend/reactivate account" as UC_Review
  usecase "Permanently delete rejected account" as UC_DeleteAccount
  usecase "Manage academic years and shared semesters" as UC_AcademicCalendar
  usecase "Manage university events" as UC_UniversityEvents
  usecase "Send and archive student messages" as UC_AdminMessages
  usecase "Review tickets and add internal notes" as UC_AdminTickets
  usecase "View administrative activity log" as UC_Audit
}

Student --> UC_SignIn
Student --> UC_Profile
Student --> UC_Status
Student --> UC_SignOut
Student --> UC_Dashboard
Student --> UC_Schedule
Student --> UC_Tasks
Student --> UC_Grades
Student --> UC_Attendance
Student --> UC_Notes
Student --> UC_SemesterStudent
Student --> UC_Calendar
Student --> UC_Settings
Student --> UC_Export
Student --> UC_Reset
Student --> UC_AIChat
Student --> UC_AIGenerate
Student --> UC_Curriculum
Student --> UC_Inbox
Student --> UC_Support
Student --> UC_Notifications
Student --> UC_News
Student --> UC_Utilities

Admin --> UC_SignIn
Admin --> UC_Status
Admin --> UC_SignOut
Admin --> UC_AdminDashboard
Admin --> UC_Users
Admin --> UC_Review
Admin --> UC_DeleteAccount
Admin --> UC_AcademicCalendar
Admin --> UC_UniversityEvents
Admin --> UC_AdminMessages
Admin --> UC_AdminTickets
Admin --> UC_Audit

UC_SignIn ..> UC_OAuth : <<include>>
UC_SignIn ..> UC_Session : <<include>>
UC_SignIn ..> UC_Status : <<include>>
UC_Profile ..> UC_Status : <<extend>> [pending and details missing]
UC_SignOut ..> UC_Session : <<include>>
Google --> UC_OAuth
SupaAuth --> UC_Session
SupaAuth --> UC_SignOut

UC_DeleteAccount ..> UC_Users : <<extend>> [rejected account selected and confirmed]
UC_Reset ..> UC_Settings : <<extend>> [reset selected and confirmed]
UC_Export ..> UC_Settings : <<extend>> [export selected]
@enduml
```

## Explanation of Relationships

- Signing in includes the Google OAuth exchange, creation/retrieval of the Supabase Auth session, and profile/account-status checking performed by the callback route.
- Completing the profile extends the status-check path only when the account is pending and required details are missing.
- Supabase Auth is the session service; Google OAuth is its external identity provider. The application does not implement a separate password login.
- Admin-only operations are separate from student interactions and also require server-side admin checks/RLS, not only a hidden page or UI role.
- Account deletion, personal data reset, and JSON export are optional settings/account-management actions. Deletion/reset require explicit confirmation in the UI.
- Central academic calendar administration changes the shared period that students can view/switch to. University event administration publishes events consumed by the student calendar.
- Notes support categories and metadata, not a standalone folder management feature. Student notifications include a local reminder list and foreground browser notifications; no server push subscription is implemented.
