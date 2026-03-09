import { useState } from 'react'
import {
  Box, Typography, Card, CardContent, Button, Chip,
  TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress, Alert
} from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import CheckIcon  from '@mui/icons-material/Check'
import CloseIcon  from '@mui/icons-material/Close'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { getVendors, approveVendor } from '../../api/adminApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'

dayjs.extend(relativeTime)

export default function PendingVendorsPage() {
  const queryClient = useQueryClient()
  const navigate    = useNavigate()

  const [rejectTarget,    setRejectTarget]    = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const { data: vendors, isLoading } = useQuery({
    queryKey: ['admin-vendors', { status: 'PENDING' }],
    queryFn:  () => getVendors({ status: 'PENDING' }),
    staleTime: 30_000,
    refetchInterval: 60_000,  // auto-refresh every minute
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-vendors'] })
    queryClient.invalidateQueries({ queryKey: ['admin-all-vendors'] })
    queryClient.invalidateQueries({ queryKey: ['admin-vendors-pending'] })
  }

  const approveMutation = useMutation({
    mutationFn: approveVendor,
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? 'Vendor approved ✓' : 'Vendor rejected')
      invalidate()
    },
    onError: () => toast.error('Action failed'),
  })

  const handleApprove = (vendor) =>
    approveMutation.mutate({ id: vendor.id, approved: true })

  const handleReject = () => {
    approveMutation.mutate({ id: rejectTarget.id, approved: false, rejectionReason })
    setRejectTarget(null)
    setRejectionReason('')
  }

  return (
    <Box>
      <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Pending Review
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={6}>
        New vendor registrations waiting for approval
      </Typography>

      {isLoading ? (
        <LoadingSpinner message="Loading pending vendors..." />

      ) : vendors?.length === 0 ? (
        <Box className="flex flex-col items-center justify-center py-24 gap-4 text-slate-400">
          <Box className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
            <CheckIcon sx={{ fontSize: 32, color: 'success.main' }} />
          </Box>
          <Typography variant="h6" color="text.secondary">All caught up!</Typography>
          <Typography variant="body2">No vendors are pending review.</Typography>
        </Box>

      ) : (
        <>
          <Alert severity="info" sx={{ mb: 4, borderRadius: 2 }}>
            <strong>{vendors.length}</strong> vendor{vendors.length !== 1 ? 's' : ''} waiting for review.
            Auto-refreshes every minute.
          </Alert>

          <Box className="flex flex-col gap-4">
            {vendors.map((vendor) => (
              <Card key={vendor.id}>
                <CardContent>
                  <Box className="flex items-start justify-between flex-wrap gap-4">
                    {/* Vendor info */}
                    <Box className="flex-1 min-w-0">
                      <Box className="flex items-center gap-2 mb-1 flex-wrap">
                        <Typography variant="h6" fontFamily="Clash Display" fontWeight={700}>
                          {vendor.businessName}
                        </Typography>
                        <Chip
                          icon={<HourglassEmptyIcon sx={{ fontSize: '14px !important' }} />}
                          label="Pending"
                          color="warning" size="small"
                          sx={{ fontWeight: 600, fontSize: '0.65rem' }}
                        />
                      </Box>

                      <Box className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 mt-3">
                        {[
                          ['Email',     vendor.email],
                          ['Phone',     vendor.phone],
                          ['Slug',      vendor.slug ? `/book/${vendor.slug}` : '—'],
                          ['Slot Mode', vendor.slotMode],
                          ['Registered', dayjs(vendor.createdAt).fromNow()],
                        ].map(([label, value]) => (
                          <Box key={label} className="flex gap-2">
                            <Typography variant="caption" color="text.disabled"
                              sx={{ minWidth: 72 }}>
                              {label}
                            </Typography>
                            <Typography variant="caption" fontWeight={500}>
                              {value ?? '—'}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>

                    {/* Actions */}
                    <Box className="flex flex-col gap-2 min-w-[140px]">
                      <Button
                        variant="contained" color="success" fullWidth
                        startIcon={<CheckIcon />}
                        onClick={() => handleApprove(vendor)}
                        disabled={approveMutation.isPending}
                        sx={{ borderRadius: 2 }}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outlined" color="error" fullWidth
                        startIcon={<CloseIcon />}
                        onClick={() => { setRejectTarget(vendor); setRejectionReason('') }}
                        sx={{ borderRadius: 2 }}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="text" fullWidth size="small"
                        onClick={() => navigate(`/admin/vendors/${vendor.id}`)}
                        sx={{ borderRadius: 2 }}
                      >
                        View Details
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        </>
      )}

      {/* Reject dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        PaperProps={{ sx: { borderRadius: 3, width: '100%', maxWidth: 420 } }}
      >
        <DialogTitle fontFamily="Clash Display">Reject Registration</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Provide a reason for rejecting <strong>{rejectTarget?.businessName}</strong>.
            This will be recorded.
          </Typography>
          <TextField
            label="Rejection Reason" fullWidth multiline rows={3} autoFocus
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g. Incomplete or inaccurate business information."
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button variant="outlined" onClick={() => setRejectTarget(null)}
            sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            variant="contained" color="error"
            onClick={handleReject}
            disabled={approveMutation.isPending}
            sx={{ borderRadius: 2 }}
          >
            {approveMutation.isPending
              ? <CircularProgress size={16} color="inherit" />
              : 'Confirm Rejection'
            }
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
