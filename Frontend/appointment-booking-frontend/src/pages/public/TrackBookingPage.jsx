import { useState, useTransition } from 'react'
import {
  Box, Typography, TextField, Button, Chip, Alert,
  Divider, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { trackBooking, cancelBooking } from '../../api/publicApi'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import StorefrontIcon from '@mui/icons-material/Storefront'

const schema = z.object({
  ref:   z.string().min(5, 'Enter a valid booking ID'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
})

const STATUS_COLORS = {
  CONFIRMED: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'error',
  NO_SHOW:   'warning',
}

export default function TrackBookingPage() {
  const [booking,       setBooking]       = useState(null)
  const [cancelDialog,  setCancelDialog]  = useState(false)
  const [isPending,     startTransition]  = useTransition()

  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const trackMutation = useMutation({
    mutationFn: ({ ref, phone }) => trackBooking(ref, phone),
    onSuccess: (data) => {
      startTransition(() => setBooking(data))
    },
    onError: () => {
      toast.error('Booking not found. Check your Booking ID and phone number.')
    },
  })

  const cancelMutation = useMutation({
    mutationFn: () => {
      const { ref, phone } = getValues()
      return cancelBooking(ref, phone)
    },
    onSuccess: (data) => {
      setBooking(data)
      setCancelDialog(false)
      toast.success('Booking cancelled successfully.')
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Cancellation failed.'
      toast.error(msg)
      setCancelDialog(false)
    },
  })

  return (
    <Box
      className="min-h-screen flex items-center justify-center px-4 py-12"
      sx={{ background: 'linear-gradient(160deg, #f0f7ff 0%, #f8fafc 60%)' }}
    >
      <Box className="w-full max-w-lg">
        {/* Nav */}
        <Box className="flex items-center justify-between mb-8">
          <Typography variant="h6" fontFamily="Clash Display" fontWeight={700} color="primary.main">
            BookEase
          </Typography>
        </Box>

        {/* Lookup card */}
        <Box className="card mb-4">
          <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
            Track Your Booking
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Enter your Booking ID and mobile number to view or cancel your appointment.
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit((d) => trackMutation.mutate(d))}
            className="flex flex-col gap-4"
            noValidate
          >
            <TextField
              label="Booking ID"
              placeholder="e.g. BK-20250320-A3X9K"
              {...register('ref')}
              error={Boolean(errors.ref)}
              helperText={errors.ref?.message}
              fullWidth
              autoFocus
            />
            <TextField
              label="Mobile Number"
              placeholder="10-digit number"
              {...register('phone')}
              error={Boolean(errors.phone)}
              helperText={errors.phone?.message}
              inputProps={{ maxLength: 10 }}
              fullWidth
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={trackMutation.isPending || isPending}
              sx={{ borderRadius: 2, py: 1.5 }}
            >
              {trackMutation.isPending
                ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> Looking up...</>
                : 'Find My Booking'
              }
            </Button>
          </Box>
        </Box>

        {/* Booking detail */}
        {booking && (
          <Box className="card">
            {/* Status */}
            <Box className="flex items-center justify-between mb-4">
              <Typography variant="h6" fontFamily="Clash Display" fontWeight={700}>
                Booking Details
              </Typography>
              <Chip
                label={booking.status}
                color={STATUS_COLORS[booking.status] || 'default'}
                size="small"
                sx={{ fontWeight: 600 }}
              />
            </Box>

            {/* Ref */}
            <Box className="bg-blue-50 rounded-xl p-3 mb-4 text-center">
              <Typography variant="caption" color="text.secondary">Booking ID</Typography>
              <Typography
                variant="h6"
                fontFamily="Clash Display"
                fontWeight={700}
                color="primary.main"
                letterSpacing={0.5}
              >
                {booking.bookingRef}
              </Typography>
            </Box>

            <Box className="flex flex-col gap-3">
              <Box className="flex items-center gap-2">
                <StorefrontIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2">
                  <strong>{booking.businessName}</strong>
                  {booking.businessAddress && ` · ${booking.businessAddress}`}
                </Typography>
              </Box>

              <Box className="flex items-center gap-2">
                <CalendarTodayIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2">
                  {dayjs(booking.appointmentDate).format('dddd, D MMMM YYYY')}
                </Typography>
              </Box>

              <Box className="flex items-center gap-2">
                <AccessTimeIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2">
                  {booking.startTime?.slice(0, 5)} – {booking.endTime?.slice(0, 5)}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Services */}
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              SERVICES BOOKED
            </Typography>
            {booking.services?.map((s, i) => (
              <Box key={i} className="flex justify-between items-center mt-2">
                <Typography variant="body2">{s.serviceName}</Typography>
                <Typography variant="body2" fontWeight={700} color="primary.main">
                  ₹{parseFloat(s.servicePrice).toFixed(0)}
                </Typography>
              </Box>
            ))}

            <Box className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100">
              <Typography variant="body2" fontWeight={600}>Total</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                ₹{parseFloat(booking.totalPrice).toFixed(0)}
              </Typography>
            </Box>

            {/* Cancellation message */}
            {booking.cancellationMessage && (
              <Alert
                severity={booking.cancellable ? 'info' : 'warning'}
                sx={{ mt: 3, borderRadius: 2 }}
              >
                {booking.cancellationMessage}
              </Alert>
            )}

            {/* Cancel button */}
            {booking.cancellable && (
              <Button
                variant="outlined"
                color="error"
                fullWidth
                sx={{ mt: 3, borderRadius: 2 }}
                onClick={() => setCancelDialog(true)}
              >
                Cancel This Booking
              </Button>
            )}
          </Box>
        )}
      </Box>

      {/* Cancel confirmation dialog */}
      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontFamily="Clash Display">Cancel Booking?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to cancel your appointment on{' '}
            <strong>{dayjs(booking?.appointmentDate).format('D MMM YYYY')}</strong> at{' '}
            <strong>{booking?.startTime?.slice(0, 5)}</strong>?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setCancelDialog(false)}
            sx={{ borderRadius: 2 }}
          >
            Keep Booking
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => cancelMutation.mutate()}
            disabled={cancelMutation.isPending}
            sx={{ borderRadius: 2 }}
          >
            {cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
