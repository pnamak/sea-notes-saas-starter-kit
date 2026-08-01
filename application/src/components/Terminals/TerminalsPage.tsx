'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import SatelliteAltIcon from '@mui/icons-material/SatelliteAlt';
import RefreshIcon from '@mui/icons-material/Refresh';
import Link from 'next/link';
import { TerminalsApiClient } from 'lib/api/terminals';
import { TerminalWithCustomer } from 'types';
import { BRAND } from 'constants/brand';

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
 * Customer view of Starlink terminals assigned under Pacific Networks.
 */
const TerminalsPage = () => {
  const [terminals, setTerminals] = useState<TerminalWithCustomer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (query?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await TerminalsApiClient.list({ search: query, pageSize: 50 });
      setTerminals(data.terminals);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load terminals');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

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
            My Terminals
          </Typography>
          <Typography color="text.secondary">
            Monitor and control Starlink terminals managed by {BRAND.companyName}.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => void load(search)}
          disabled={loading}
        >
          Refresh
        </Button>
      </Stack>

      <TextField
        fullWidth
        placeholder="Search by nickname, kit, dish, or service line"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') void load(search);
        }}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : terminals.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <SatelliteAltIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No terminals assigned yet
          </Typography>
          <Typography color="text.secondary">
            Contact {BRAND.companyName} to have Starlink terminals assigned to your account.
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          }}
        >
          {terminals.map((terminal) => (
            <Paper
              key={terminal.id}
              component={Link}
              href={`/dashboard/terminals/${terminal.id}`}
              sx={{
                p: 2.5,
                display: 'block',
                textDecoration: 'none',
                color: 'inherit',
                height: '100%',
                transition: 'border-color 0.2s ease, transform 0.2s ease',
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': {
                  borderColor: 'primary.main',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Typography variant="h6" fontWeight={600}>
                  {terminal.nickname || terminal.kitSerialNumber || terminal.starlinkDeviceId}
                </Typography>
                <Chip size="small" label={terminal.status} color={statusColor(terminal.status)} />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Device: {terminal.starlinkDeviceId}
              </Typography>
              {terminal.serviceLineNumber && (
                <Typography variant="body2" color="text.secondary">
                  Service line: {terminal.serviceLineNumber}
                </Typography>
              )}
              {terminal.latitude != null && terminal.longitude != null && (
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Location: {terminal.latitude.toFixed(4)}, {terminal.longitude.toFixed(4)}
                </Typography>
              )}
            </Paper>
          ))}
        </Box>
      )}
    </Container>
  );
};

export default TerminalsPage;
