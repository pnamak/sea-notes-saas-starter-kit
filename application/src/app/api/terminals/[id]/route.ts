import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from 'lib/auth/withAuth';
import { HTTP_STATUS } from 'lib/api/http';
import { createDatabaseService } from 'services/database/databaseFactory';
import { USER_ROLES } from 'lib/auth/roles';

/**
 * Get a single terminal if the user owns it or is an admin.
 */
async function getTerminal(
  _req: NextRequest,
  user: { id: string; role: string },
  params: Promise<{ id: string }>
): Promise<Response> {
  const { id } = await params;
  const db = await createDatabaseService();
  const terminal = await db.terminal.findById(id);

  if (!terminal) {
    return NextResponse.json({ error: 'Terminal not found' }, { status: HTTP_STATUS.NOT_FOUND });
  }

  if (user.role !== USER_ROLES.ADMIN && terminal.userId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: HTTP_STATUS.FORBIDDEN });
  }

  return NextResponse.json(terminal);
}

/**
 * Update nickname (customer or admin) for an assigned terminal.
 */
async function updateTerminal(
  req: NextRequest,
  user: { id: string; role: string },
  params: Promise<{ id: string }>
): Promise<Response> {
  const { id } = await params;
  const db = await createDatabaseService();
  const terminal = await db.terminal.findById(id);

  if (!terminal) {
    return NextResponse.json({ error: 'Terminal not found' }, { status: HTTP_STATUS.NOT_FOUND });
  }

  if (user.role !== USER_ROLES.ADMIN && terminal.userId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: HTTP_STATUS.FORBIDDEN });
  }

  const body = (await req.json()) as { nickname?: string };
  const updated = await db.terminal.update(id, {
    nickname: body.nickname?.trim() || null,
  });

  return NextResponse.json(updated);
}

export const GET = withAuth(getTerminal);
export const PATCH = withAuth(updateTerminal);
