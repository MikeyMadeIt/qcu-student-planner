# Database ERD

## Description

This ERD covers the PostgreSQL tables used by implemented application paths and the tables whose definitions are present in committed migrations. It distinguishes declared foreign keys from relationships that are checked by RLS policies or trigger functions.

## Purpose

Document the repository-verifiable database entities, their known columns and actual declared relationships without presenting the missing deployed schema as if it were available.

## Database Overview

The frontend uses Supabase Auth and PostgREST/RPC calls against a Supabase PostgreSQL database. Most planner data is edited in a localStorage-backed model and synchronized with Supabase. Admin support, messaging, academic calendar, shared events, news, preferences, and audit operations use the database directly.

### Schema evidence and limits

- Inspected all committed migrations in `supabase/migrations/` (0001–0037), the database audit at `docs/audits/SUPABASE_DATABASE_AUDIT.md`, and actual table queries/writes in `assets/js/data/cloud-sync.js`, `assets/js/services/`, and feature modules.
- The repository has **no canonical baseline schema dump** and no live database connection/catalog access. The audit likewise records that live catalog inspection was unavailable. Later migrations refer to core tables that were created outside this migration history.
- There are **31 public-schema entities** in this diagram. Of these, 11 have table definitions in committed migrations; the remainder are partial entity stubs containing only columns/types confirmed by migrations, SQL policy/function references, or active client read/write mappings. Partial stubs are not a substitute for the deployed table DDL.
- For partial tables, an `id` field used as a Supabase `onConflict: 'id'` target is marked `unique`, not `PK`: the canonical primary-key declaration is absent. No missing columns, nullability, defaults, or base-table constraints are guessed.
- `auth.users` is represented only by its referenced `id` key. Its Supabase-managed definition is not reproduced.
- This describes repository evidence, not a claim that the currently deployed database exactly equals the final migration state.

## Entity Definitions

### Identity and profile

- `profiles` — account profile, role, and approval state. Its base DDL is absent. Fields shown are used by migrations and auth/admin clients; `id` is unique because signup uses `ON CONFLICT (id)` and other tables reference it.
- `auth.users` — Supabase-managed identity key shown only as an external reference.

### Student planner and AI entities (partial baseline definitions)

- `semesters` — personal and university-wide periods. The migration history adds the shown period fields and declares its academic-year relationship; the base key and remaining original fields are unavailable.
- `subjects`, `tasks`, `task_checklist_items`, `calendar_events`, `notes`, `attendance`, `grades`, `grade_components`, `grade_assessments`, and `gwa_calculator` — local-first planner records synchronized by `cloud-sync.js`.
- `cancelled_occurrences` — per-user cancellation occurrence data used by schedule/reminder paths.
- `ai_quizzes`, `ai_quiz_questions`, `ai_quiz_attempts`, `ai_flashcard_decks`, `ai_flashcards`, `ai_chat_conversations`, and `ai_chat_messages` — AI history/generated content tables referenced by frontend stores and later RLS/semester migrations. Their baseline DDL is absent.

### Migration-defined entities

- `admin_audit_log`, `admin_messages`, `admin_message_recipients`, `support_tickets`, and `support_ticket_notes` — administrative audit, messaging, and support operations.
- `user_preferences` — one JSON preference object per Auth user.
- `academic_years`, `system_settings`, and the extended shared-semester rows — centralized academic calendar.
- `university_events` — shared event records maintained by administrators.
- `qcu_news_articles` and `qcu_news_sync_state` — cached QCU publications and synchronization lock/status.

## Relationships

### Declared foreign keys shown in the DBML

- `admin_audit_log.actor_id` references `profiles.id` in the final committed migration state. `target_user_id` references `profiles.id` with `ON DELETE SET NULL`.
- Admin messages reference their sender profile; recipient rows reference the message and student profile. Deleting a message or recipient profile cascades to recipient rows.
- Support tickets reference their student profile with `ON DELETE CASCADE`; `updated_by` references a profile. Ticket notes reference their ticket with `ON DELETE CASCADE` and an admin profile.
- `user_preferences.user_id` references `auth.users.id` with `ON DELETE CASCADE`.
- `academic_years.created_by` and `system_settings.updated_by` reference profiles with `ON DELETE SET NULL`.
- `semesters.academic_year_id` references `academic_years.id` with `ON DELETE RESTRICT`; `system_settings.active_semester_id` references `semesters.id` with `ON DELETE RESTRICT`.
- `university_events.created_by` references a profile.
- The semester-link columns in the planner and AI semester-scoped tables reference `semesters.id` with `ON DELETE RESTRICT` (migrations 0031, 0032, and 0034).

### Relationships enforced without a verified declared FK

Committed migrations define SECURITY DEFINER trigger functions and RLS checks that verify ownership or matching semester for `tasks.subject_id`, `notes.subject_id`/`task_id`, `attendance.subject_id`, `grades.subject_id`, AI quiz children, flashcard children, and chat messages. These are documented in the notes below, **not drawn as DBML foreign-key references**, because the baseline DDL establishing physical FK constraints is unavailable. The same caveat applies to `task_checklist_items.task_id` and `grade_components.grade_id` / `grade_assessments.component_id`: the app and RLS use these parent links, but their declared FK constraints cannot be confirmed from committed DDL.

## DBML Source

```dbml
Project qcu_student_planner {
  database_type: 'PostgreSQL'
  Note: 'Repository-evidence ERD. Baseline entities are partial where their original DDL is absent.'
}

// Minimal referenced key only; auth.users is managed by Supabase.
Table auth.users {
  id uuid [unique, note: 'Only the referenced Auth key is shown; this is not the full managed table definition.']
}

// The original profiles DDL is absent. The shown columns are established by
// committed migrations, account-status functions, signup triggers, and clients.
Table profiles {
  id uuid [unique, note: 'Auth-mapped unique identifier; base PK declaration is unavailable.']
  email text
  full_name text
  course text
  year_level text
  school text
  role text
  account_status text
  signup_provider text
  rejection_reason text
  reviewed_by uuid
  reviewed_at timestamptz
  created_at timestamptz
  updated_at timestamptz

  Note: 'Partial baseline definition. Do not infer omitted columns, defaults, nullability, checks, or indexes.'
}

Table subjects {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  semester_id uuid
  online boolean [not null, default: false]

  Note: 'Partial baseline. Other synced columns are omitted because their PostgreSQL types/nullability/defaults are not in committed DDL.'
}

Table tasks {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  subject_id uuid
  semester_id uuid
  time_estimate_min integer

  Note: 'Partial baseline. time_estimate_min has a verified CHECK: NULL or >= 0. Other task columns omitted.'
}

Table task_checklist_items {
  id uuid [unique, note: 'Used by client rows; canonical PK declaration unavailable.']
  task_id uuid
  text text
  done boolean
  position integer

  Note: 'Partial baseline based on active cloud-sync payload. Parent FK declaration is unavailable.'
}

Table calendar_events {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  semester_id uuid

  Note: 'Partial baseline; active cloud sync also uses date/time/title/category/color/note fields, whose DDL is absent.'
}

Table notes {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  subject_id uuid
  task_id uuid
  semester_id uuid

  Note: 'Partial baseline; active cloud sync also uses content and metadata fields, whose DDL is absent.'
}

Table attendance {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  subject_id uuid
  semester_id uuid

  Note: 'Partial baseline; active cloud sync also uses date/status/online/notes fields, whose DDL is absent.'
}

Table grades {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  subject_id uuid
  semester_id uuid

  Note: 'Partial baseline; grade details are stored in child tables. Other base columns are not fully inventoried.'
}

Table grade_components {
  id uuid [unique, note: 'Used as an upsert conflict target; canonical PK declaration unavailable.']
  grade_id uuid

  Note: 'Partial baseline; active sync also writes name, weight, position. Parent FK DDL is unavailable.'
}

Table grade_assessments {
  id uuid [unique, note: 'Used as an upsert conflict target; canonical PK declaration unavailable.']
  component_id uuid

  Note: 'Partial baseline; active sync also writes name, score, total_items, position. Parent FK DDL is unavailable.'
}

Table gwa_calculator {
  id uuid [unique, note: 'Supabase upsert conflict target; canonical PK declaration unavailable.']
  user_id uuid
  semester_id uuid

  Note: 'Partial baseline; active sync also writes label, units, and grade.'
}

Table cancelled_occurrences {
  user_id uuid
  occurrences jsonb

  Note: 'Partial baseline from active upsert/select path; exact primary key and remaining DDL unavailable.'
}

Table semesters {
  id uuid [unique, note: 'Referenced by verified FKs; original PK declaration is not present in this repository.']
  user_id uuid
  client_id text
  name text
  school_year text
  start_date date
  end_date date
  finals_date date
  total_weeks integer
  is_active boolean
  is_university_wide boolean [not null, default: false]
  academic_year_id uuid
  status text [not null, default: 'archived']
  created_at timestamptz
  updated_at timestamptz

  Note: 'Partial augmented definition. user_id is nullable in final migration state. Some original columns/defaults are not known.'
}

Table ai_quizzes {
  id uuid [unique, note: 'Used as a row identifier; original PK declaration unavailable.']
  user_id uuid
  semester_id uuid

  Note: 'Partial baseline; frontend also reads title/topic/difficulty/question_count/created_at. RPC schema omitted.'
}

Table ai_quiz_questions {
  id uuid [unique, note: 'Original PK declaration unavailable.']
  user_id uuid
  quiz_id uuid

  Note: 'Partial baseline; frontend reads question/choices/correct_index/explanation/position.'
}

Table ai_quiz_attempts {
  id uuid [unique, note: 'Original PK declaration unavailable.']
  user_id uuid
  quiz_id uuid
  semester_id uuid

  Note: 'Partial baseline; frontend writes correct_count/total_questions/percent/answers. RPC/schema omitted.'
}

Table ai_flashcard_decks {
  id uuid [unique, note: 'Used as a row identifier; original PK declaration unavailable.']
  user_id uuid
  semester_id uuid

  Note: 'Partial baseline; frontend also reads title/topic/card_count/created_at. RPC schema omitted.'
}

Table ai_flashcards {
  id uuid [unique, note: 'Original PK declaration unavailable.']
  user_id uuid
  deck_id uuid

  Note: 'Partial baseline; frontend reads front/back/position.'
}

Table ai_chat_conversations {
  id uuid [unique, note: 'Used as a row identifier; original PK declaration unavailable.']
  user_id uuid

  Note: 'Partial baseline; frontend reads title/updated_at. RPC schema omitted.'
}

Table ai_chat_messages {
  id uuid [unique, note: 'Original PK declaration unavailable.']
  user_id uuid
  conversation_id uuid

  Note: 'Partial baseline; frontend reads role/content/file_name/position.'
}

Table admin_audit_log {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  actor_id uuid [not null]
  action text [not null]
  target_user_id uuid
  previous_status text
  new_status text
  reason text
  created_at timestamptz [not null, default: `now()`]
  target_email text
  target_full_name text

  indexes {
    (created_at) [name: 'idx_admin_audit_log_created_at']
    (actor_id) [name: 'idx_admin_audit_log_actor_id']
    (target_user_id) [name: 'idx_admin_audit_log_target_user_id']
  }
}

Table admin_messages {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  subject text [not null]
  body text [not null]
  category text [not null]
  sender_id uuid [not null]
  recipient_scope text [not null]
  recipient_count integer [not null, default: 0]
  status text [not null, default: 'sent']
  created_at timestamptz [not null, default: `now()`]
  sent_at timestamptz [not null, default: `now()`]
  deleted_at timestamptz

  indexes {
    (sent_at) [name: 'admin_messages_sent_at_idx']
  }

  Note: 'Checks: category in announcement/update/reminder/maintenance/general; scope in all/selected/single; status in sent/archived; subject 1..150 chars; body 1..4000 chars.'
}

Table admin_message_recipients {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  message_id uuid [not null]
  student_id uuid [not null]
  read_at timestamptz
  created_at timestamptz [not null, default: `now()`]

  indexes {
    (message_id, student_id) [unique, name: 'admin_message_recipients_message_id_student_id_key']
    (student_id, created_at) [name: 'admin_message_recipients_student_idx']
    (message_id) [name: 'admin_message_recipients_message_idx']
  }
}

Table support_tickets {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  ticket_ref text [not null, unique]
  student_id uuid [not null]
  category text [not null]
  subject text [not null]
  description text [not null]
  status text [not null, default: 'open']
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]
  updated_by uuid

  indexes {
    (student_id, created_at) [name: 'support_tickets_student_idx']
    (status) [name: 'support_tickets_status_idx']
    (created_at) [name: 'support_tickets_created_idx']
  }

  Note: 'Checks: category in account/data/schedule/tasks_grades/technical/feature_request/other; status in open/in_progress/waiting_user/resolved/closed; subject 1..150 chars; description 1..4000 chars.'
}

Table support_ticket_notes {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  ticket_id uuid [not null]
  admin_id uuid [not null]
  note text [not null]
  created_at timestamptz [not null, default: `now()`]

  indexes {
    (ticket_id, created_at) [name: 'support_ticket_notes_ticket_idx']
  }

  Note: 'Check: trimmed note length 1..2000 characters.'
}

Table user_preferences {
  user_id uuid [pk, not null]
  prefs jsonb [not null, default: `'{}'::jsonb`]
  updated_at timestamptz [not null, default: `now()`]
}

Table academic_years {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  name text [not null, unique]
  start_date date [not null]
  end_date date [not null]
  status text [not null, default: 'planned']
  created_by uuid
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  indexes {
    (status, start_date) [name: 'academic_years_status_start_idx']
  }

  Note: 'Checks: trimmed name length 4..30; end_date >= start_date; status in planned/active/completed/archived. The migration also declares a unique expression index on lower(name), named academic_years_name_ci_uidx.'
}

Table system_settings {
  id boolean [pk, not null, default: true]
  active_semester_id uuid
  updated_at timestamptz [not null, default: `now()`]
  updated_by uuid

  Note: 'Check id = true; singleton settings row.'
}

Table university_events {
  id uuid [pk, not null, default: `gen_random_uuid()`]
  title text [not null]
  description text
  event_date date [not null]
  start_time time
  end_time time
  location text
  is_published boolean [not null, default: true]
  created_by uuid
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  indexes {
    (event_date) [name: 'university_events_date_idx']
    (is_published, event_date) [name: 'university_events_published_idx']
  }

  Note: 'Checks: title 1..150 chars; description <= 4000 chars; location <= 150 chars; end_time >= start_time when both are present.'
}

Table qcu_news_articles {
  id bigint [pk, not null, increment]
  external_id bigint [unique]
  article_url text [not null, unique]
  title text [not null]
  excerpt text
  featured_image_url text
  published_at timestamptz [not null]
  modified_at timestamptz
  category text [not null]
  source_name text [not null, default: 'Quezon City University']
  synced_at timestamptz [not null, default: `now()`]

  indexes {
    (published_at, id) [name: 'qcu_news_articles_published_idx']
  }

  Note: 'Check category in news/announcement.'
}

Table qcu_news_sync_state {
  id boolean [pk, not null, default: true]
  last_success_at timestamptz
  last_attempt_at timestamptz
  last_error text
  lock_until timestamptz

  Note: 'Check id = true; singleton sync lock/status row; service-role access only.'
}

// Verified database foreign keys and delete actions from committed migrations.
Ref: admin_audit_log.actor_id > profiles.id
Ref: admin_audit_log.target_user_id > profiles.id [delete: set null]
Ref: admin_messages.sender_id > profiles.id
Ref: admin_message_recipients.message_id > admin_messages.id [delete: cascade]
Ref: admin_message_recipients.student_id > profiles.id [delete: cascade]
Ref: support_tickets.student_id > profiles.id [delete: cascade]
Ref: support_tickets.updated_by > profiles.id
Ref: support_ticket_notes.ticket_id > support_tickets.id [delete: cascade]
Ref: support_ticket_notes.admin_id > profiles.id
Ref: user_preferences.user_id > auth.users.id [delete: cascade]
Ref: academic_years.created_by > profiles.id [delete: set null]
Ref: semesters.academic_year_id > academic_years.id [delete: restrict]
Ref: system_settings.active_semester_id > semesters.id [delete: restrict]
Ref: system_settings.updated_by > profiles.id [delete: set null]
Ref: university_events.created_by > profiles.id

// Semester foreign keys added by migrations 0031/0032/0034.
Ref: subjects.semester_id > semesters.id [delete: restrict]
Ref: tasks.semester_id > semesters.id [delete: restrict]
Ref: calendar_events.semester_id > semesters.id [delete: restrict]
Ref: notes.semester_id > semesters.id [delete: restrict]
Ref: attendance.semester_id > semesters.id [delete: restrict]
Ref: grades.semester_id > semesters.id [delete: restrict]
Ref: gwa_calculator.semester_id > semesters.id [delete: restrict]
Ref: ai_quizzes.semester_id > semesters.id [delete: restrict]
Ref: ai_quiz_attempts.semester_id > semesters.id [delete: restrict]
Ref: ai_flashcard_decks.semester_id > semesters.id [delete: restrict]
```

## Database Constraints and Notes

### RLS and authorization

RLS is a row-access policy, not an entity relationship, so it is intentionally not shown as DBML `Ref` lines.

- `profiles` has privileged-column protection in migrations 0013/0025. Approved administrators are identified by `is_admin()`; approved users by `is_approved()`.
- Planner and AI owner policies are defined/repaired in migrations 0016 and 0021–0025. The final policies documented by those files restrict approved users to their own rows and parent-owned child data. The full original policy set for baseline tables cannot be reconstituted from this repository alone.
- `admin_audit_log` is admin-readable and has no client write policy; privileged database functions append audit rows.
- `admin_messages` and recipient rows have role/recipient scoped reads. Writes and read-state changes use SECURITY DEFINER RPCs that check caller role or recipient identity.
- Students can read only their support tickets; internal `support_ticket_notes` are admin-readable only. Ticket/status/note writes use database functions.
- `user_preferences` policies scope all operations to `auth.uid()`.
- `academic_years`, shared semesters and `system_settings` have approved-user read policies; period mutations are restricted to admin RPCs.
- `university_events` is readable by approved users for published rows and by admins for drafts; mutations are through admin-checked RPCs.
- Approved users can read `qcu_news_articles`; only the sync service role mutates `qcu_news_articles` and accesses `qcu_news_sync_state`.

### Functions and triggers affecting relationships

- Auth triggers `handle_new_user()` and `handle_user_email_update()` maintain `profiles` from `auth.users`; signup initializes a pending student profile. `submit_profile_details()` permits pending profile details to be submitted.
- `set_account_status()` enforces approved-admin authority and logs account status changes. `admin_delete_rejected_account()` verifies rejected status and deletes account data; the Edge Function additionally validates the caller and target.
- `assert_owned_fk()` plus `tasks_guard_fk`, `notes_guard_fk`, `attendance_guard_fk`, `grades_guard_fk`, and related triggers reject cross-owner or cross-semester links. Migrations 0033 and 0036 refine task ownership and parent/semester matching.
- `guard_active_semester_assignment()` restricts semester assignment on new/changed academic records; migration 0036 rejects newly inserted rows without a semester and future unactivated university periods.
- Academic calendar RPCs enforce admin role, date/academic-year containment, active-period rules, and audit logging. Partial unique indexes enforce a single active university semester.
- `reset_my_planner_data()` deletes only the authenticated caller's planner/AI records under caller privileges and RLS.
- `claim_qcu_news_sync()` atomically locks news synchronization for the service role.
- No database views are defined by the committed migrations or used by the inspected frontend.

### Verified indexes and deletion behavior

The ERD includes indexes declared in complete migration-defined entities. The `academic_years` migration declares both a unique `name` constraint and the case-insensitive unique expression index `academic_years_name_ci_uidx` on `lower(name)`; expression indexes are recorded here because DBML's portable index syntax does not consistently render PostgreSQL expressions. The baseline table indexes and constraints are incomplete in this repository. Explicit cascades shown are those present in committed DDL; absence of a delete action on a reference means PostgreSQL's default `NO ACTION` behavior. Semester references are explicitly `RESTRICT` and preserve historical planner rows.

### Excluded/uncertain objects

- The repository has no migration history establishing the complete core planner or AI schema, and AI save RPC definitions are absent. Missing columns, primary keys, child foreign keys, defaults, nullability, checks, and indexes are therefore not fabricated.
- `cancelled_class_occurrences` is mentioned by older policy/reset migrations but has no active frontend feature read/write path in the inspected app; it is not counted as an implemented feature entity here.
- Legacy or placeholder objects that are not used by current features are omitted.
- Supabase Storage bucket configuration is not defined by committed SQL/config. Curriculum code references a public hosted Storage path, but its live bucket schema/policies cannot be verified here.
