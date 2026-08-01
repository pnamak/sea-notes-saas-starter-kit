-- AlterTable
ALTER TABLE "User" ADD COLUMN "companyName" TEXT;

-- CreateEnum
CREATE TYPE "TerminalStatus" AS ENUM ('ONLINE', 'OFFLINE', 'STOWED', 'UNKNOWN', 'ERROR');

-- CreateTable
CREATE TABLE "Terminal" (
    "id" TEXT NOT NULL,
    "starlinkDeviceId" TEXT NOT NULL,
    "kitSerialNumber" TEXT,
    "dishSerialNumber" TEXT,
    "nickname" TEXT,
    "serviceLineNumber" TEXT,
    "accountNumber" TEXT,
    "status" "TerminalStatus" NOT NULL DEFAULT 'UNKNOWN',
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "lastSyncedAt" TIMESTAMP(3),
    "lastControlAt" TIMESTAMP(3),
    "lastControlAction" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,

    CONSTRAINT "Terminal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Terminal_starlinkDeviceId_key" ON "Terminal"("starlinkDeviceId");

-- CreateIndex
CREATE INDEX "Terminal_userId_idx" ON "Terminal"("userId");

-- CreateIndex
CREATE INDEX "Terminal_serviceLineNumber_idx" ON "Terminal"("serviceLineNumber");

-- AddForeignKey
ALTER TABLE "Terminal" ADD CONSTRAINT "Terminal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
