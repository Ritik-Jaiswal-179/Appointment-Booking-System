import { Box, Typography, Button } from '@mui/material'

export default function NotFoundPage() {
  return (
    <Box className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
      <Typography variant="h1" fontFamily="Clash Display" fontWeight={700} color="primary.main"
        sx={{ fontSize: { xs: '5rem', md: '8rem' }, lineHeight: 1 }}>
        404
      </Typography>
      <Typography variant="h5" fontFamily="Clash Display" fontWeight={600}>
        Page not found
      </Typography>
      <Typography variant="body1" color="text.secondary" maxWidth={360}>
        The page you're looking for doesn't exist or the booking link may be incorrect.
      </Typography>
      <Button variant="contained" href="/" sx={{ borderRadius: 2, mt: 2 }}>
        Go Home
      </Button>
    </Box>
  )
}
