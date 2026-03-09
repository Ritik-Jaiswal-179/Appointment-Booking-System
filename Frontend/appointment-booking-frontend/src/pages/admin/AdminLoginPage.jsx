import { Box, Typography, TextField, Button, Alert, CircularProgress } from '@mui/material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { adminLogin } from '../../api/adminApi'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'

const schema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export default function AdminLoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: adminLogin,
    onSuccess: (data) => {
      login(data.token, { ...data.admin, role: 'ADMIN' })
      navigate('/admin/dashboard')
    },
  })

  return (
    <Box
      className="min-h-screen flex items-center justify-center px-4"
      sx={{ background: 'linear-gradient(160deg, #0f172a 0%, #1e293b 100%)' }}
    >
      <Box className="w-full max-w-md">
        {/* Brand */}
        <Box className="text-center mb-8">
          <Box className="inline-flex items-center justify-center w-16 h-16
            rounded-2xl bg-white/10 backdrop-blur mb-4">
            <AdminPanelSettingsIcon sx={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} color="white">
            BookEase Admin
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }} mt={1}>
            Super Admin Portal
          </Typography>
        </Box>

        <Box
          className="rounded-3xl p-8"
          sx={{ bgcolor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(20px)' }}
        >
          <Typography variant="h5" fontFamily="Clash Display" fontWeight={700}
            color="white" mb={1}>
            Sign In
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }} mb={4}>
            Access the admin control panel
          </Typography>

          {mutation.isError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {mutation.error?.response?.data?.message || 'Invalid credentials.'}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit((d) => mutation.mutate(d))}
            className="flex flex-col gap-4"
            noValidate
          >
            <TextField
              label="Email Address" type="email" autoFocus fullWidth
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.07)',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
                '& .MuiOutlinedInput-input': { color: 'white' },
                '& .MuiFormHelperText-root': { color: '#f87171' },
              }}
            />
            <TextField
              label="Password" type="password" fullWidth
              {...register('password')}
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.07)',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
                '& .MuiOutlinedInput-input': { color: 'white' },
                '& .MuiFormHelperText-root': { color: '#f87171' },
              }}
            />
            <Button
              type="submit" variant="contained" size="large" fullWidth
              disabled={mutation.isPending}
              sx={{ borderRadius: 2, py: 1.5, mt: 1,
                background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}
            >
              {mutation.isPending
                ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> Signing in...</>
                : 'Sign In to Admin Panel'
              }
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
