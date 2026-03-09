import { Box, CircularProgress, Typography } from '@mui/material'

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <Box className="flex flex-col items-center justify-center py-24 gap-4">
      <CircularProgress size={40} thickness={4} />
      <Typography variant="body2" color="text.secondary">{message}</Typography>
    </Box>
  )
}
