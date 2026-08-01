import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from 'lib/auth/withAuth';
import { USER_ROLES } from 'lib/auth/roles';
import { HTTP_STATUS } from 'lib/api/http';
import { createDatabaseService } from 'services/database/databaseFactory';

/**
 * Admin-only: assign or unassign a Starlink terminal to a portal customer.
 */
async function assignTerminal(
  req: NextRequest,
  _user: { id: string; role: string },
  params: Promise<{ id: string }>
): Promise<Response> {
  const { id } = await params;
  const body = (await req.json()) as { userId?: string | null };
  const db = await createDatabaseService();

  const terminal = await db.terminal.findById(id);
  if (!terminal) {
    return NextResponse.json({ error: 'Terminal not found' }, { status: HTTP_STATUS.NOT_FOUND });
  }

  if (body.userId) {
    const customer = await db.user.findById(body.userId);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: HTTP_STATUS.NOT_FOUND });
    }
  }

  const updated = await db.terminal.assignToUser(id, body.userId ?? null);
  const withCustomer = await db.terminal.findById(updated.id);
  return NextResponse.json(withCustomer);
}

export const POST = withAuth(assignTerminal, { allowedRoles: [USER_ROLES.ADMIN] });
