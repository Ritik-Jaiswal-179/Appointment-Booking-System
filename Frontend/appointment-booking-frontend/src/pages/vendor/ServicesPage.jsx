import { useState } from 'react'
import {
  Box, Typography, Button, Card, CardContent, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Switch, FormControlLabel, Chip, Tooltip, CircularProgress
} from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import AddIcon       from '@mui/icons-material/Add'
import EditIcon      from '@mui/icons-material/Edit'
import DeleteIcon    from '@mui/icons-material/Delete'
import RestoreIcon   from '@mui/icons-material/Restore'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import {
  getVendorServices, createService, updateService,
  deleteService, reactivateService
} from '../../api/vendorApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const schema = z.object({
  name:        z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  price:       z.coerce.number().min(0, 'Price must be positive'),
  durationMinutes:    z.coerce.number().min(5, 'Duration must be at least 5 min'),
  maxCapacity: z.coerce.number().min(1).default(1),
})

function ServiceFormDialog({ open, onClose, editingService }) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(editingService)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    values: editingService ?? { maxCapacity: 1 },
  })

  const mutation = useMutation({
    mutationFn: (data) => isEdit
      ? updateService(editingService.id, data)
      : createService(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Service updated' : 'Service created')
      queryClient.invalidateQueries({ queryKey: ['vendor-services-manage'] })
      onClose()
      reset()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save service'),
  })

  return (
    <Dialog open={open} onClose={onClose}
      PaperProps={{ sx: { borderRadius: 3, width: '100%', maxWidth: 480 } }}>
      <DialogTitle fontFamily="Clash Display">
        {isEdit ? 'Edit Service' : 'Add New Service'}
      </DialogTitle>
      <DialogContent>
        <Box
          component="form"
          id="service-form"
          onSubmit={handleSubmit((d) => mutation.mutate(d))}
          className="flex flex-col gap-4 pt-2"
          noValidate
        >
          <TextField label="Service Name" fullWidth autoFocus
            {...register('name')} error={Boolean(errors.name)}
            helperText={errors.name?.message} />

          <TextField label="Description (optional)" fullWidth multiline rows={2}
            {...register('description')} />

          <Box className="grid grid-cols-2 gap-4">
            <TextField label="Price (₹)" type="number" fullWidth
              {...register('price')} error={Boolean(errors.price)}
              helperText={errors.price?.message} />

            <TextField label="Duration (min)" type="number" fullWidth
              {...register('durationMinutes')} error={Boolean(errors.durationMinutes)}
              helperText={errors.durationMinutes?.message} />
          </Box>

          {/* <TextField label="Max Capacity" type="number" fullWidth
            {...register('maxCapacity')} error={Boolean(errors.maxCapacity)}
            helperText={errors.maxCapacity?.message || 'Simultaneous bookings allowed'} /> */}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button variant="outlined" onClick={onClose} sx={{ borderRadius: 2 }}>Cancel</Button>
        <Button
          type="submit" form="service-form" variant="contained"
          disabled={mutation.isPending} sx={{ borderRadius: 2 }}
        >
          {mutation.isPending
            ? <CircularProgress size={16} color="inherit" />
            : isEdit ? 'Save Changes' : 'Add Service'
          }
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function ServicesPage() {
  const queryClient = useQueryClient()
  const [dialogOpen,      setDialogOpen]      = useState(false)
  const [editingService,  setEditingService]  = useState(null)
  const [showInactive,    setShowInactive]    = useState(false)

  const { data: services, isLoading } = useQuery({
    queryKey: ['vendor-services-manage'],
    queryFn:  getVendorServices,
    staleTime: 60_000,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['vendor-services-manage'] })

  const deleteMutation = useMutation({
    mutationFn: deleteService,
    onSuccess: () => { toast.success('Service deactivated'); invalidate() },
    onError:   () => toast.error('Failed to deactivate service'),
  })

  const reactivateMutation = useMutation({
    mutationFn: reactivateService,
    onSuccess: () => { toast.success('Service reactivated'); invalidate() },
    onError:   () => toast.error('Failed to reactivate service'),
  })

  const openEdit = (service) => {
    setEditingService(service)
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditingService(null)
  }

  const filtered = services?.filter(s => showInactive ? true : s.active !== false)

  return (
    <Box>
      {/* Header */}
      <Box className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <Box>
          <Typography variant="h4" fontFamily="Clash Display" fontWeight={700}>
            Services
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your service catalog
          </Typography>
        </Box>
        <Box className="flex items-center gap-3">
          <FormControlLabel
            control={<Switch checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} size="small" />}
            label={<Typography variant="body2">Show inactive</Typography>}
          />
          <Button
            variant="contained" startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)}
            sx={{ borderRadius: 2 }}
          >
            Add Service
          </Button>
        </Box>
      </Box>

      {/* Services grid */}
      {isLoading ? (
        <LoadingSpinner message="Loading services..." />
      ) : filtered?.length === 0 ? (
        <Box className="flex flex-col items-center justify-center py-20 gap-4 text-slate-400">
          <Typography variant="h6">No services yet</Typography>
          <Button variant="contained" startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)} sx={{ borderRadius: 2 }}>
            Add your first service
          </Button>
        </Box>
      ) : (
        <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered?.map((service) => (
            <Card
              key={service.id}
              sx={{ opacity: service.active === false ? 0.6 : 1 }}
            >
              <CardContent>
                <Box className="flex items-start justify-between mb-2">
                  <Box className="flex-1 min-w-0 pr-2">
                    <Typography variant="subtitle1" fontWeight={700} fontFamily="Clash Display" noWrap>
                      {service.name}
                    </Typography>
                    {service.description && (
                      <Typography variant="body2" color="text.secondary"
                        className="mt-1 line-clamp-2" sx={{
                          display: '-webkit-box', WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical', overflow: 'hidden',
                        }}>
                        {service.description}
                      </Typography>
                    )}
                  </Box>
                  {service.active === false && (
                    <Chip label="Inactive" size="small" color="default"
                      sx={{ fontSize: '0.65rem', height: 20 }} />
                  )}
                </Box>

                <Box className="flex items-center justify-between mt-4">
                  <Box className="flex items-center gap-3">
                    <Box className="flex items-center gap-1 text-slate-500">
                      <AccessTimeIcon sx={{ fontSize: 15 }} />
                      <Typography variant="caption" fontWeight={500}>
                        {service.durationMinutes} min
                      </Typography>
                    </Box>
                    {service.maxCapacity > 1 && (
                      <Typography variant="caption" color="text.secondary">
                        ×{service.maxCapacity}
                      </Typography>
                    )}
                  </Box>
                  <Typography variant="subtitle2" color="primary.main" fontWeight={700}>
                    ₹{parseFloat(service.price).toFixed(0)}
                  </Typography>
                </Box>

                <Box className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                  {service.active === false ? (
                    <Tooltip title="Reactivate">
                      <IconButton size="small" color="success"
                        onClick={() => reactivateMutation.mutate(service.id)}>
                        <RestoreIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <>
                      <Tooltip title="Edit">
                        <IconButton size="small" color="primary" onClick={() => openEdit(service)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Deactivate">
                        <IconButton size="small" color="error"
                          onClick={() => deleteMutation.mutate(service.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <ServiceFormDialog
        open={dialogOpen}
        onClose={closeDialog}
        editingService={editingService}
      />
    </Box>
  )
}
