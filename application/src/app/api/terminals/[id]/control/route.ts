import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from 'lib/auth/withAuth';
import { HTTP_STATUS } from 'lib/api/http';
import { createDatabaseService } from 'services/database/databaseFactory';
import { createStarlinkService } from 'services/starlink/starlinkFactory';
import { USER_ROLES } from 'lib/auth/roles';
import { TerminalControlAction } from 'types';

const ALLOWED_ACTIONS: TerminalControlAction[] = ['reboot', 'stow', 'unstow'];

/**
 * Issue a control command (reboot / stow / unstow) against a Starlink terminal
 * on the Pacific Networks reseller account.
 */
async function controlTerminal(
  req: NextRequest,
  user: { id: string; role: string },
  params: Promise<{ id: string }>
): Promise<Response> {
  const { id } = await params;
  const body = (await req.json()) as { action?: string };
  const action = body.action as TerminalControlAction | undefined;

  if (!action || !ALLOWED_ACTIONS.includes(action)) {
    return NextResponse.json(
      { error: 'Invalid action. Use reboot, stow, or unstow.' },
      { status: HTTP_STATUS.BAD_REQUEST }
    );
  }

  const db = await createDatabaseService();
  const terminal = await db.terminal.findById(id);

  if (!terminal) {
    return NextResponse.json({ error: 'Terminal not found' }, { status: HTTP_STATUS.NOT_FOUND });
  }

  if (user.role !== USER_ROLES.ADMIN && terminal.userId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: HTTP_STATUS.FORBIDDEN });
  }

  const starlink = await createStarlinkService();
  const result = await starlink.controlTerminal(terminal.starlinkDeviceId, action);

  if (!result.success) {
    return NextResponse.json(
      { error: result.message, result },
      { status: HTTP_STATUS.UNPROCESSABLE_ENTITY }
    );
  }

  const nextStatus =
    action === 'stow' ? 'STOWED' : action === 'unstow' || action === 'reboot' ? 'ONLINE' : terminal.status;

  const updated = await db.terminal.update(id, {
    status: nextStatus,
    lastControlAt: new Date(),
    lastControlAction: action,
  });

  return NextResponse.json({ result, terminal: updated });
}

export const POST = withAuth(controlTerminal);
