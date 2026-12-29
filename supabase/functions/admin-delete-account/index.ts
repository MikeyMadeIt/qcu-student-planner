// supabase/functions/admin-delete-account/index.ts

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import { cors, corsPreflight, hasDisallowedOrigin } from '../_shared/cors.ts';

// Browser origins are checked against the comma-separated ALLOWED_ORIGIN
// allowlist. Requests without Origin remain usable by server-to-server callers;
// those callers still must pass the authentication and authorization checks.
function jsonResponse(req, status, body) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...cors(req), 'Content-Type': 'application/json' },
    });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
    try {
        return await handle(req);
    } catch (err) {
        console.error('admin-delete-account: unhandled error', err);
        return jsonResponse(req, 500, { error: 'Unexpected server error. Please try again.' });
    }
});

async function handle(req) {
    if (req.method === 'OPTIONS') {
        return corsPreflight(req);
    }

    if (hasDisallowedOrigin(req)) {
        return jsonResponse(req, 403, { error: 'This origin is not allowed.' });
    }

    if (req.method !== 'POST') {
        return jsonResponse(req, 405, { error: 'Method not allowed.' });
    }

    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SERVICE_ROLE_KEY = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

    if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !ANON_KEY) {
        console.error('admin-delete-account: missing required Edge Function secrets', {
            hasUrl: Boolean(SUPABASE_URL),
            hasServiceRoleKey: Boolean(SERVICE_ROLE_KEY),
            hasAnonKey: Boolean(ANON_KEY),
        });
        return jsonResponse(req, 500, { error: 'The account deletion service is not configured.' });
    }

    const authHeader = req.headers.get('Authorization') || '';
    if (!authHeader.toLowerCase().startsWith('bearer ')) {
        return jsonResponse(req, 401, { error: 'Missing or invalid Authorization header.' });
    }
    const callerJwt = authHeader.slice(7).trim();

    let body;
    try {
        body = await req.json();
    } catch {
        return jsonResponse(req, 400, { error: 'Request body must be valid JSON.' });
    }

    const targetUserId = typeof body?.target_user_id === 'string' ? body.target_user_id.trim() : '';
    const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 500) || null : null;

    if (!UUID_RE.test(targetUserId)) {
        return jsonResponse(req, 400, { error: 'target_user_id must be a valid UUID.' });
    }

    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
    });

    const callerClient = createClient(SUPABASE_URL, ANON_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
        global: { headers: { Authorization: `Bearer ${callerJwt}` } },
    });

    const { data: callerUser, error: callerErr } = await adminClient.auth.getUser(callerJwt);
    if (callerErr || !callerUser?.user) {
        console.error('admin-delete-account: auth.getUser() failed', {
            message: callerErr?.message,
            status: callerErr?.status,
            name: callerErr?.name,
        });
        return jsonResponse(req, 401, { error: 'Your session is invalid or has expired. Please sign in again.' });
    }
    const callerId = callerUser.user.id;

    if (callerId === targetUserId) {
        return jsonResponse(req, 403, { error: 'You cannot delete your own account through this action.' });
    }

    const { data: callerProfile, error: callerProfileErr } = await adminClient
        .from('profiles')
        .select('role, account_status')
        .eq('id', callerId)
        .maybeSingle();

    if (callerProfileErr || !callerProfile) {
        console.error('admin-delete-account: caller profile lookup failed', {
            callerId,
            message: callerProfileErr?.message,
            code: callerProfileErr?.code,
            details: callerProfileErr?.details,
        });
        return jsonResponse(req, 403, { error: 'Could not verify your admin status.' });
    }
    if (callerProfile.role !== 'admin' || callerProfile.account_status !== 'approved') {
        console.error('admin-delete-account: caller is not an approved admin', {
            callerId,
            role: callerProfile.role,
            account_status: callerProfile.account_status,
        });
        return jsonResponse(req, 403, { error: 'This action is restricted to approved administrators.' });
    }

    const { data: targetProfile, error: targetProfileErr } = await adminClient
        .from('profiles')
        .select('account_status, email, full_name')
        .eq('id', targetUserId)
        .maybeSingle();

    if (targetProfileErr) {
        console.error('admin-delete-account: target profile lookup failed', {
            targetUserId,
            message: targetProfileErr.message,
            code: targetProfileErr.code,
        });
        return jsonResponse(req, 500, { error: 'Could not verify the target account before deletion.' });
    }

    if (!targetProfile) {
        // A previous attempt may have removed the database records but
        // failed on the Auth login. Retrying must still be able to finish
        // that orphaned Auth user instead of returning 404 forever.
        const { data: orphan, error: orphanErr } = await adminClient.auth.admin.getUserById(targetUserId);
        if (orphanErr || !orphan?.user) {
            return jsonResponse(req, 404, { error: 'The target account was not found.' });
        }
        const { error: orphanDeleteError } = await adminClient.auth.admin.deleteUser(targetUserId);
        if (orphanDeleteError && !/not.*found/i.test(orphanDeleteError.message || '')) {
            console.error('admin-delete-account: orphan Auth delete failed', orphanDeleteError.message);
            return jsonResponse(req, 500, { error: 'Deleting the orphaned Auth login failed. Retrying this action is safe.' });
        }
        await adminClient.from('admin_audit_log').insert({
            actor_id: callerId,
            action: 'account_permanently_deleted_auth_completed',
            target_user_id: null,
            previous_status: 'rejected',
            new_status: 'deleted',
            reason: 'Orphaned Auth login removed on retry',
            target_email: orphan.user.email ?? null,
            target_full_name: null,
        });
        return jsonResponse(req, 200, { ok: true });
    }

    if (targetProfile.account_status !== 'rejected') {
        return jsonResponse(req, 409, {
            error: `Only rejected accounts can be permanently deleted. This account's current status is "${targetProfile.account_status}".`,
        });
    }

    {
        const { error: rpcError } = await callerClient.rpc('admin_delete_rejected_account', {
            target_user_id: targetUserId,
            reason,
        });

        if (rpcError) {
            if (rpcError.code === 'P0002') {
                // Records already gone; fall through to the Auth delete.
            } else if (rpcError.code === '42501') {
                console.error('admin-delete-account: rpc forbidden', rpcError.message);
                return jsonResponse(req, 403, { error: 'This action is restricted to approved administrators.' });
            } else if (rpcError.code === '42883' || /function .* does not exist/i.test(rpcError.message || '')) {
                return jsonResponse(req, 500, {
                    error: 'Server is missing required setup: the admin_delete_rejected_account() database function ' +
                        'was not found. Apply supabase/migrations/0006_account_permanent_deletion.sql before using this feature.',
                });
            } else {
                console.error('admin-delete-account: database cleanup failed', rpcError.message);
                return jsonResponse(req, 500, { error: 'Database cleanup failed. No account was deleted.' });
            }
        }
    }

    const { error: authDeleteError } = await adminClient.auth.admin.deleteUser(targetUserId);

    if (authDeleteError) {
        const alreadyGone = /not.*found/i.test(authDeleteError.message || '');
        if (!alreadyGone) {
            await adminClient.from('admin_audit_log').insert({
                actor_id: callerId,
                action: 'account_deletion_auth_step_failed',
                target_user_id: null,
                previous_status: 'rejected',
                new_status: 'deleted_data_only',
                reason: authDeleteError.message,
                target_email: targetProfile?.email ?? null,
                target_full_name: targetProfile?.full_name ?? null,
            });

            return jsonResponse(req, 500, {
                error: 'The account\'s database records were removed, but deleting the Auth login failed. ' +
                    'Retrying this action is safe and will finish removing the orphaned login.',
            });
        }
    }

    await adminClient.from('admin_audit_log').insert({
        actor_id: callerId,
        action: 'account_permanently_deleted_auth_completed',
        target_user_id: null,
        previous_status: 'rejected',
        new_status: 'deleted',
        reason: null,
        target_email: targetProfile?.email ?? null,
        target_full_name: targetProfile?.full_name ?? null,
    });

    return jsonResponse(req, 200, { ok: true });
}
