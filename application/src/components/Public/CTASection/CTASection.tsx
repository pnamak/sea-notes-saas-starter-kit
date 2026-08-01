import React from 'react';
import { Typography, Box, Container, Stack } from '@mui/material';
import CTAButtons from 'components/Public/CTAButtons/CTAButtons';
import { DIMENSIONS } from 'constants/landing';
import { BRAND } from 'constants/brand';

/**
 * CTASection component
 */
const CTASection = () => {
  return (
    <Box
      component="section"
      py={DIMENSIONS.spacing.section}
      bgcolor="grey.50"
      aria-labelledby="cta-title"
    >
      <Container maxWidth="md">
        <Stack spacing={DIMENSIONS.spacing.container} textAlign="center">
          <Box component="header">
            <Typography variant="h4" component="h3" id="cta-title" fontWeight="bold">
              Ready to manage your Starlink fleet?
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Sign in to the {BRAND.productName} to monitor status, reboot, stow, and unstow
              terminals provisioned through {BRAND.companyName}.
            </Typography>
          </Box>
          <Box component="nav" aria-label="Get started actions">
            <CTAButtons />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default CTASection;
