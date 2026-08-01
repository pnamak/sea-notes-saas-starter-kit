import { DatabaseClient } from './database';
import { prisma } from '../../lib/prisma';
import {
  Subscription,
  Note,
  User,
  UserWithSubscriptions,
  SubscriptionStatus,
  Terminal,
  TerminalStatus,
  TerminalWithCustomer,
} from 'types';
import { PrismaClient } from '@prisma/client';
import { ServiceConfigStatus } from '../status/serviceConfigStatus';

/**
 * Service for interacting with the SQL database using Prisma.
 */
export class SqlDatabaseService extends DatabaseClient {
  // Service name for consistent display across all status responses
  private static readonly serviceName = 'Database (PostgreSQL)';
  private description: string =
    'The following features are impacted: overall app functionality, user, subscription and Starlink terminal management';

  // Required config items with their corresponding env var names and descriptions
  private static requiredConfig = {
    databaseUrl: { envVar: 'DATABASE_URL', description: 'PostgreSQL connection string' },
  };
  private lastConnectionError: string = '';

  constructor() {
    super();
  }

  user = {
    findById: async (id: string) => {
      return prisma.user.findUnique({ where: { id } });
    },
    findByEmail: async (email: string) => {
      return prisma.user.findUnique({ where: { email } });
    },
    findByEmailAndPassword: async (email: string, passwordHash: string) => {
      return prisma.user.findFirst({ where: { email, passwordHash } });
    },
    findByVerificationToken: async (token: string) => {
      return prisma.user.findFirst({ where: { verificationToken: token } });
    },
    findAll: async (options?: {
      page?: number;
      pageSize?: number;
      searchName?: string;
      filterPlan?: string;
      filterStatus?: string;
    }): Promise<{ users: UserWithSubscriptions[]; total: number }> => {
      const page = options?.page || 1;
      const pageSize = options?.pageSize || 10;
      const skip = (page - 1) * pageSize;
      const where: Record<string, unknown> = {};
      if (options?.searchName) {
        where.name = { contains: options.searchName, mode: 'insensitive' };
      }
      if (options?.filterPlan || options?.filterStatus) {
        where.subscription = { plan: {}, status: {} };
        if (options.filterPlan) {
          (where.subscription as { plan: Record<string, unknown> }).plan = {
            equals: options.filterPlan,
          };
        }
        if (options.filterStatus) {
          (where.subscription as { status: Record<string, unknown> }).status = {
            equals: options.filterStatus,
          };
        }
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          include: { subscription: true },
          orderBy: { name: 'asc' },
          skip,
          take: pageSize,
        }),
        prisma.user.count({ where }),
      ]);
      return { users, total };
    },
    create: async (user: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
      const newUser = await prisma.user.create({ data: user });
      return newUser;
    },
    update: async (id: string, user: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User> => {
      return prisma.user.update({ where: { id }, data: user });
    },
    updateByEmail: async (
      email: string,
      user: Partial<Omit<User, 'id' | 'createdAt'>>
    ): Promise<User> => {
      return prisma.user.update({ where: { email }, data: user });
    },
    delete: async (id: string): Promise<void> => {
      await prisma.user.delete({ where: { id } });
    },
    count: async (): Promise<number> => {
      return prisma.user.count();
    },
  };
  subscription = {
    findByUserAndStatus: async (
      userId: string,
      status: SubscriptionStatus
    ): Promise<Subscription | null> => {
      return prisma.subscription.findFirst({
        where: { userId, status },
      });
    },
    findById: async (id: string): Promise<Subscription | null> => {
      return prisma.subscription.findUnique({ where: { id } });
    },
    findByUserId: async (userId: string): Promise<Subscription[]> => {
      return prisma.subscription.findMany({ where: { userId } });
    },
    create: async (subscription: Omit<Subscription, 'id' | 'createdAt'>): Promise<Subscription> => {
      return prisma.subscription.create({ data: subscription });
    },
    update: async (
      userId: string,
      subscription: Partial<Omit<Subscription, 'id' | 'createdAt'>>
    ): Promise<Subscription> => {
      return prisma.subscription.update({ where: { userId }, data: subscription });
    },
    updateByCustomerId: async (
      customerId: string,
      subscription: Partial<Omit<Subscription, 'id' | 'createdAt'>>
    ): Promise<Subscription> => {
      const existing = await prisma.subscription.findFirst({ where: { customerId } });
      if (!existing) throw new Error('Subscription not found for customerId');
      return prisma.subscription.update({ where: { id: existing.id }, data: subscription });
    },
    delete: async (id: string): Promise<void> => {
      await prisma.subscription.delete({ where: { id } });
    },
  };
  note = {
    findById: async (id: string): Promise<Note | null> => {
      return prisma.note.findUnique({ where: { id } });
    },
    findByUserId: async (userId: string): Promise<Note[]> => {
      return prisma.note.findMany({ where: { userId } });
    },
    create: async (note: Omit<Note, 'id' | 'createdAt'>): Promise<Note> => {
      return prisma.note.create({ data: note });
    },
    update: async (id: string, note: Partial<Omit<Note, 'id' | 'createdAt'>>): Promise<Note> => {
      return prisma.note.update({ where: { id }, data: note });
    },
    delete: async (id: string): Promise<void> => {
      await prisma.note.delete({ where: { id } });
    },
    findMany: async (args: {
      userId: string;
      search?: string;
      skip: number;
      take: number;
      orderBy: {
        createdAt?: 'desc' | 'asc';
        title?: 'asc';
      };
    }) => {
      const { userId, search, skip, take, orderBy } = args;
      return prisma.note.findMany({
        where: {
          userId,
          ...(search
            ? {
                OR: [
                  { title: { contains: search, mode: 'insensitive' } },
                  { content: { contains: search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        skip,
        take,
        orderBy,
      });
    },
    count: async (userId: string, search?: string) => {
      return prisma.note.count({
        where: {
          userId,
          ...(search
            ? {
                OR: [
                  { title: { contains: search, mode: 'insensitive' } },
                  { content: { contains: search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
      });
    },
  };
  terminal = {
    findById: async (id: string): Promise<TerminalWithCustomer | null> => {
      return prisma.terminal.findUnique({
        where: { id },
        include: {
          user: { select: { id: true, name: true, email: true, companyName: true } },
        },
      });
    },
    findByStarlinkDeviceId: async (starlinkDeviceId: string) => {
      return prisma.terminal.findUnique({ where: { starlinkDeviceId } });
    },
    findByUserId: async (userId: string) => {
      return prisma.terminal.findMany({
        where: { userId },
        orderBy: { nickname: 'asc' },
      });
    },
    findMany: async (args?: {
      search?: string;
      userId?: string | null;
      unassignedOnly?: boolean;
      skip?: number;
      take?: number;
    }): Promise<{ terminals: TerminalWithCustomer[]; total: number }> => {
      const where: Record<string, unknown> = {};
      if (args?.userId) {
        where.userId = args.userId;
      }
      if (args?.unassignedOnly) {
        where.userId = null;
      }
      if (args?.search) {
        where.OR = [
          { nickname: { contains: args.search, mode: 'insensitive' } },
          { starlinkDeviceId: { contains: args.search, mode: 'insensitive' } },
          { kitSerialNumber: { contains: args.search, mode: 'insensitive' } },
          { dishSerialNumber: { contains: args.search, mode: 'insensitive' } },
          { serviceLineNumber: { contains: args.search, mode: 'insensitive' } },
        ];
      }

      const [terminals, total] = await Promise.all([
        prisma.terminal.findMany({
          where,
          include: {
            user: { select: { id: true, name: true, email: true, companyName: true } },
          },
          orderBy: [{ nickname: 'asc' }, { createdAt: 'desc' }],
          skip: args?.skip,
          take: args?.take,
        }),
        prisma.terminal.count({ where }),
      ]);

      return { terminals, total };
    },
    upsertFromStarlink: async (data: {
      starlinkDeviceId: string;
      kitSerialNumber?: string | null;
      dishSerialNumber?: string | null;
      nickname?: string | null;
      serviceLineNumber?: string | null;
      accountNumber?: string | null;
      status?: TerminalStatus;
      latitude?: number | null;
      longitude?: number | null;
      metadata?: unknown;
    }): Promise<Terminal> => {
      return prisma.terminal.upsert({
        where: { starlinkDeviceId: data.starlinkDeviceId },
        create: {
          starlinkDeviceId: data.starlinkDeviceId,
          kitSerialNumber: data.kitSerialNumber ?? null,
          dishSerialNumber: data.dishSerialNumber ?? null,
          nickname: data.nickname ?? null,
          serviceLineNumber: data.serviceLineNumber ?? null,
          accountNumber: data.accountNumber ?? null,
          status: data.status ?? 'UNKNOWN',
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          metadata: data.metadata as object | undefined,
          lastSyncedAt: new Date(),
        },
        update: {
          kitSerialNumber: data.kitSerialNumber ?? null,
          dishSerialNumber: data.dishSerialNumber ?? null,
          nickname: data.nickname ?? null,
          serviceLineNumber: data.serviceLineNumber ?? null,
          accountNumber: data.accountNumber ?? null,
          status: data.status ?? 'UNKNOWN',
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          metadata: data.metadata as object | undefined,
          lastSyncedAt: new Date(),
        },
      });
    },
    assignToUser: async (id: string, userId: string | null): Promise<Terminal> => {
      return prisma.terminal.update({
        where: { id },
        data: { userId },
      });
    },
    update: async (
      id: string,
      data: Partial<Omit<Terminal, 'id' | 'createdAt' | 'updatedAt' | 'starlinkDeviceId'>>
    ): Promise<Terminal> => {
      return prisma.terminal.update({
        where: { id },
        data: data as Parameters<typeof prisma.terminal.update>[0]['data'],
      });
    },
  };
  verificationToken = {
    create: async (data: { identifier: string; token: string; expires: Date }) => {
      await prisma.verificationToken.create({ data });
    },
    find: async (identifier: string, token: string) => {
      return prisma.verificationToken.findUnique({
        where: { identifier_token: { identifier, token } },
      });
    },
    findByToken: async (token: string) => {
      return prisma.verificationToken.findFirst({ where: { token } });
    },
    delete: async (identifier: string, token: string) => {
      await prisma.verificationToken.delete({
        where: { identifier_token: { identifier, token } },
      });
    },
    deleteExpired: async (now: Date) => {
      await prisma.verificationToken.deleteMany({
        where: { expires: { lt: now } },
      });
    },
  };
  /**
   * Checks if the database service is properly configured and accessible.
   * Tests the connection by performing a simple query.
   * Creates a fresh Prisma client to test the current DATABASE_URL.
   *
   * @returns {Promise<boolean>} True if the connection is successful, false otherwise.
   */
  async checkConnection(): Promise<boolean> {
    let testClient: PrismaClient | null = null;

    try {
      // Create a fresh Prisma client to test the current DATABASE_URL
      // This ensures we're testing with the latest environment variable value
      testClient = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL,
          },
        },
      });

      // Test connection by performing a simple query
      await testClient.$queryRaw`SELECT 1`;
      return true;
    } catch (connectionError) {
      const errorMsg =
        connectionError instanceof Error ? connectionError.message : String(connectionError);

      console.error('Database connection test failed:', {
        error: errorMsg,
        databaseUrl: process.env.DATABASE_URL ? 'SET' : 'NOT SET',
      });

      this.lastConnectionError = `Connection error: ${errorMsg}`;
      return false;
    } finally {
      // Always disconnect the test client to avoid connection leaks
      if (testClient) {
        await testClient.$disconnect();
      }
    }
  }

  /**
   * Checks if the database service configuration is valid and tests connection when configuration is complete.
   */
  async checkConfiguration(): Promise<ServiceConfigStatus> {
    // Check for missing configuration
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      return {
        name: SqlDatabaseService.serviceName,
        configured: false,
        connected: undefined, // Don't test connection when configuration is missing
        configToReview: ['DATABASE_URL'],
        error: 'Configuration missing',
        description: this.description,
      };
    }

    // If configured, test the connection
    const isConnected = await this.checkConnection();
    if (!isConnected) {
      return {
        name: SqlDatabaseService.serviceName,
        configured: true,
        connected: false,
        configToReview: ['DATABASE_URL'],
        error: this.lastConnectionError || 'Connection failed',
        description: this.description,
      };
    }
    return {
      name: SqlDatabaseService.serviceName,
      configured: true,
      connected: true,
    };
  }
}
