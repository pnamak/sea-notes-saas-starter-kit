# Pacific Networks Starlink Enterprise Portal

Customer portal built on the SeaNotes SaaS starter kit for **Pacific Networks Limited**, an authorized Starlink reseller.

## What customers can do

- Log in securely
- View Starlink terminals assigned to their account
- Monitor status (online / offline / stowed)
- Reboot, stow, and unstow terminals
- Rename terminals with a friendly nickname

## What Pacific Networks admins can do

- Sync terminal inventory from the Pacific Networks Starlink account (Public API V2)
- Assign / unassign terminals to customer portal users
- Manage users and billing from the existing admin tools

## Starlink integration

- Auth: OIDC client credentials (`STARLINK_CLIENT_ID` / `STARLINK_CLIENT_SECRET`)
- API base: `https://starlink.com/api/public/v2`
- Token endpoint: `https://starlink.com/api/auth/connect/token`
- Local development defaults to mock inventory when credentials are missing (`STARLINK_USE_MOCK=true`)

Create a **Starlink API V2 service account** on the Pacific Networks Starlink account settings page, then add the credentials to `.env`.

## Key routes

| Route | Audience |
|-------|----------|
| `/dashboard/terminals` | Customers + admins |
| `/dashboard/terminals/[id]` | Terminal detail + controls |
| `/admin/terminals` | Reseller inventory + assignment |
| `/admin/dashboard` | User management |

## First-run checklist

1. Copy `application/env-example` → `application/.env`
2. Start Postgres and run `npx prisma migrate deploy`
3. `npm run dev`
4. Sign up (first user becomes ADMIN)
5. Open **Terminal Inventory** → **Sync from Starlink**
6. Assign demo/live terminals to customer users
