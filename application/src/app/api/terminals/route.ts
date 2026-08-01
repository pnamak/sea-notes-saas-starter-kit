import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from 'lib/auth/withAuth';
import { HTTP_STATUS } from 'lib/api/http';
import { createDatabaseService } from 'services/database/databaseFactory';
import { USER_ROLES } from 'lib/auth/roles';

/**
 * List Starlink terminals visible to the current user.
 * Customers see only assigned terminals; admins see the full reseller inventory.
 */
async function listTerminals(
  req: NextRequest,
  user: { id: string; role: string }
): Promise<Response> {
  const db = await createDatabaseService();
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || undefined;
  const page = Math.max(1, Number(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') || '20')));
  const skip = (page - 1) * pageSize;

  const isAdmin = user.role === USER_ROLES.ADMIN;
  const result = await db.terminal.findMany({
    search,
    userId: isAdmin ? undefined : user.id,
    skip,
    take: pageSize,
  });

  return NextResponse.json({
    terminals: result.terminals,
    total: result.total,
    page,
    pageSize,
  });
}

export const GET = withAuth(listTerminals);
