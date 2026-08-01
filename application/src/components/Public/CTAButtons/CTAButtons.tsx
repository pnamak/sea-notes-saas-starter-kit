import React from 'react';
import { Button, Stack } from '@mui/material';
import Link from 'next/link';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { DIMENSIONS } from 'constants/landing';

/**
 * CTAButtons for Pacific Networks portal entry points
 */
const CTAButtons = () => {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={DIMENSIONS.spacing.small}
      justifyContent="center"
    >
      <Button
        component={Link}
        href="/login"
        variant="contained"
        size="large"
        startIcon={<LoginIcon />}
        sx={{ bgcolor: '#0891b2', '&:hover': { bgcolor: '#0e7490' } }}
      >
        Customer login
      </Button>
      <Button
        component={Link}
        href="/signup"
        variant="outlined"
        size="large"
        startIcon={<PersonAddAltIcon />}
        sx={{ borderColor: '#0891b2', color: '#0e7490' }}
      >
        Request access
      </Button>
    </Stack>
  );
};

export default CTAButtons;
