-- 0038: fix reset_my_planner_data() after 0031, and harden function grants.
--
-- 1. Migration 0031 revoked INSERT/UPDATE/DELETE on public.semesters from
--    authenticated (shared academic periods are admin-managed now), which
--    broke the invoker-rights reset RPC from 0027: its final
--    `delete from public.semesters where user_id = v_uid` now fails with
--    permission denied and the whole atomic reset rolls back. Redefine the
--    function as SECURITY DEFINER with the same auth.uid() anchoring and
--    the same deletion list, so a signed-in user can still only ever
--    delete rows keyed to their own id.
--
-- 2. Most RPCs were granted to authenticated without revoking the default
--    EXECUTE TO PUBLIC, so anon could call them through PostgREST (the
--    internal is_admin()/auth.uid() checks mitigated this, but
--    assert_owned_fk() was an ownership oracle for known UUIDs). Revoke
--    PUBLIC/anon execute on every user-facing and trigger/guard function,
--    keeping the authenticated grants. Guarded by to_regprocedure so this
--    migration also runs on databases where some functions do not exist.
--
-- 3. Migration 0017 made every future table/sequence/function created by
--    postgres automatically accessible to authenticated. Revoke those
--    default privileges; new objects must be granted explicitly (as
--    0030/0031 already do), so a future table without RLS is not silently
--    world-readable/writable to every signed-in account.

create or replace function public.reset_my_planner_data()
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
    v_uid uuid := auth.uid();
    v_grade_ids uuid[];
    v_component_ids uuid[];
begin
    if v_uid is null then
        raise exception 'Not signed in' using errcode = '28000';
    end if;

    -- AI study tools
    delete from public.ai_quiz_questions where user_id = v_uid;
    delete from public.ai_quiz_attempts where user_id = v_uid;
    delete from public.ai_quizzes where user_id = v_uid;
    delete from public.ai_flashcards where user_id = v_uid;
    delete from public.ai_flashcard_decks where user_id = v_uid;
    delete from public.ai_chat_messages where user_id = v_uid;
    delete from public.ai_chat_conversations where user_id = v_uid;

    -- Tasks
    delete from public.task_checklist_items
     where task_id in (select id from public.tasks where user_id = v_uid);
    delete from public.tasks where user_id = v_uid;

    -- Grades
    select array_agg(id) into v_grade_ids from public.grades where user_id = v_uid;
    if v_grade_ids is not null then
        select array_agg(gc.id) into v_component_ids
          from public.grade_components gc
         where gc.grade_id = any(v_grade_ids);
        if v_component_ids is not null then
            delete from public.grade_assessments where component_id = any(v_component_ids);
        end if;
        delete from public.grade_components where grade_id = any(v_grade_ids);
    end if;
    delete from public.grades where user_id = v_uid;

    -- Everything else keyed straight to the user
    delete from public.notes where user_id = v_uid;
    delete from public.calendar_events where user_id = v_uid;
    delete from public.attendance where user_id = v_uid;
    delete from public.gwa_calculator where user_id = v_uid;
    delete from public.cancelled_occurrences where user_id = v_uid;
    delete from public.cancelled_class_occurrences where user_id = v_uid;
    delete from public.subjects where user_id = v_uid;
    delete from public.user_preferences where user_id = v_uid;

    -- Legacy per-user semesters last (shared academic periods have
    -- user_id null and are never touched by this WHERE clause).
    delete from public.semesters where user_id = v_uid;
end;
$$;

revoke all on function public.reset_my_planner_data() from public, anon;
grant execute on function public.reset_my_planner_data() to authenticated;

do $$
declare
    sig text;
begin
    foreach sig in array array[
        'public.set_account_status(uuid, text, text)',
        'public.submit_profile_details(text, text, text, text)',
        'public.is_approved()',
        'public.is_admin()',
        'public.admin_send_message(text, text, text, text, uuid[])',
        'public.admin_archive_message(uuid)',
        'public.set_message_read_status(uuid, boolean)',
        'public.submit_support_report(text, text, text)',
        'public.admin_set_ticket_status(uuid, text, text)',
        'public.admin_add_ticket_note(uuid, text)',
        'public.admin_create_university_event(text, text, date, time, time, text, boolean)',
        'public.admin_update_university_event(uuid, text, text, date, time, time, text, boolean)',
        'public.admin_delete_university_event(uuid)',
        'public.assert_owned_fk(text, uuid, uuid, text)',
        'public.handle_new_user()',
        'public.handle_user_email_update()',
        'public.profiles_guard_privileged_columns()',
        'public.touch_updated_at()',
        'public.tasks_guard_fk()',
        'public.notes_guard_fk()',
        'public.attendance_guard_fk()',
        'public.calendar_events_guard_fk()',
        'public.subjects_guard_fk()',
        'public.grades_guard_fk()',
        'public.gwa_calculator_guard_fk()',
        'public.guard_active_semester_assignment()'
    ]
    loop
        if to_regprocedure(sig) is not null then
            execute format('revoke all on function %s from public, anon', sig);
        end if;
    end loop;
end;
$$;

alter default privileges for role postgres in schema public
    revoke select, insert, update, delete on tables from authenticated;
alter default privileges for role postgres in schema public
    revoke usage, select on sequences from authenticated;
alter default privileges for role postgres in schema public
    revoke execute on functions from authenticated;
