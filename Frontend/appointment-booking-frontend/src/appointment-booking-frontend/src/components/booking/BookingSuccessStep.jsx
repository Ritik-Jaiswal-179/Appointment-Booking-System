import { Box, Typography, Button, Chip } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { useBooking } from '../../context/BookingContext'

export default function BookingSuccessStep() {
  const { state, dispatch } = useBooking()
  const booking = state.confirmedBooking

  const copyRef = () => {
    navigator.clipboard.writeText(booking.bookingRef)
    toast.success('Booking ID copied!')
  }

  return (
    <Box className="text-center py-4">
      {/* Success icon */}
      <Box className="flex justify-center mb-4">
        <Box className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
          <CheckCircleIcon sx={{ fontSize: 52, color: 'success.main' }} />
        </Box>
      </Box>

      <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Booking Confirmed!
      </Typography>
      <Typography variant="body1" color="text.secondary" mb={5}>
        Your appointment has been booked. A confirmation will be sent via SMS
        {booking?.customerEmail ? ' and email' : ''}.
      </Typography>

      {/* Booking ID */}
      <Box className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-5 mb-5 text-left">
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          YOUR BOOKING ID
        </Typography>
        <Box className="flex items-center justify-between mt-1">
          <Typography
            variant="h5"
            fontFamily="Clash Display"
            fontWeight={700}
            color="primary.main"
            letterSpacing={1}
          >
            {booking?.bookingRef}
          </Typography>
          <Button
            size="small"
            startIcon={<ContentCopyIcon />}
            onClick={copyRef}
            sx={{ borderRadius: 2 }}
          >
            Copy
          </Button>
        </Box>
        <Typography variant="caption" color="text.secondary" mt={1} display="block">
          Save this ID to track or cancel your booking
        </Typography>
      </Box>

      {/* Booking summary */}
      <Box className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-left mb-6">
        <Box className="flex justify-between mb-2">
          <Typography variant="body2" color="text.secondary">Date</Typography>
          <Typography variant="body2" fontWeight={600}>
            {dayjs(booking?.appointmentDate).format('ddd, D MMM YYYY')}
          </Typography>
        </Box>
        <Box className="flex justify-between mb-2">
          <Typography variant="body2" color="text.secondary">Time</Typography>
          <Typography variant="body2" fontWeight={600}>
            {booking?.startTime?.slice(0, 5)} – {booking?.endTime?.slice(0, 5)}
          </Typography>
        </Box>
        <Box className="flex justify-between">
          <Typography variant="body2" color="text.secondary">Status</Typography>
          <Chip label="Confirmed" color="success" size="small" />
        </Box>
      </Box>

      {/* Actions */}
      <Box className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          variant="outlined"
          href={`/track`}
          sx={{ borderRadius: 2 }}
        >
          Track My Booking
        </Button>
        <Button
          variant="contained"
          onClick={() => dispatch({ type: 'RESET' })}
          sx={{ borderRadius: 2 }}
        >
          Book Again
        </Button>
      </Box>
    </Box>
  )
}
