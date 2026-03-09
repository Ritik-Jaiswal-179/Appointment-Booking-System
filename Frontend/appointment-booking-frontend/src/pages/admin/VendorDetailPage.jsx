import {
  Box, Typography, Card, CardContent, Chip, Button,
  Divider, CircularProgress, Alert
} from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import ArrowBackIcon  from '@mui/icons-material/ArrowBack'
import CheckIcon      from '@mui/icons-material/Check'
import PauseIcon      from '@mui/icons-material/Pause'
import PlayArrowIcon  from '@mui/icons-material/PlayArrow'
import OpenInNewIcon  from '@mui/icons-material/OpenInNew'
import { getVendorDetail, approveVendor, stopVendor, startVendor } from '../../api/adminApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorState     from '../../components/common/ErrorState'

const STATUS_COLORS = {
  PENDING:  'warning',
  APPROVED: 'info',
  ACTIVE:   'success',
  STOPPED:  'error',
  REJECTED: 'default',
}

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const DAY_SHORT = {
  MONDAY:'Mon', TUESDAY:'Tue', WEDNESDAY:'Wed', THURSDAY:'Thu',
  FRIDAY:'Fri', SATURDAY:'Sat', SUNDAY:'Sun'
}

function InfoRow({ label, value }) {
  return (
    <Box className="flex items-start gap-4 py-2.5 border-b border-slate-50 last:border-0">
      <Typography variant="body2" color="text.secondary"
        sx={{ minWidth: 140, flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>
        {value ?? <span className="text-slate-400">—</span>}
      </Typography>
    </Box>
  )
}

export default function VendorDetailPage() {
  const { id }      = useParams()
  const navigate    = useNavigate()
  const queryClient = useQueryClient()

  const { data: vendor, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-vendor-detail', id],
    queryFn:  () => getVendorDetail(id),
    staleTime: 30_000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-vendor-detail', id] })
    queryClient.invalidateQueries({ queryKey: ['admin-vendors'] })
    queryClient.invalidateQueries({ queryKey: ['admin-all-vendors'] })
  }

  const approveMutation = useMutation({
    mutationFn: approveVendor,
    onSuccess: () => { toast.success('Vendor approved'); invalidate() },
    onError:   () => toast.error('Action failed'),
  })

  const stopMutation = useMutation({
    mutationFn: stopVendor,
    onSuccess: () => { toast.success('Vendor stopped'); invalidate() },
    onError:   () => toast.error('Action failed'),
  })

  const startMutation = useMutation({
    mutationFn: startVendor,
    onSuccess: () => { toast.success('Vendor restarted'); invalidate() },
    onError:   () => toast.error('Action failed'),
  })

  if (isLoading) return <LoadingSpinner message="Loading vendor details..." />
  if (isError)   return <ErrorState message="Vendor not found." onRetry={refetch} />

  const isPending  = approveMutation.isPending || stopMutation.isPending || startMutation.isPending

  return (
    <Box>
      {/* Back + header */}
      <Button
        startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}
        sx={{ mb: 3, borderRadius: 2 }} variant="text"
      >
        Back
      </Button>

      <Box className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <Box>
          <Box className="flex items-center gap-3 flex-wrap">
            <Typography variant="h4" fontFamily="Clash Display" fontWeight={700}>
              {vendor.businessName}
            </Typography>
            <Chip
              label={vendor.status}
              color={STATUS_COLORS[vendor.status] ?? 'default'}
              sx={{ fontWeight: 700 }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Registered {dayjs(vendor.createdAt).format('D MMMM YYYY')}
          </Typography>
        </Box>

        {/* Action buttons */}
        <Box className="flex gap-2 flex-wrap">
          {vendor.slug && (
            <Button
              variant="outlined" size="small"
              endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
              href={`/book/${vendor.slug}`} target="_blank"
              sx={{ borderRadius: 2 }}
            >
              View Booking Page
            </Button>
          )}

          {vendor.status === 'PENDING' && (
            <Button
              variant="contained" color="success" size="small"
              startIcon={<CheckIcon />}
              disabled={isPending}
              onClick={() => approveMutation.mutate({ id: vendor.id, approved: true })}
              sx={{ borderRadius: 2 }}
            >
              {approveMutation.isPending ? <CircularProgress size={14} color="inherit" /> : 'Approve'}
            </Button>
          )}

          {vendor.status === 'ACTIVE' && (
            <Button
              variant="outlined" color="error" size="small"
              startIcon={<PauseIcon />}
              disabled={isPending}
              onClick={() => stopMutation.mutate(vendor.id)}
              sx={{ borderRadius: 2 }}
            >
              {stopMutation.isPending ? <CircularProgress size={14} color="inherit" /> : 'Stop Vendor'}
            </Button>
          )}

          {vendor.status === 'STOPPED' && (
            <Button
              variant="outlined" color="success" size="small"
              startIcon={<PlayArrowIcon />}
              disabled={isPending}
              onClick={() => startMutation.mutate(vendor.id)}
              sx={{ borderRadius: 2 }}
            >
              {startMutation.isPending ? <CircularProgress size={14} color="inherit" /> : 'Restart Vendor'}
            </Button>
          )}
        </Box>
      </Box>

      <Box className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Business info */}
        <Card>
          <CardContent>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
              Business Information
            </Typography>
            <InfoRow label="Business Name"    value={vendor.businessName} />
            <InfoRow label="Email"            value={vendor.email} />
            <InfoRow label="Phone"            value={vendor.phone} />
            <InfoRow label="Address"          value={vendor.businessAddress} />
            <InfoRow label="Booking Slug"     value={vendor.slug ? `/book/${vendor.slug}` : null} />
            <InfoRow label="Slot Mode"        value={vendor.slotMode} />
            <InfoRow label="Slot Duration"    value={vendor.slotDuration ? `${vendor.slotDuration} min` : null} />
            <InfoRow label="Reminder"         value={vendor.reminderMinutes != null ? `${vendor.reminderMinutes} min before` : null} />
            <InfoRow label="Status"           value={vendor.status} />
            <InfoRow label="Registered"       value={dayjs(vendor.createdAt).format('D MMM YYYY, h:mm A')} />
            {vendor.approvedAt && (
              <InfoRow label="Approved"       value={dayjs(vendor.approvedAt).format('D MMM YYYY, h:mm A')} />
            )}
            {vendor.rejectionReason && (
              <Box className="mt-3">
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  <strong>Rejection reason:</strong> {vendor.rejectionReason}
                </Alert>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Working hours */}
        <Box className="flex flex-col gap-6">
          <Card>
            <CardContent>
              <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
                Working Hours
              </Typography>
              {vendor.workingHours?.length > 0 ? (
                DAYS.map((day) => {
                  const wh = vendor.workingHours?.find(h => h.dayOfWeek === day)
                  return (
                    <Box key={day} className="flex items-center justify-between py-2
                      border-b border-slate-50 last:border-0">
                      <Typography variant="body2" fontWeight={500} sx={{ minWidth: 48 }}>
                        {DAY_SHORT[day]}
                      </Typography>
                      {wh ? (
                        <Typography variant="body2" color="text.secondary">
                          {wh.openTime?.slice(0,5)} – {wh.closeTime?.slice(0,5)}
                        </Typography>
                      ) : (
                        <Chip label="Closed" size="small" color="default"
                          sx={{ fontSize: '0.65rem', height: 20 }} />
                      )}
                    </Box>
                  )
                })
              ) : (
                <Typography variant="body2" color="text.disabled">
                  No working hours set
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Services */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
                Services ({vendor.services?.length ?? 0})
              </Typography>
              {vendor.services?.length > 0 ? (
                vendor.services.map((s) => (
                  <Box key={s.id} className="flex items-center justify-between py-2
                    border-b border-slate-50 last:border-0">
                    <Box>
                      <Typography variant="body2" fontWeight={500}>{s.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {s.duration} min
                        {!s.active && ' · Inactive'}
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={700} color="primary.main">
                      ₹{parseFloat(s.price).toFixed(0)}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.disabled">
                  No services added yet
                </Typography>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}
