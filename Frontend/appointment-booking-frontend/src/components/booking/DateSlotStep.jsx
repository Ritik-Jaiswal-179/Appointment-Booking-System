import { Box, Typography, Button, Skeleton, Alert } from '@mui/material'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useBooking } from '../../context/BookingContext'
import { getAvailableSlots } from '../../api/publicApi'

export default function DateSlotStep({ vendorSlug }) {
  const { state, dispatch, nextStep, prevStep } = useBooking()

  const serviceIds = state.selectedServices.map(s => s.id)

  const { data: slots, isLoading, isError } = useQuery({
    queryKey: ['slots', vendorSlug, state.selectedDate, serviceIds],
    queryFn: () => getAvailableSlots(
      vendorSlug,
      dayjs(state.selectedDate).format('YYYY-MM-DD'),
      serviceIds
    ),
    enabled: Boolean(state.selectedDate && serviceIds.length > 0),
    staleTime: 30_000,
  })

  return (
    <Box>
      <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Pick a Date & Time
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Choose an available date then pick your preferred slot.
      </Typography>

      <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Calendar */}
        <Box className="bg-white rounded-2xl border border-slate-100 p-2">
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateCalendar
              value={state.selectedDate ? dayjs(state.selectedDate) : null}
              onChange={(date) =>
                dispatch({ type: 'SET_DATE', payload: date.toISOString() })
              }
              disablePast
              sx={{ width: '100%' }}
            />
          </LocalizationProvider>
        </Box>

        {/* Slots */}
        <Box>
          <Typography variant="subtitle2" fontWeight={600} color="text.secondary" mb={2}>
            {state.selectedDate
              ? `Available slots · ${dayjs(state.selectedDate).format('ddd, D MMM')}`
              : 'Select a date to see slots'}
          </Typography>

          {!state.selectedDate && (
            <Box className="flex items-center justify-center h-40 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
              <Typography variant="body2" color="text.disabled">
                ← Choose a date first
              </Typography>
            </Box>
          )}

          {isLoading && (
            <Box className="grid grid-cols-3 gap-2">
              {Array.from({ length: 9 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={42} sx={{ borderRadius: 2 }} />
              ))}
            </Box>
          )}

          {isError && (
            <Alert severity="error" sx={{ borderRadius: 2 }}>
              Failed to load slots. Please try again.
            </Alert>
          )}

          {slots && slots.length === 0 && (
            <Box className="flex items-center justify-center h-40 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
              <Typography variant="body2" color="text.disabled">
                No slots available on this date
              </Typography>
            </Box>
          )}

          {slots && slots.length > 0 && (
            <Box className="grid grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
              {slots.map((slot) => {
                const isSelected = state.selectedSlot?.startTime === slot.startTime
                return (
                  <button
                    key={slot.startTime}
                    onClick={() => dispatch({ type: 'SET_SLOT', payload: slot })}
                    className={`py-2.5 px-2 rounded-xl text-sm font-semibold border-2 transition-all duration-150 ${
                      isSelected
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-600'
                    }`}
                  >
                    {slot.startTime.slice(0, 5)}
                  </button>
                )
              })}
            </Box>
          )}
        </Box>
      </Box>

      {/* Nav buttons */}
      <Box className="flex justify-between mt-6">
        <Button variant="outlined" onClick={prevStep} sx={{ borderRadius: 2 }}>
          ← Back
        </Button>
        <Button
          variant="contained"
          onClick={nextStep}
          disabled={!state.selectedDate || !state.selectedSlot}
          sx={{ borderRadius: 2 }}
        >
          Next →
        </Button>
      </Box>
    </Box>
  )
}
