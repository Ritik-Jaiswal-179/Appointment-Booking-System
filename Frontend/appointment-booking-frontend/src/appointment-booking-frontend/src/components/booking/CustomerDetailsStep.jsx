import { Box, Typography, TextField, Button } from '@mui/material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useBooking } from '../../context/BookingContext'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email').or(z.literal('')).optional(),
})

export default function CustomerDetailsStep() {
  const { state, dispatch, nextStep, prevStep } = useBooking()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: state.customerDetails,
  })

  const onSubmit = (data) => {
    dispatch({ type: 'SET_CUSTOMER_DETAILS', payload: data })
    nextStep()
  }

  return (
    <Box>
      <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Your Details
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        We'll send your booking confirmation to these details. No account needed.
      </Typography>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <TextField
          label="Full Name"
          {...register('name')}
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          fullWidth
          autoFocus
        />

        <TextField
          label="Mobile Number"
          {...register('phone')}
          error={Boolean(errors.phone)}
          helperText={errors.phone?.message || 'Used to track/cancel your booking'}
          inputProps={{ maxLength: 10 }}
          fullWidth
        />

        <TextField
          label="Email Address (optional)"
          {...register('email')}
          error={Boolean(errors.email)}
          helperText={errors.email?.message || 'For email confirmation'}
          type="email"
          fullWidth
        />

        <Box className="flex justify-between mt-2">
          <Button variant="outlined" onClick={prevStep} sx={{ borderRadius: 2 }}>
            ← Back
          </Button>
          <Button type="submit" variant="contained" sx={{ borderRadius: 2 }}>
            Review Booking →
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
