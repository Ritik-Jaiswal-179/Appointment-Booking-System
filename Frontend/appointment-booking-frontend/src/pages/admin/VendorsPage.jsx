import { useState, useDeferredValue } from 'react'
import {
  Box, Typography, TextField, MenuItem, Chip, Button,
  InputAdornment, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress
} from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import SearchIcon    from '@mui/icons-material/Search'
import CheckIcon     from '@mui/icons-material/Check'
import CloseIcon     from '@mui/icons-material/Close'
import PauseIcon     from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import { getVendors, approveVendor, stopVendor, startVendor } from '../../api/adminApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const STATUS_OPTIONS = [
  { value: '',         label: 'All Statuses' },
  { value: 'PENDING',  label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'ACTIVE',   label: 'Active' },
  { value: 'STOPPED',  label: 'Stopped' },
  { value: 'REJECTED', label: 'Rejected' },
]

const STATUS_COLORS = {
  PENDING:  'warning',
  APPROVED: 'info',
  ACTIVE:   'success',
  STOPPED:  'error',
  REJECTED: 'default',
}

export default function VendorsPage() {
  const queryClient   = useQueryClient()
  const navigate      = useNavigate()
  const [searchParams] = useSearchParams()

  const [status,         setStatus]         = useState(searchParams.get('status') ?? '')
  const [search,         setSearch]         = useState('')
  const [rejectDialog,   setRejectDialog]   = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const deferredSearch = useDeferredValue(search)

  const { data: vendors, isLoading } = useQuery({
    queryKey: ['admin-vendors', { status }],
    queryFn:  () => getVendors(status ? { status } : {}),
    staleTime: 30_000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-vendors'] })
    queryClient.invalidateQueries({ queryKey: ['admin-all-vendors'] })
    queryClient.invalidateQueries({ queryKey: ['admin-vendors-pending'] })
  }

  const approveMutation = useMutation({
    mutationFn: approveVendor,
    onSuccess: () => { toast.success('Vendor approved'); invalidate() },
    onError:   (err) => toast.error(err.response?.data?.message || 'Action failed'),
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

  const handleReject = () => {
    approveMutation.mutate({
      id: rejectDialog.id,
      approved: false,
      rejectionReason,
    })
    setRejectDialog(null)
    setRejectionReason('')
  }

  // Client-side search filter
  const filtered = vendors?.filter(v =>
    !deferredSearch ||
    v.businessName?.toLowerCase().includes(deferredSearch.toLowerCase()) ||
    v.email?.toLowerCase().includes(deferredSearch.toLowerCase())
  )

  return (
    <Box>
      <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Vendors
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={6}>
        Manage all registered vendors on the platform
      </Typography>

      {/* Filters */}
      <Box className="card mb-6">
        <Box className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            label="Search vendors" size="small" fullWidth
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
            placeholder="Business name or email..."
          />
          <TextField
            select label="Status" size="small" fullWidth
            value={status} onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map(o => (
              <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
            ))}
          </TextField>
        </Box>
      </Box>

      {/* Results count */}
      {!isLoading && (
        <Typography variant="body2" color="text.secondary" mb={3}>
          {filtered?.length ?? 0} vendor{filtered?.length !== 1 ? 's' : ''} found
        </Typography>
      )}

      {/* Vendor list */}
      {isLoading ? (
        <LoadingSpinner message="Loading vendors..." />
      ) : filtered?.length === 0 ? (
        <Box className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
          <Typography variant="h6">No vendors found</Typography>
          <Typography variant="body2">Try adjusting your filters</Typography>
        </Box>
      ) : (
        <Box className="flex flex-col gap-3">
          {filtered?.map((vendor) => (
            <Box
              key={vendor.id}
              className="card flex items-center gap-4 cursor-pointer
                hover:border-blue-200 hover:shadow-md transition-all"
              onClick={() => navigate(`/admin/vendors/${vendor.id}`)}
            >
              {/* Status indicator */}
              <Box
                className="w-2 h-12 rounded-full flex-shrink-0"
                sx={{ bgcolor: `${STATUS_COLORS[vendor.status] ?? 'grey'}.main` }}
              />

              {/* Info */}
              <Box className="flex-1 min-w-0">
                <Box className="flex items-center gap-2 flex-wrap">
                  <Typography variant="body1" fontWeight={700}>
                    {vendor.businessName}
                  </Typography>
                  <Chip
                    label={vendor.status}
                    color={STATUS_COLORS[vendor.status] ?? 'default'}
                    size="small"
                    sx={{ fontWeight: 600, fontSize: '0.65rem', height: 20 }}
                  />
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {vendor.email}
                  {vendor.slug && ` · /book/${vendor.slug}`}
                </Typography>
              </Box>

              {/* Actions */}
              <Box
                className="flex items-center gap-2 flex-shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {vendor.status === 'PENDING' && (
                  <>
                    <Button
                      size="small" variant="contained" color="success"
                      startIcon={<CheckIcon />}
                      onClick={() => approveMutation.mutate({ id: vendor.id, approved: true })}
                      disabled={approveMutation.isPending}
                      sx={{ borderRadius: 2 }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="small" variant="outlined" color="error"
                      startIcon={<CloseIcon />}
                      onClick={() => setRejectDialog(vendor)}
                      sx={{ borderRadius: 2 }}
                    >
                      Reject
                    </Button>
                  </>
                )}

                {vendor.status === 'ACTIVE' && (
                  <Button
                    size="small" variant="outlined" color="error"
                    startIcon={<PauseIcon />}
                    onClick={() => stopMutation.mutate(vendor.id)}
                    disabled={stopMutation.isPending}
                    sx={{ borderRadius: 2 }}
                  >
                    Stop
                  </Button>
                )}

                {vendor.status === 'STOPPED' && (
                  <Button
                    size="small" variant="outlined" color="success"
                    startIcon={<PlayArrowIcon />}
                    onClick={() => startMutation.mutate(vendor.id)}
                    disabled={startMutation.isPending}
                    sx={{ borderRadius: 2 }}
                  >
                    Restart
                  </Button>
                )}

                <Button
                  size="small" variant="text"
                  endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                  onClick={() => navigate(`/admin/vendors/${vendor.id}`)}
                  sx={{ borderRadius: 2 }}
                >
                  Details
                </Button>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* Reject dialog */}
      <Dialog
        open={Boolean(rejectDialog)}
        onClose={() => setRejectDialog(null)}
        PaperProps={{ sx: { borderRadius: 3, width: '100%', maxWidth: 420 } }}
      >
        <DialogTitle fontFamily="Clash Display">Reject Vendor</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Rejecting registration for <strong>{rejectDialog?.businessName}</strong>.
            Provide a reason so the vendor understands why.
          </Typography>
          <TextField
            label="Rejection Reason" fullWidth multiline rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g. Incomplete business information provided."
            autoFocus
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button variant="outlined" onClick={() => setRejectDialog(null)}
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
              : 'Reject Vendor'
            }
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
