'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import { TerminalsApiClient } from 'lib/api/terminals';
import { TerminalWithCustomer } from 'types';
import { BRAND } from 'constants/brand';

interface CustomerOption {
  id: string;
  name: string;
  email: string;
  companyName?: string | null;
}

/**
 * Admin inventory: sync from Starlink reseller account and assign terminals to customers.
 */
const AdminTerminalsPage = () => {
  const [terminals, setTerminals] = useState<TerminalWithCustomer[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [terminalData, usersResponse] = await Promise.all([
        TerminalsApiClient.list({ pageSize: 100 }),
        fetch('/api/users?pageSize=100'),
      ]);
      setTerminals(terminalData.terminals);

      if (usersResponse.ok) {
        const usersPayload = await usersResponse.json();
        const users = (usersPayload.users || usersPayload) as CustomerOption[];
        setCustomers(Array.isArray(users) ? users : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSync = async () => {
    setSyncing(true);
    setMessage(null);
    setError(null);
    try {
      const result = await TerminalsApiClient.sync();
      setMessage(
        `Synced ${result.synced} terminals from Starlink (${result.mode} mode): ${result.created} new, ${result.updated} updated.`
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleAssign = async (terminalId: string, userId: string) => {
    setError(null);
    try {
      await TerminalsApiClient.assign(terminalId, userId || null);
      setMessage('Terminal assignment updated');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assignment failed');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Terminal Inventory
          </Typography>
          <Typography color="text.secondary">
            Starlink terminals on the {BRAND.companyName} authorized reseller account.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<SyncIcon />}
          onClick={() => void handleSync()}
          disabled={syncing}
        >
          {syncing ? 'Syncing…' : 'Sync from Starlink'}
        </Button>
      </Stack>

      {message && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Terminal</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Service line</TableCell>
                <TableCell>Assigned customer</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {terminals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary" py={2}>
                      No terminals yet. Click &quot;Sync from Starlink&quot; to import inventory
                      (mock data is used until API credentials are configured).
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                terminals.map((terminal) => (
                  <TableRow key={terminal.id}>
                    <TableCell>
                      <Typography fontWeight={600}>
                        {terminal.nickname || terminal.kitSerialNumber || terminal.starlinkDeviceId}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {terminal.starlinkDeviceId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={terminal.status} />
                    </TableCell>
                    <TableCell>{terminal.serviceLineNumber || '-'}</TableCell>
                    <TableCell sx={{ minWidth: 240 }}>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        value={terminal.userId || ''}
                        onChange={(e) => void handleAssign(terminal.id, e.target.value)}
                      >
                        <MenuItem value="">Unassigned</MenuItem>
                        {customers.map((customer) => {
                          const label = customer.companyName
                            ? `${customer.companyName} - ${customer.email}`
                            : `${customer.name} - ${customer.email}`;
                          return (
                            <MenuItem key={customer.id} value={customer.id}>
                              {label}
                            </MenuItem>
                          );
                        })}
                      </TextField>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Container>
  );
};

export default AdminTerminalsPage;
