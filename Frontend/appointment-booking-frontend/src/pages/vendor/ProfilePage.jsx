import { useState } from 'react'
import {
  Box, Typography, TextField, Button, Card, CardContent,
  Divider, CircularProgress, Alert, Chip, IconButton
} from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon    from '@mui/icons-material/Add'
import dayjs from 'dayjs'
import {
  getVendorProfile, updateVendorProfile,
  getBlackoutDates, addBlackoutDate, deleteBlackoutDate,
  updateWorkingHours
} from '../../api/vendorApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const profileSchema = z.object({
  businessName:    z.string().min(2),
  businessAddress: z.string().optional(),
  businessPhone:   z.string().optional(),
  description:     z.string().optional(),
  slotDuration:    z.coerce.number().min(5).max(240),
  reminderMinutes: z.coerce.number().min(0),
})

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const DAY_SHORT = { MONDAY:'Mon', TUESDAY:'Tue', WEDNESDAY:'Wed', THURSDAY:'Thu',
                    FRIDAY:'Fri', SATURDAY:'Sat', SUNDAY:'Sun' }

export default function ProfilePage() {
  const queryClient = useQueryClient()
  const [blackoutDate, setBlackoutDate] = useState('')

  const { data: profile, isLoading } = useQuery({
    queryKey: ['vendor-profile'],
    queryFn:  getVendorProfile,
    staleTime: 5 * 60 * 1000,
  })

  const { data: blackoutDates } = useQuery({
    queryKey: ['blackout-dates'],
    queryFn:  getBlackoutDates,
    staleTime: 60_000,
  })

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(profileSchema),
    values: profile,
  })

  const profileMutation = useMutation({
    mutationFn: updateVendorProfile,
    onSuccess: () => {
      toast.success('Profile updated')
      queryClient.invalidateQueries({ queryKey: ['vendor-profile'] })
    },
    onError: () => toast.error('Failed to update profile'),
  })

  const addBlackout = useMutation({
    mutationFn: () => addBlackoutDate({ blackoutDate: blackoutDate, reason: "" }),
    onSuccess: () => {
      toast.success('Blackout date added')
      setBlackoutDate('')
      queryClient.invalidateQueries({ queryKey: ['blackout-dates'] })
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add date'),
  })

  const removeBlackout = useMutation({
    mutationFn: deleteBlackoutDate,
    onSuccess: () => {
      toast.success('Date removed')
      queryClient.invalidateQueries({ queryKey: ['blackout-dates'] })
    },
  })

  if (isLoading) return <LoadingSpinner message="Loading profile..." />

  return (
    <Box>
      <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mb={2}>
        Profile & Settings
      </Typography>

      {/* Status notice */}
      {profile?.status !== 'ACTIVE' && (
        <Alert severity="warning" sx={{ mb: 4, borderRadius: 2 }}>
          Your account status is <strong>{profile?.status}</strong>. 
          {profile?.status === 'PENDING' && ' Your registration is under review.'}
          {profile?.status === 'STOPPED' && ' Contact support to reactivate.'}
        </Alert>
      )}

      <Box className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Business profile */}
        <Card>
          <CardContent>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
              Business Details
            </Typography>

            <Box
              component="form"
              onSubmit={handleSubmit((d) => profileMutation.mutate(d))}
              className="flex flex-col gap-4"
              noValidate
            >
              <TextField label="Business Name" fullWidth
                {...register('businessName')} error={Boolean(errors.businessName)}
                helperText={errors.businessName?.message} />

              <TextField label="Address" fullWidth multiline rows={2}
                {...register('businessAddress')} />

              <TextField label="Business Phone" fullWidth
                {...register('businessPhone')} />

              <TextField label="Description" fullWidth multiline rows={3}
                {...register('description')}
                helperText="Shown to customers on your booking page" />

              <Box className="grid grid-cols-2 gap-4">
                <TextField label="Slot Duration (min)" type="number" fullWidth
                  {...register('slotDuration')}
                  error={Boolean(errors.slotDuration)}
                  helperText={errors.slotDuration?.message} />

                <TextField label="Reminder Before (min)" type="number" fullWidth
                  {...register('reminderMinutes')}
                  helperText="Minutes before appointment to send reminder" />
              </Box>

              <Button
                type="submit" variant="contained"
                disabled={!isDirty || profileMutation.isPending}
                sx={{ borderRadius: 2, alignSelf: 'flex-start' }}
              >
                {profileMutation.isPending
                  ? <CircularProgress size={16} color="inherit" />
                  : 'Save Changes'
                }
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Right column */}
        <Box className="flex flex-col gap-6">
          {/* Working hours */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={1}>
                Working Hours
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Set your open/close times per day. Closed days won't show any slots.
              </Typography>

              {profile?.workingHours?.length > 0 ? (
                <Box className="flex flex-col gap-2">
                  {DAYS.map((day) => {
                    const wh = profile.workingHours?.find(h => h.dayOfWeek === day)
                    return (
                      <Box key={day} className="flex items-center justify-between py-1.5">
                        <Typography variant="body2" fontWeight={500} className="w-12">
                          {DAY_SHORT[day]}
                        </Typography>
                        {wh ? (
                          <Typography variant="body2" color="text.secondary">
                            {wh.openTime?.slice(0, 5)} – {wh.closeTime?.slice(0, 5)}
                          </Typography>
                        ) : (
                          <Chip label="Closed" size="small" color="default"
                            sx={{ fontSize: '0.65rem', height: 20 }} />
                        )}
                      </Box>
                    )
                  })}
                </Box>
              ) : (
                <Typography variant="body2" color="text.disabled">
                  No working hours configured yet.
                </Typography>
              )}

              <Button size="small" sx={{ mt: 2, borderRadius: 2 }} href="/vendor/working-hours">
                Edit Working Hours →
              </Button>
            </CardContent>
          </Card>

          {/* Blackout dates */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={1}>
                Blackout Dates
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Block specific dates when you're unavailable (holidays, leave, etc.)
              </Typography>

              <Box className="flex gap-2 mb-4">
                <TextField
                  type="date" size="small" fullWidth
                  value={blackoutDate}
                  onChange={(e) => setBlackoutDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: dayjs().format('YYYY-MM-DD') }}
                />
                <Button
                  variant="contained" size="small"
                  disabled={!blackoutDate || addBlackout.isPending}
                  onClick={() => addBlackout.mutate()}
                  sx={{ borderRadius: 2, whiteSpace: 'nowrap', minWidth: 80 }}
                >
                  <AddIcon fontSize="small" />
                </Button>
              </Box>

              <Box className="flex flex-wrap gap-2">
                {blackoutDates?.length === 0 && (
                  <Typography variant="body2" color="text.disabled">
                    No blackout dates set
                  </Typography>
                )}
                {blackoutDates?.map((bd) => (
                  <Chip
                    key={bd.id}
                    label={dayjs(bd.date).format('D MMM YYYY')}
                    onDelete={() => removeBlackout.mutate(bd.id)}
                    deleteIcon={<DeleteIcon />}
                    variant="outlined"
                    color="error"
                    size="small"
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}
