import { useState, useDeferredValue } from 'react'
import {
  Box, Typography, TextField, MenuItem, Button,
  Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, InputAdornment, CircularProgress
} from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import {
  getVendorBookings, markCompleted, markNoShow, vendorCancelBooking
} from '../../api/vendorApi'
import BookingListItem from '../../components/vendor/BookingListItem'
import LoadingSpinner  from '../../components/common/LoadingSpinner'

const STATUS_OPTIONS = [
  { value: '',          label: 'All Statuses' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'NO_SHOW',   label: 'No Show' },
]

export default function BookingsPage() {
  const queryClient = useQueryClient()

  const [date,   setDate]   = useState(dayjs().format('YYYY-MM-DD'))
  const [status, setStatus] = useState('')
  const [phone,  setPhone]  = useState('')
  const deferredPhone       = useDeferredValue(phone)

  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('')

  const params = {
    ...(date   ? { date }           : {}),
    ...(status ? { status }         : {}),
    ...(deferredPhone ? { customerPhone: deferredPhone } : {}),
  }

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['vendor-bookings', params],
    queryFn:  () => getVendorBookings(params),
    staleTime: 30_000,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['vendor-bookings'] })

  const completeMutation = useMutation({
    mutationFn: markCompleted,
    onSuccess: () => { toast.success('Marked as completed'); invalidate() },
    onError:   () => toast.error('Failed to update booking'),
  })

  const noShowMutation = useMutation({
    mutationFn: markNoShow,
    onSuccess: () => { toast.success('Marked as no-show'); invalidate() },
    onError:   () => toast.error('Failed to update booking'),
  })

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }) => vendorCancelBooking(id, reason),
    onSuccess: () => {
      toast.success('Booking cancelled')
      setCancelTarget(null)
      setCancelReason('')
      invalidate()
    },
    onError: () => toast.error('Failed to cancel booking'),
  })

  const clearFilters = () => {
    setDate(dayjs().format('YYYY-MM-DD'))
    setStatus('')
    setPhone('')
  }

  return (
    <Box>
      {/* Header */}
      <Box className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <Box>
          <Typography variant="h4" fontFamily="Clash Display" fontWeight={700}>
            Bookings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage and update your appointments
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Box className="card mb-6">
        <Box className="flex items-center gap-2 mb-4">
          <FilterListIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
          <Typography variant="subtitle2" fontWeight={600}>Filters</Typography>
        </Box>
        <Box className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField
            label="Date" type="date" size="small" fullWidth
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            select label="Status" size="small" fullWidth
            value={status} onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map(o => (
              <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Search by Phone" size="small" fullWidth
            value={phone} onChange={(e) => setPhone(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <Box className="flex justify-end mt-3">
          <Button size="small" onClick={clearFilters} sx={{ borderRadius: 2 }}>
            Clear Filters
          </Button>
        </Box>
      </Box>

      {/* Booking count */}
      {!isLoading && (
        <Typography variant="body2" color="text.secondary" mb={2}>
          {bookings?.length ?? 0} booking{bookings?.length !== 1 ? 's' : ''} found
        </Typography>
      )}

      {/* List */}
      {isLoading ? (
        <LoadingSpinner message="Loading bookings..." />
      ) : bookings?.length === 0 ? (
        <Box className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
          <Typography variant="h6">No bookings found</Typography>
          <Typography variant="body2">Try adjusting your filters</Typography>
        </Box>
      ) : (
        <Box className="flex flex-col gap-3">
          {bookings?.map(booking => (
            <BookingListItem
              key={booking.id}
              booking={booking}
              onComplete={(id) => completeMutation.mutate(id)}
              onNoShow={(id)   => noShowMutation.mutate(id)}
              onCancel={(b)    => { setCancelTarget(b); setCancelReason('') }}
            />
          ))}
        </Box>
      )}

      {/* Cancel dialog */}
      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        PaperProps={{ sx: { borderRadius: 3, width: '100%', maxWidth: 420 } }}
      >
        <DialogTitle fontFamily="Clash Display">Cancel Booking</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Cancelling booking for <strong>{cancelTarget?.customerName}</strong> on{' '}
            <strong>{dayjs(cancelTarget?.appointmentDate).format('D MMM')}</strong> at{' '}
            <strong>{cancelTarget?.startTime?.slice(0, 5)}</strong>.
          </Typography>
          <TextField
            label="Reason (optional)"
            fullWidth multiline rows={2}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g. Vendor unavailable"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button variant="outlined" onClick={() => setCancelTarget(null)} sx={{ borderRadius: 2 }}>
            Keep Booking
          </Button>
          <Button
            variant="contained" color="error"
            disabled={cancelMutation.isPending}
            onClick={() => cancelMutation.mutate({ id: cancelTarget.id, reason: cancelReason })}
            sx={{ borderRadius: 2 }}
          >
            {cancelMutation.isPending
              ? <CircularProgress size={16} color="inherit" />
              : 'Cancel Booking'
            }
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
