import { USER_ROLES } from 'lib/auth/roles';

// User type
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  image: string | null;
  companyName?: string | null;

  role: UserRole;
  createdAt: Date;

  verificationToken?: string | null;
  emailVerified: boolean;
}

// Subscription type
export interface Subscription {
  id: string;
  userId: string;
  status: SubscriptionStatus | null;
  plan: SubscriptionPlan | null;
  customerId: string | null;
  createdAt: Date;
}

// Note type
export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: Date;
}

export type TerminalStatus = 'ONLINE' | 'OFFLINE' | 'STOWED' | 'UNKNOWN' | 'ERROR';

export type TerminalControlAction = 'reboot' | 'stow' | 'unstow';

/** Starlink terminal assigned to a Pacific Networks portal customer */
export interface Terminal {
  id: string;
  starlinkDeviceId: string;
  kitSerialNumber: string | null;
  dishSerialNumber: string | null;
  nickname: string | null;
  serviceLineNumber: string | null;
  accountNumber: string | null;
  status: TerminalStatus;
  latitude: number | null;
  longitude: number | null;
  lastSyncedAt: Date | null;
  lastControlAt: Date | null;
  lastControlAction: string | null;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
  userId: string | null;
}

export interface TerminalWithCustomer extends Terminal {
  user?: Pick<User, 'id' | 'name' | 'email' | 'companyName'> | null;
}

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export type SubscriptionStatus = 'ACTIVE' | 'CANCELED' | 'PENDING';

export type SubscriptionPlan = 'FREE' | 'PRO';

export interface UserWithSubscriptions extends User {
  subscription: Subscription | null;
}

export enum SubscriptionStatusEnum {
  ACTIVE = 'ACTIVE',
  CANCELED = 'CANCELED',
  PENDING = 'PENDING',
}

export enum SubscriptionPlanEnum {
  FREE = 'FREE',
  PRO = 'PRO',
}
