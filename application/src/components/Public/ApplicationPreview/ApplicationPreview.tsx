import React from 'react';
import { Box, Container, Paper, Stack, Typography, Chip } from '@mui/material';
import { DIMENSIONS } from 'constants/landing';
import { BRAND } from 'constants/brand';

const PREVIEW_TERMINALS = [
  { name: 'Apia HQ Roof', status: 'ONLINE', line: 'SL-PNL-1001' },
  { name: 'Savaii Coastal Site', status: 'ONLINE', line: 'SL-PNL-1002' },
  { name: 'Maritime Vessel Tautai', status: 'STOWED', line: 'SL-PNL-1003' },
];

/**
 * Application preview mock for the Starlink enterprise portal.
 */
const ApplicationPreview = () => {
  return (
    <Box component="section" py={DIMENSIONS.spacing.section} bgcolor="background.paper">
      <Container maxWidth="lg">
        <Stack spacing={3} alignItems="center">
          <Typography variant="h4" component="h2" fontWeight={700} textAlign="center">
            Built for enterprise Starlink operations
          </Typography>
          <Typography color="text.secondary" textAlign="center" maxWidth={640}>
            Customers see only their assigned terminals. Pacific Networks admins sync inventory from
            the authorized reseller Starlink account and control access.
          </Typography>
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 860,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
            }}
            aria-label={`${BRAND.productName} interface mockup`}
          >
            <Box sx={{ bgcolor: '#0f172a', color: '#e2e8f0', px: 2, py: 1.25 }}>
              <Typography variant="body2">{BRAND.fullName}</Typography>
            </Box>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '220px 1fr' },
                minHeight: 320,
              }}
            >
              <Box sx={{ borderRight: '1px solid', borderColor: 'divider', p: 2, bgcolor: 'grey.50' }}>
                <Typography fontWeight={700} mb={2}>
                  {BRAND.shortName}
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2">My Terminals</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Account
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Billing
                  </Typography>
                </Stack>
              </Box>
              <Box sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  My Terminals
                </Typography>
                <Stack spacing={1.5}>
                  {PREVIEW_TERMINALS.map((terminal) => (
                    <Box
                      key={terminal.name}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        px: 1.5,
                        py: 1.25,
                      }}
                    >
                      <Box>
                        <Typography fontWeight={600}>{terminal.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {terminal.line}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={terminal.status}
                        color={terminal.status === 'ONLINE' ? 'success' : 'warning'}
                      />
                    </Box>
                  ))}
                </Stack>
              </Box>
            </Box>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
};

export default ApplicationPreview;
