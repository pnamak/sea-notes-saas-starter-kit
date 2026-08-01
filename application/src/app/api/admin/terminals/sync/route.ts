import { NextResponse } from 'next/server';
import { withAuth } from 'lib/auth/withAuth';
import { USER_ROLES } from 'lib/auth/roles';
import { HTTP_STATUS } from 'lib/api/http';
import { syncTerminalsFromStarlink } from 'services/starlink/terminalSyncService';

/**
 * Admin-only: sync terminal inventory from the Pacific Networks Starlink account.
 */
async function syncTerminals(): Promise<Response> {
  try {
    const result = await syncTerminalsFromStarlink();
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Sync failed';
    return NextResponse.json({ error: message }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR });
  }
}

export const POST = withAuth(syncTerminals, { allowedRoles: [USER_ROLES.ADMIN] });
