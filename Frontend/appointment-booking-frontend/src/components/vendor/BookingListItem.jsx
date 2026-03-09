import { Box, Typography, Chip, IconButton, Tooltip } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import PersonOffIcon   from '@mui/icons-material/PersonOff'
import CancelIcon      from '@mui/icons-material/Cancel'
import dayjs from 'dayjs'

const STATUS_COLORS = {
  CONFIRMED: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'error',
  NO_SHOW:   'warning',
}

export default function BookingListItem({ booking, onComplete, onNoShow, onCancel }) {
  const canAct = booking.status === 'CONFIRMED'

  return (
    <Box className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100
      bg-white hover:border-blue-200 hover:shadow-sm transition-all duration-200">

      {/* Time */}
      <Box className="text-center min-w-[52px]">
        <Typography variant="h6" fontFamily="Clash Display" fontWeight={700} color="primary.main"
          lineHeight={1}>
          {booking.startTime?.slice(0, 5)}
        </Typography>
        <Typography variant="caption" color="text.disabled">
          {booking.endTime?.slice(0, 5)}
        </Typography>
      </Box>

      {/* Divider */}
      <Box className="w-px h-10 bg-slate-100" />

      {/* Details */}
      <Box className="flex-1 min-w-0">
        <Box className="flex items-center gap-2 flex-wrap">
          <Typography variant="body2" fontWeight={600} noWrap>
            {booking.customerName}
          </Typography>
          <Chip
            label={booking.status}
            color={STATUS_COLORS[booking.status] || 'default'}
            size="small"
            sx={{ height: 20, fontSize: '0.65rem', fontWeight: 600 }}
          />
        </Box>
        <Typography variant="caption" color="text.secondary" noWrap>
          {booking.customerPhone}
          {booking.services?.length > 0 && ` · ${booking.services.map(s => s.serviceName).join(', ')}`}
        </Typography>
      </Box>

      {/* Price */}
      <Typography variant="subtitle2" fontWeight={700} color="primary.main"
        className="hidden sm:block whitespace-nowrap">
        ₹{parseFloat(booking.totalPrice).toFixed(0)}
      </Typography>

      {/* Action buttons */}
      {canAct && (
        <Box className="flex items-center gap-1">
          <Tooltip title="Mark Completed">
            <IconButton size="small" color="success" onClick={() => onComplete?.(booking.id)}>
              <CheckCircleIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Mark No-Show">
            <IconButton size="small" color="warning" onClick={() => onNoShow?.(booking.id)}>
              <PersonOffIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Cancel">
            <IconButton size="small" color="error" onClick={() => onCancel?.(booking)}>
              <CancelIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Box>
  )
}
