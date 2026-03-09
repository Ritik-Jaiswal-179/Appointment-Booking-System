import { Box, Typography, Button } from '@mui/material'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <Box className="flex flex-col items-center justify-center py-24 gap-4 text-center">
      <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main' }} />
      <Typography variant="h6" color="text.primary">Oops!</Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={360}>{message}</Typography>
      {onRetry && (
        <Button variant="outlined" onClick={onRetry} sx={{ mt: 1 }}>
          Try Again
        </Button>
      )}
    </Box>
  )
}
