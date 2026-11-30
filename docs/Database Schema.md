## Table `profiles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `full_name` | `text` |  Nullable |
| `course` | `text` |  Nullable |
| `year_level` | `text` |  Nullable |
| `school` | `text` |  Nullable |
| `role` | `text` |  |
| `account_status` | `text` |  |
| `reviewed_by` | `uuid` |  Nullable |
| `reviewed_at` | `timestamptz` |  Nullable |
| `rejection_reason` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `email` | `text` |  Unique |
| `signup_provider` | `text` |  |

## Table `semesters`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  Nullable |
| `name` | `text` |  |
| `school_year` | `text` |  |
| `start_date` | `date` |  Nullable |
| `end_date` | `date` |  Nullable |
| `finals_date` | `date` |  Nullable |
| `total_weeks` | `int4` |  |
| `is_active` | `bool` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `client_id` | `text` |  Nullable |
| `is_university_wide` | `bool` |  |
| `academic_year_id` | `uuid` |  Nullable |
| `status` | `text` |  |

## Table `subjects`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  Nullable |
| `code` | `text` |  Nullable |
| `title` | `text` |  Nullable |
| `description` | `text` |  Nullable |
| `type` | `text` |  Nullable |
| `units` | `numeric` |  |
| `section` | `text` |  Nullable |
| `days` | `_text` |  |
| `start_time` | `time` |  Nullable |
| `end_time` | `time` |  Nullable |
| `room` | `text` |  Nullable |
| `building` | `text` |  Nullable |
| `professor` | `text` |  Nullable |
| `professor_email` | `text` |  Nullable |
| `color` | `text` |  Nullable |
| `notes` | `text` |  Nullable |
| `absence_limit` | `int4` |  Nullable |
| `archived` | `bool` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `online` | `bool` |  |
| `source` | `text` |  Nullable |
| `setup_status` | `text` |  Nullable |
| `curriculum_key` | `text` |  Nullable |

## Table `tasks`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  Nullable |
| `subject_id` | `uuid` |  Nullable |
| `title` | `text` |  |
| `description` | `text` |  Nullable |
| `category` | `text` |  Nullable |
| `priority` | `text` |  |
| `due_date` | `date` |  Nullable |
| `due_time` | `time` |  Nullable |
| `status` | `text` |  |
| `progress` | `int4` |  |
| `reminder` | `bool` |  |
| `remind_before_min` | `int4` |  Nullable |
| `repeat` | `text` |  |
| `score` | `numeric` |  Nullable |
| `remarks` | `text` |  Nullable |
| `completed_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `time_estimate_min` | `int4` |  Nullable |

## Table `task_checklist_items`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `task_id` | `uuid` |  |
| `text` | `text` |  |
| `done` | `bool` |  |
| `position` | `int4` |  |
| `created_at` | `timestamptz` |  |

## Table `notes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  Nullable |
| `subject_id` | `uuid` |  Nullable |
| `task_id` | `uuid` |  Nullable |
| `title` | `text` |  |
| `content` | `text` |  |
| `category` | `text` |  Nullable |
| `tags` | `_text` |  |
| `pinned` | `bool` |  |
| `favorite` | `bool` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `calendar_events`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  Nullable |
| `title` | `text` |  |
| `note` | `text` |  Nullable |
| `date` | `date` |  |
| `start_time` | `time` |  Nullable |
| `end_time` | `time` |  Nullable |
| `category` | `text` |  Nullable |
| `color` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `attendance`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  Nullable |
| `subject_id` | `uuid` |  |
| `date` | `date` |  |
| `status` | `text` |  |
| `online` | `bool` |  |
| `notes` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `grades`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  |
| `subject_id` | `uuid` |  |
| `final_grade` | `numeric` |  Nullable |
| `remarks` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `grade_components`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `grade_id` | `uuid` |  |
| `name` | `text` |  |
| `weight` | `numeric` |  |
| `position` | `int4` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `grade_assessments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `component_id` | `uuid` |  |
| `name` | `text` |  |
| `score` | `numeric` |  |
| `total_items` | `numeric` |  |
| `position` | `int4` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `gwa_calculator`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `semester_id` | `uuid` |  Nullable |
| `label` | `text` |  |
| `units` | `numeric` |  |
| `grade` | `numeric` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `student_services`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `name` | `text` |  |
| `category` | `text` |  Nullable |
| `description` | `text` |  Nullable |
| `eligibility` | `text` |  Nullable |
| `requirements` | `_text` |  |
| `application_url` | `text` |  Nullable |
| `contact_email` | `text` |  Nullable |
| `contact_number` | `text` |  Nullable |
| `is_available` | `bool` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `admin_audit_log`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `actor_id` | `uuid` |  |
| `action` | `text` |  |
| `target_user_id` | `uuid` |  Nullable |
| `previous_status` | `text` |  Nullable |
| `new_status` | `text` |  Nullable |
| `reason` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `target_email` | `text` |  Nullable |
| `target_full_name` | `text` |  Nullable |

## Table `admin_messages`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `subject` | `text` |  |
| `body` | `text` |  |
| `category` | `text` |  |
| `sender_id` | `uuid` |  |
| `recipient_scope` | `text` |  |
| `recipient_count` | `int4` |  |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |
| `sent_at` | `timestamptz` |  |
| `deleted_at` | `timestamptz` |  Nullable |

## Table `admin_message_recipients`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `message_id` | `uuid` |  |
| `student_id` | `uuid` |  |
| `read_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `support_tickets`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ticket_ref` | `text` |  Unique |
| `student_id` | `uuid` |  |
| `category` | `text` |  |
| `subject` | `text` |  |
| `description` | `text` |  |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `updated_by` | `uuid` |  Nullable |

## Table `support_ticket_notes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `ticket_id` | `uuid` |  |
| `admin_id` | `uuid` |  |
| `note` | `text` |  |
| `created_at` | `timestamptz` |  |

## Table `cancelled_occurrences`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `user_id` | `uuid` | Primary |
| `occurrences` | `jsonb` |  |
| `updated_at` | `timestamptz` |  |

## Table `ai_quizzes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `title` | `text` |  |
| `topic` | `text` |  |
| `difficulty` | `text` |  |
| `question_count` | `int4` |  |
| `source_file_name` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `semester_id` | `uuid` |  Nullable |

## Table `ai_quiz_questions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `quiz_id` | `uuid` |  |
| `user_id` | `uuid` |  |
| `position` | `int4` |  |
| `question` | `text` |  |
| `choices` | `jsonb` |  |
| `correct_index` | `int2` |  |
| `explanation` | `text` |  |

## Table `ai_quiz_attempts`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `quiz_id` | `uuid` |  |
| `user_id` | `uuid` |  |
| `correct_count` | `int4` |  |
| `total_questions` | `int4` |  |
| `percent` | `int2` |  |
| `answers` | `jsonb` |  |
| `created_at` | `timestamptz` |  |
| `semester_id` | `uuid` |  Nullable |

## Table `ai_flashcard_decks`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `title` | `text` |  |
| `topic` | `text` |  |
| `card_count` | `int4` |  |
| `source_file_name` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |
| `semester_id` | `uuid` |  Nullable |

## Table `ai_flashcards`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `deck_id` | `uuid` |  |
| `user_id` | `uuid` |  |
| `position` | `int4` |  |
| `front` | `text` |  |
| `back` | `text` |  |

## Table `ai_chat_conversations`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `title` | `text` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `ai_chat_messages`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `conversation_id` | `uuid` |  |
| `user_id` | `uuid` |  |
| `position` | `int4` |  |
| `role` | `text` |  |
| `content` | `text` |  |
| `file_name` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `cancelled_class_occurrences`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` |  |
| `subject_id` | `uuid` |  |
| `date` | `date` |  |
| `reason` | `text` |  |
| `cancelled_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `user_preferences`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `user_id` | `uuid` | Primary |
| `prefs` | `jsonb` |  |
| `updated_at` | `timestamptz` |  |

## Table `university_events`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `title` | `text` |  |
| `description` | `text` |  Nullable |
| `event_date` | `date` |  |
| `start_time` | `time` |  Nullable |
| `end_time` | `time` |  Nullable |
| `location` | `text` |  Nullable |
| `is_published` | `bool` |  |
| `created_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `qcu_news_articles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `external_id` | `int8` |  Nullable Unique |
| `article_url` | `text` |  Unique |
| `title` | `text` |  |
| `excerpt` | `text` |  Nullable |
| `featured_image_url` | `text` |  Nullable |
| `published_at` | `timestamptz` |  |
| `modified_at` | `timestamptz` |  Nullable |
| `category` | `text` |  |
| `source_name` | `text` |  |
| `synced_at` | `timestamptz` |  |

## Table `qcu_news_sync_state`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `bool` | Primary |
| `last_success_at` | `timestamptz` |  Nullable |
| `last_attempt_at` | `timestamptz` |  Nullable |
| `last_error` | `text` |  Nullable |
| `lock_until` | `timestamptz` |  Nullable |

## Table `academic_years`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `name` | `text` |  Unique |
| `start_date` | `date` |  |
| `end_date` | `date` |  |
| `status` | `text` |  |
| `created_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `system_settings`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `bool` | Primary |
| `active_semester_id` | `uuid` |  Nullable |
| `updated_at` | `timestamptz` |  |
| `updated_by` | `uuid` |  Nullable |

## RLS Policies

### `ai_quizzes`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_quizzes_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `academic_years`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `academic_years_read_approved` | SELECT | authenticated | PERMISSIVE | `( SELECT is_approved() AS is_approved)` | — |

### `cancelled_class_occurrences`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `cco_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `admin_audit_log`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `admin_audit_log_select` | SELECT | authenticated | PERMISSIVE | `( SELECT is_admin() AS is_admin)` | — |

### `system_settings`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `system_settings_read_approved` | SELECT | authenticated | PERMISSIVE | `( SELECT is_approved() AS is_approved)` | — |

### `subjects`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `subjects_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `notes`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `notes_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `calendar_events`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `calendar_events_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `gwa_calculator`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `gwa_calculator_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `student_services`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `student_services_admin_write` | ALL | authenticated | PERMISSIVE | `( SELECT is_admin() AS is_admin)` | `( SELECT is_admin() AS is_admin)` |
| `student_services_read` | SELECT | authenticated | PERMISSIVE | `(( SELECT is_approved() AS is_approved) AND ((is_available = true) OR ( SELECT is_admin() AS is_admin)))` | — |

### `ai_quiz_questions`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_quiz_questions_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM ai_quizzes q   WHERE ((q.id = ai_quiz_questions.quiz_id) AND (q.user_id = ( SELECT auth.uid() AS uid))))))` |

### `ai_quiz_attempts`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_quiz_attempts_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM ai_quizzes q   WHERE ((q.id = ai_quiz_attempts.quiz_id) AND (q.user_id = ( SELECT auth.uid() AS uid))))))` |

### `user_preferences`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `user_preferences_delete_own` | DELETE | public | PERMISSIVE | `(user_id = auth.uid())` | — |
| `user_preferences_insert_own` | INSERT | public | PERMISSIVE | — | `(user_id = auth.uid())` |
| `user_preferences_select_own` | SELECT | public | PERMISSIVE | `(user_id = auth.uid())` | — |
| `user_preferences_update_own` | UPDATE | public | PERMISSIVE | `(user_id = auth.uid())` | `(user_id = auth.uid())` |

### `profiles`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `profiles_insert_own_pending` | INSERT | authenticated | PERMISSIVE | — | `((id = ( SELECT auth.uid() AS uid)) AND (role = 'student'::text) AND (account_status = 'pending'::text))` |
| `profiles_select_own_or_admin` | SELECT | authenticated | PERMISSIVE | `((id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_admin() AS is_admin))` | — |
| `profiles_update_own` | UPDATE | authenticated | PERMISSIVE | `((id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `university_events`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `university_events_select` | SELECT | authenticated | PERMISSIVE | `((is_published AND ( SELECT is_approved() AS is_approved)) OR ( SELECT is_admin() AS is_admin))` | — |

### `tasks`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `tasks_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `task_checklist_items`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `task_checklist_items_own` | ALL | authenticated | PERMISSIVE | `((EXISTS ( SELECT 1    FROM tasks t   WHERE ((t.id = task_checklist_items.task_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))) AND ( SELECT is_approved() AS is_approved))` | `((EXISTS ( SELECT 1    FROM tasks t   WHERE ((t.id = task_checklist_items.task_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))) AND ( SELECT is_approved() AS is_approved))` |

### `ai_flashcards`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_flashcards_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM ai_flashcard_decks d   WHERE ((d.id = ai_flashcards.deck_id) AND (d.user_id = ( SELECT auth.uid() AS uid))))))` |

### `ai_flashcard_decks`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_flashcard_decks_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `attendance`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `attendance_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `cancelled_occurrences`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `own rows` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `grades`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `grades_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `ai_chat_conversations`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_chat_conversations_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` |

### `ai_chat_messages`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `ai_chat_messages_own` | ALL | authenticated | PERMISSIVE | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved))` | `((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM ai_chat_conversations c   WHERE ((c.id = ai_chat_messages.conversation_id) AND (c.user_id = ( SELECT auth.uid() AS uid))))))` |

### `grade_components`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `grade_components_own` | ALL | authenticated | PERMISSIVE | `(( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM grades g   WHERE ((g.id = grade_components.grade_id) AND (g.user_id = ( SELECT auth.uid() AS uid))))))` | `(( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM grades g   WHERE ((g.id = grade_components.grade_id) AND (g.user_id = ( SELECT auth.uid() AS uid))))))` |

### `grade_assessments`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `grade_assessments_own` | ALL | authenticated | PERMISSIVE | `(( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM (grade_components gc      JOIN grades g ON ((g.id = gc.grade_id)))   WHERE ((gc.id = grade_assessments.component_id) AND (g.user_id = ( SELECT auth.uid() AS uid))))))` | `(( SELECT is_approved() AS is_approved) AND (EXISTS ( SELECT 1    FROM (grade_components gc      JOIN grades g ON ((g.id = gc.grade_id)))   WHERE ((gc.id = grade_assessments.component_id) AND (g.user_id = ( SELECT auth.uid() AS uid))))))` |

### `qcu_news_articles`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `qcu_news_articles_read_approved` | SELECT | authenticated | PERMISSIVE | `( SELECT is_approved() AS is_approved)` | — |

### `support_tickets`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `support_tickets_select` | SELECT | authenticated | PERMISSIVE | `((student_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_admin() AS is_admin))` | — |

### `admin_message_recipients`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `admin_message_recipients_select` | SELECT | authenticated | PERMISSIVE | `((student_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_admin() AS is_admin))` | — |

### `admin_messages`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `admin_messages_select` | SELECT | authenticated | PERMISSIVE | `(( SELECT is_admin() AS is_admin) OR ((deleted_at IS NULL) AND (EXISTS ( SELECT 1    FROM admin_message_recipients r   WHERE ((r.message_id = admin_messages.id) AND (r.student_id = ( SELECT auth.uid() AS uid)))))))` | — |

### `support_ticket_notes`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `support_ticket_notes_select` | SELECT | authenticated | PERMISSIVE | `( SELECT is_admin() AS is_admin)` | — |

### `semesters`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `semesters_read_scoped` | SELECT | authenticated | PERMISSIVE | `(((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT is_approved() AS is_approved)) OR (is_university_wide AND ( SELECT is_approved() AS is_approved)) OR ( SELECT is_admin() AS is_admin))` | — |