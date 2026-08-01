'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VerticalAlignBottomIcon from '@mui/icons-material/VerticalAlignBottom';
import VerticalAlignTopIcon from '@mui/icons-material/VerticalAlignTop';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { TerminalsApiClient } from 'lib/api/terminals';
import { TerminalControlAction, TerminalWithCustomer } from 'types';

const statusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
  switch (status) {
    case 'ONLINE':
      return 'success';
    case 'STOWED':
      return 'warning';
    case 'OFFLINE':
    case 'ERROR':
      return 'error';
    default:
      return 'default';
  }
};

/**
 * Detail + control panel for a single Starlink terminal.
 */
const TerminalDetailPage = () => {
  const params = useParams<{ id: string }>();
  const [terminal, setTerminal] = useState<TerminalWithCustomer | null>(null);
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<TerminalControlAction | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await TerminalsApiClient.get(params.id);
      setTerminal(data);
      setNickname(data.nickname || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load terminal');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleControl = async (action: TerminalControlAction) => {
    if (!terminal) return;
    const confirmed = window.confirm(
      `Are you sure you want to ${action} terminal "${terminal.nickname || terminal.starlinkDeviceId}"?`
    );
    if (!confirmed) return;

    setBusyAction(action);
    setMessage(null);
    setError(null);
    try {
      const response = await TerminalsApiClient.control(terminal.id, action);
      setTerminal((prev) => (prev ? { ...prev, ...response.terminal } : response.terminal));
      setMessage(response.result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} terminal`);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveNickname = async () => {
    if (!terminal) return;
    setError(null);
    try {
      const updated = await TerminalsApiClient.updateNickname(terminal.id, nickname);
      setTerminal((prev) => (prev ? { ...prev, ...updated } : updated));
      setMessage('Nickname updated');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update nickname');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={10}>
        <CircularProgress />
      </Box>
    );
  }

  if (!terminal) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Terminal not found'}</Alert>
        <Button component={Link} href="/dashboard/terminals" sx={{ mt: 2 }} startIcon={<ArrowBackIcon />}>
          Back to terminals
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button
        component={Link}
        href="/dashboard/terminals"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to terminals
      </Button>

      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight={700}>
          {terminal.nickname || terminal.kitSerialNumber || terminal.starlinkDeviceId}
        </Typography>
        <Chip label={terminal.status} color={statusColor(terminal.status)} />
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

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Terminal details
        </Typography>
        <Stack spacing={1.25}>
          <Typography variant="body2">Device ID: {terminal.starlinkDeviceId}</Typography>
          <Typography variant="body2">Kit serial: {terminal.kitSerialNumber || '—'}</Typography>
          <Typography variant="body2">Dish serial: {terminal.dishSerialNumber || '—'}</Typography>
          <Typography variant="body2">
            Service line: {terminal.serviceLineNumber || '—'}
          </Typography>
          <Typography variant="body2">Account: {terminal.accountNumber || '—'}</Typography>
          <Typography variant="body2">
            Location:{' '}
            {terminal.latitude != null && terminal.longitude != null
              ? `${terminal.latitude.toFixed(5)}, ${terminal.longitude.toFixed(5)}`
              : 'Unavailable'}
          </Typography>
          <Typography variant="body2">
            Last synced:{' '}
            {terminal.lastSyncedAt ? new Date(terminal.lastSyncedAt).toLocaleString() : 'Never'}
          </Typography>
          <Typography variant="body2">
            Last control:{' '}
            {terminal.lastControlAt
              ? `${terminal.lastControlAction} @ ${new Date(terminal.lastControlAt).toLocaleString()}`
              : 'None'}
          </Typography>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="flex-start">
          <TextField
            label="Nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            fullWidth
          />
          <Button variant="contained" onClick={() => void handleSaveNickname()} sx={{ minWidth: 120 }}>
            Save
          </Button>
        </Stack>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Terminal controls
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Commands are sent through Pacific Networks&apos; authorized Starlink reseller account.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<RestartAltIcon />}
            disabled={!!busyAction}
            onClick={() => void handleControl('reboot')}
          >
            {busyAction === 'reboot' ? 'Rebooting…' : 'Reboot'}
          </Button>
          <Button
            variant="outlined"
            color="warning"
            startIcon={<VerticalAlignBottomIcon />}
            disabled={!!busyAction}
            onClick={() => void handleControl('stow')}
          >
            {busyAction === 'stow' ? 'Stowing…' : 'Stow'}
          </Button>
          <Button
            variant="outlined"
            color="success"
            startIcon={<VerticalAlignTopIcon />}
            disabled={!!busyAction}
            onClick={() => void handleControl('unstow')}
          >
            {busyAction === 'unstow' ? 'Unstowing…' : 'Unstow'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default TerminalDetailPage;
