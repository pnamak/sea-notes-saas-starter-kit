import React from 'react';
import { Typography, Box, Container, Button, Stack } from '@mui/material';
import Link from 'next/link';
import SatelliteAltIcon from '@mui/icons-material/SatelliteAlt';
import LoginIcon from '@mui/icons-material/Login';
import { DIMENSIONS } from 'constants/landing';
import { BRAND } from 'constants/brand';

/**
 * HeroSection — Pacific Networks Starlink Enterprise Portal
 */
const HeroSection = () => {
  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: 'relative',
        minHeight: { xs: '88vh', md: '92vh' },
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 15% 20%, rgba(14, 116, 144, 0.35), transparent 42%), radial-gradient(circle at 85% 10%, rgba(15, 23, 42, 0.55), transparent 40%), linear-gradient(160deg, #07111f 0%, #0b1f33 45%, #123047 100%)',
        color: '#f8fafc',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(circle at center, black 30%, transparent 85%)',
          animation: 'gridDrift 24s linear infinite',
          '@keyframes gridDrift': {
            from: { transform: 'translateY(0)' },
            to: { transform: 'translateY(48px)' },
          },
        }}
      />
      <Container maxWidth="lg" sx={{ position: 'relative', py: DIMENSIONS.spacing.section }}>
        <Stack spacing={3} alignItems="flex-start" maxWidth={720}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <SatelliteAltIcon sx={{ fontSize: 36, color: '#67e8f9' }} />
            <Typography
              variant="h2"
              component="p"
              id="hero-title"
              fontWeight={800}
              sx={{
                fontSize: { xs: '2.4rem', md: '3.5rem' },
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
              }}
            >
              {BRAND.companyName}
            </Typography>
          </Stack>
          <Typography
            variant="h4"
            component="h1"
            fontWeight={600}
            sx={{ color: '#a5f3fc', maxWidth: 560 }}
          >
            {BRAND.productName}
          </Typography>
          <Typography variant="h6" component="p" sx={{ color: '#cbd5e1', maxWidth: 560 }}>
            {BRAND.tagline} hosted on our authorized Starlink reseller account.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              component={Link}
              href="/login"
              variant="contained"
              size="large"
              startIcon={<LoginIcon />}
              sx={{
                bgcolor: '#0891b2',
                '&:hover': { bgcolor: '#0e7490' },
                px: 3,
              }}
            >
              Customer login
            </Button>
            <Button
              component={Link}
              href="/signup"
              variant="outlined"
              size="large"
              sx={{
                borderColor: 'rgba(165, 243, 252, 0.5)',
                color: '#ecfeff',
                '&:hover': {
                  borderColor: '#a5f3fc',
                  bgcolor: 'rgba(8, 145, 178, 0.15)',
                },
              }}
            >
              Request access
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};

export default HeroSection;
