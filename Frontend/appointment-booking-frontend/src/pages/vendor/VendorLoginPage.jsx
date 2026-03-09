import { Box, Typography, TextField, Button, Alert, CircularProgress, Divider } from '@mui/material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { vendorLogin } from '../../api/vendorApi'

const schema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export default function VendorLoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: vendorLogin,
    onSuccess: (data) => {
      login(data.token, { ...data.vendor, role: 'VENDOR' })
      navigate('/vendor/dashboard')
    },
  })

  return (
    <Box
      className="min-h-screen flex items-center justify-center px-4"
      sx={{ background: 'linear-gradient(160deg, #f0f7ff 0%, #f8fafc 60%)' }}
    >
      <Box className="w-full max-w-md">
        {/* Brand */}
        <Box className="text-center mb-8">
          <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} color="primary.main">
            BookEase
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            Vendor Portal
          </Typography>
        </Box>

        <Box className="card">
          <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Sign in to manage your bookings and schedule.
          </Typography>

          {mutation.isError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {mutation.error?.response?.data?.message || 'Invalid email or password.'}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit((d) => mutation.mutate(d))}
            className="flex flex-col gap-4"
            noValidate
          >
            <TextField
              label="Email Address"
              type="email"
              autoFocus
              fullWidth
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              {...register('password')}
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={mutation.isPending}
              sx={{ borderRadius: 2, py: 1.5, mt: 1 }}
            >
              {mutation.isPending
                ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> Signing in...</>
                : 'Sign In'
              }
            </Button>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="body2" color="text.secondary" textAlign="center">
            New vendor?{' '}
            <Link to="/vendor/register" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
              Register your business →
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
