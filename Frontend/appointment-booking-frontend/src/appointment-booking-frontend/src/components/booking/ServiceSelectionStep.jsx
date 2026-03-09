import { Box, Typography, Chip, Skeleton } from '@mui/material'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useBooking } from '../../context/BookingContext'

function ServiceCard({ service, selected, onToggle }) {
  return (
    <Box
      onClick={() => onToggle(service)}
      className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none ${
        selected
          ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-100'
          : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
      }`}
    >
      {selected && (
        <CheckCircleIcon
          className="absolute top-3 right-3"
          sx={{ color: 'primary.main', fontSize: 22 }}
        />
      )}
      <Typography variant="subtitle1" fontWeight={600} fontFamily="Clash Display">
        {service.name}
      </Typography>
      {service.description && (
        <Typography variant="body2" color="text.secondary" className="mt-1 mb-3">
          {service.description}
        </Typography>
      )}
      <Box className="flex items-center justify-between mt-3">
        <Box className="flex items-center gap-1 text-slate-500">
          <AccessTimeIcon sx={{ fontSize: 16 }} />
          <Typography variant="caption" fontWeight={500}>{service.duration} min</Typography>
        </Box>
        <Typography variant="subtitle2" color="primary.main" fontWeight={700} fontSize="1rem">
          ₹{parseFloat(service.price).toFixed(0)}
        </Typography>
      </Box>
    </Box>
  )
}

export default function ServiceSelectionStep({ services, isLoading }) {
  const { state, dispatch, nextStep, totalDuration, totalPrice } = useBooking()

  const toggle = (service) => dispatch({ type: 'TOGGLE_SERVICE', payload: service })

  return (
    <Box>
      <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Choose Services
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Select one or more services. You can combine them in a single appointment.
      </Typography>

      {/* Service grid */}
      <Box className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={120} sx={{ borderRadius: 3 }} />
            ))
          : services?.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                selected={state.selectedServices.some(s => s.id === service.id)}
                onToggle={toggle}
              />
            ))
        }
      </Box>

      {/* Summary bar */}
      {state.selectedServices.length > 0 && (
        <Box className="flex items-center justify-between bg-blue-600 text-white px-6 py-4 rounded-2xl">
          <Box>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
              {state.selectedServices.length} service{state.selectedServices.length > 1 ? 's' : ''} · {totalDuration} min
            </Typography>
            <Typography variant="h6" fontWeight={700} fontFamily="Clash Display">
              ₹{totalPrice.toFixed(0)}
            </Typography>
          </Box>
          <button
            onClick={nextStep}
            className="bg-white text-blue-600 font-semibold px-5 py-2 rounded-xl hover:bg-blue-50 transition-colors"
          >
            Next →
          </button>
        </Box>
      )}
    </Box>
  )
}
