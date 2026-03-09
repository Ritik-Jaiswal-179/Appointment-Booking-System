import { Box, Typography, Button, Divider, Alert, CircularProgress } from '@mui/material'
import { useMutation } from '@tanstack/react-query'
import { useActionState } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { useBooking } from '../../context/BookingContext'
import { createBooking } from '../../api/publicApi'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PersonIcon from '@mui/icons-material/Person'
import PhoneIcon from '@mui/icons-material/Phone'

function SummaryRow({ icon, label, value }) {
  return (
    <Box className="flex items-start gap-3 py-3">
      <Box className="mt-0.5 text-blue-500">{icon}</Box>
      <Box className="flex-1">
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={600}>{value}</Typography>
      </Box>
    </Box>
  )
}

export default function ConfirmationStep({ vendorSlug }) {
  const { state, dispatch, prevStep, totalDuration, totalPrice } = useBooking()

  const mutation = useMutation({
    mutationFn: () => createBooking(vendorSlug, {
      serviceIds:      state.selectedServices.map(s => s.id),
      appointmentDate: dayjs(state.selectedDate).format('YYYY-MM-DD'),
      startTime:       state.selectedSlot.startTime,
      customerName:    state.customerDetails.name,
      customerPhone:   state.customerDetails.phone,
      customerEmail:   state.customerDetails.email || null,
    }),
    onSuccess: (data) => {
      dispatch({ type: 'SET_CONFIRMED_BOOKING', payload: data })
      dispatch({ type: 'SET_STEP', payload: 5 })
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Booking failed. Please try again.'
      toast.error(msg)
    },
  })

  return (
    <Box>
      <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Review & Confirm
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Double-check your booking details before confirming.
      </Typography>

      <Box className="bg-slate-50 rounded-2xl border border-slate-200 px-4 py-2 mb-5">
        {/* Services */}
        <Box className="py-3">
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            SERVICES
          </Typography>
          {state.selectedServices.map(s => (
            <Box key={s.id} className="flex justify-between items-center mt-2">
              <Typography variant="body2" fontWeight={500}>{s.name}</Typography>
              <Typography variant="body2" color="primary.main" fontWeight={700}>
                ₹{parseFloat(s.price).toFixed(0)}
              </Typography>
            </Box>
          ))}
        </Box>

        <Divider />

        <SummaryRow
          icon={<CalendarTodayIcon sx={{ fontSize: 18 }} />}
          label="DATE"
          value={dayjs(state.selectedDate).format('dddd, D MMMM YYYY')}
        />
        <Divider />

        <SummaryRow
          icon={<AccessTimeIcon sx={{ fontSize: 18 }} />}
          label="TIME"
          value={`${state.selectedSlot?.startTime?.slice(0, 5)} · ${totalDuration} min`}
        />
        <Divider />

        <SummaryRow
          icon={<PersonIcon sx={{ fontSize: 18 }} />}
          label="NAME"
          value={state.customerDetails.name}
        />
        <Divider />

        <SummaryRow
          icon={<PhoneIcon sx={{ fontSize: 18 }} />}
          label="PHONE"
          value={state.customerDetails.phone}
        />
      </Box>

      {/* Total */}
      <Box className="flex justify-between items-center bg-blue-600 text-white px-6 py-4 rounded-2xl mb-5">
        <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>Total Amount</Typography>
        <Typography variant="h5" fontWeight={700} fontFamily="Clash Display">
          ₹{totalPrice.toFixed(0)}
        </Typography>
      </Box>

      {mutation.isError && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {mutation.error?.response?.data?.message || 'Something went wrong. Please try again.'}
        </Alert>
      )}

      <Box className="flex justify-between">
        <Button
          variant="outlined"
          onClick={prevStep}
          disabled={mutation.isPending}
          sx={{ borderRadius: 2 }}
        >
          ← Back
        </Button>
        <Button
          variant="contained"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          size="large"
          sx={{ borderRadius: 2, minWidth: 160 }}
        >
          {mutation.isPending
            ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> Confirming...</>
            : 'Confirm Booking ✓'
          }
        </Button>
      </Box>
    </Box>
  )
}
