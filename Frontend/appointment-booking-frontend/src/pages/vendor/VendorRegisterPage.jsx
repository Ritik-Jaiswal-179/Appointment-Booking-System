import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  InputAdornment,
  Paper,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import PersonIcon      from '@mui/icons-material/Person'
import EmailIcon       from '@mui/icons-material/Email'
import LockIcon        from '@mui/icons-material/Lock'
import PhoneIcon       from '@mui/icons-material/Phone'
import StorefrontIcon  from '@mui/icons-material/Storefront'
import LocationOnIcon  from '@mui/icons-material/LocationOn'
import DescriptionIcon from '@mui/icons-material/Description'
import { vendorRegister } from '../../api/vendorApi'

const schema = z
  .object({
    // Vendor (personal) details
    fullName:        z.string().min(2, 'Full name must be at least 2 characters'),
    email:           z.string().email('Enter a valid email address'),
    password:        z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    phone:           z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number').or(z.literal('')),

    // Business details
    businessName:    z.string().min(2, 'Business name is required'),
    businessAddress: z.string().min(5, 'Enter the full business address').max(255),
    businessPhone:   z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit business phone').or(z.literal('')),
    businessEmail:   z.string().email('Enter a valid business email').or(z.literal('')),
    description:     z.string().min(10, 'Describe your business in at least 10 characters').max(500),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

function SectionLabel({ step, icon, title, subtitle }) {
  return (
    <Box className="flex items-center gap-3 mb-6">
      <Box className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        sx={{ bgcolor: 'primary.main' }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" sx={{
          bgcolor: 'primary.50', color: 'primary.main', fontWeight: 700,
          px: 1.5, py: 0.25, borderRadius: 99, fontSize: '0.65rem', letterSpacing: 0.5,
        }}>
          STEP {step} OF 2
        </Typography>
        <Typography variant="h6" fontFamily="Clash Display" fontWeight={700} mt={0.25}>
          {title}
        </Typography>
        <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
      </Box>
    </Box>
  )
}

export default function VendorRegisterPage() {
  const navigate = useNavigate()

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: ({ confirmPassword, ...payload }) => vendorRegister(payload),
    onSuccess: () => {
      toast.success('Registration submitted! Our admin team will review and activate your account.', { duration: 5000 })
      navigate('/vendor/login')
    },
  })

  const descLen = (watch('description') ?? '').length

  return (
    <Box className="min-h-screen px-4 py-12"
      sx={{ background: 'linear-gradient(160deg, #eff6ff 0%, #f8fafc 55%)' }}>
      <Box className="max-w-2xl mx-auto">

        {/* Brand */}
        <Box className="text-center mb-8">
          <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} color="primary.main">
            BookEase
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Vendor Registration
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid #e2e8f0', p: { xs: 3, md: 5 } }}>
          <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={0.5}>
            Create your account
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={5}>
            Complete both sections below. Your account will be activated after admin review — usually within 24 hours.
          </Typography>

          {mutation.isError && (
            <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
              {mutation.error?.response?.data?.message || 'Registration failed. Please check your details and try again.'}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>

            {/* ── SECTION 1: VENDOR DETAILS ────────────────────── */}
            <SectionLabel
              step={1}
              icon={<PersonIcon sx={{ color: 'white', fontSize: 20 }} />}
              title="Vendor Details"
              subtitle="Your personal login credentials and contact information"
            />

            <TextField
              label="Full Name *" placeholder="e.g. Ravi Kumar"
              fullWidth autoFocus sx={{ mb: 3 }}
              {...register('fullName')}
              error={Boolean(errors.fullName)} helperText={errors.fullName?.message}
              InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
            />

            <TextField
              label="Personal Email *" type="email" placeholder="e.g. ravi@gmail.com"
              fullWidth sx={{ mb: 3 }}
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message || 'Used to log in to your vendor account'}
              InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
            />

            <TextField
              label="Personal Phone Number" placeholder="10-digit mobile number"
              fullWidth sx={{ mb: 3 }} inputProps={{ maxLength: 10 }}
              {...register('phone')}
              error={Boolean(errors.phone)}
              helperText={errors.phone?.message || 'Optional — your personal contact number'}
              InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
            />

            <Box className="grid grid-cols-1 sm:grid-cols-2 gap-4" sx={{ mb: 3 }}>
              <TextField
                label="Password *" type="password" fullWidth
                {...register('password')}
                error={Boolean(errors.password)}
                helperText={errors.password?.message || 'Minimum 8 characters'}
                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
              />
              <TextField
                label="Confirm Password *" type="password" fullWidth
                {...register('confirmPassword')}
                error={Boolean(errors.confirmPassword)} helperText={errors.confirmPassword?.message}
                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
              />
            </Box>

            {/* ── DIVIDER ──────────────────────────────────────── */}
            <Divider sx={{ my: 4 }}>
              <Typography variant="caption" color="text.disabled" fontWeight={600}>
                BUSINESS INFORMATION
              </Typography>
            </Divider>

            {/* ── SECTION 2: BUSINESS DETAILS ─────────────────── */}
            <SectionLabel
              step={2}
              icon={<StorefrontIcon sx={{ color: 'white', fontSize: 20 }} />}
              title="Business Details"
              subtitle="Details shown to customers on your public booking page"
            />

            <TextField
              label="Business Name *" placeholder="e.g. Ravi's Hair Studio"
              fullWidth sx={{ mb: 3 }}
              {...register('businessName')}
              error={Boolean(errors.businessName)}
              helperText={errors.businessName?.message || 'Your booking page URL is auto-generated from this name'}
              InputProps={{ startAdornment: <InputAdornment position="start"><StorefrontIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
            />

            <TextField
              label="Business Address *"
              placeholder="e.g. 12, MG Road, Bangalore, Karnataka 560001"
              fullWidth multiline rows={2} sx={{ mb: 3 }}
              {...register('businessAddress')}
              error={Boolean(errors.businessAddress)}
              helperText={errors.businessAddress?.message || 'Full address — shown to customers on your booking page'}
              InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}><LocationOnIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
            />

            <Box className="grid grid-cols-1 sm:grid-cols-2 gap-4" sx={{ mb: 3 }}>
              <TextField
                label="Business Phone Number" placeholder="Customer-facing number"
                fullWidth inputProps={{ maxLength: 10 }}
                {...register('businessPhone')}
                error={Boolean(errors.businessPhone)}
                helperText={errors.businessPhone?.message || 'Shown to customers for support'}
                InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
              />
              <TextField
                label="Business Email" type="email" placeholder="e.g. info@ravistudio.com"
                fullWidth
                {...register('businessEmail')}
                error={Boolean(errors.businessEmail)}
                helperText={errors.businessEmail?.message || 'Shown to customers for support'}
                InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
              />
            </Box>

            <TextField
              label="Business Description *"
              placeholder="Describe your business — services offered, experience, specialties, what makes you stand out..."
              fullWidth multiline rows={4} sx={{ mb: 4 }}
              {...register('description')}
              error={Boolean(errors.description)}
              helperText={errors.description?.message || `${descLen}/500 characters · Displayed on your public booking page`}
              inputProps={{ maxLength: 500 }}
              InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}><DescriptionIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
            />

            {/* What happens next */}
            <Box className="rounded-2xl p-4 mb-5" sx={{ bgcolor: '#fffbeb', border: '1px solid #fde68a' }}>
              <Typography variant="body2" color="text.secondary" lineHeight={1.8}>
                <strong>⏳ What happens after you submit?</strong><br />
                Our admin team will review your details. Once approved, you'll receive an SMS and email
                notification to start setting up your services and schedule. This usually takes up to 24 hours.
              </Typography>
            </Box>

            <Button
              type="submit" variant="contained" size="large" fullWidth
              disabled={mutation.isPending} sx={{ borderRadius: 2, py: 1.6 }}
            >
              {mutation.isPending
                ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1.5 }} /> Submitting Registration...</>
                : 'Submit Registration'
              }
            </Button>
          </Box>

          <Divider sx={{ my: 4 }} />

          <Typography variant="body2" color="text.secondary" textAlign="center">
            Already have an account?{' '}
            <Link to="/vendor/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
              Sign in →
            </Link>
          </Typography>
        </Paper>
      </Box>
    </Box>
  )
}


// import { Box, Typography, TextField, Button, Alert, CircularProgress, MenuItem } from '@mui/material'
// import { useForm } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { z } from 'zod'
// import { useMutation } from '@tanstack/react-query'
// import { useNavigate, Link } from 'react-router-dom'
// import toast from 'react-hot-toast'
// import { vendorRegister } from '../../api/vendorApi'

// const schema = z.object({
//   businessName: z.string().min(2, 'Business name is required'),
//   email: z.string().email('Enter a valid email'),
//   phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit number'),
//   password: z.string().min(8, 'Password must be at least 8 characters'),
//   slug: z.string()
//     .min(3, 'Slug must be at least 3 characters')
//     .regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers and hyphens'),
//   slotMode: z.enum(['FIXED', 'FLEXIBLE']),
//   slotDuration: z.coerce.number().min(5).max(240),
// })

// export default function VendorRegisterPage() {
//   const navigate = useNavigate()

//   const { register, handleSubmit, formState: { errors } } = useForm({
//     resolver: zodResolver(schema),
//     defaultValues: { slotMode: 'FIXED', slotDuration: 30 },
//   })

//   const mutation = useMutation({
//     mutationFn: vendorRegister,
//     onSuccess: () => {
//       toast.success('Registration submitted! Our team will review and approve your account.')
//       navigate('/vendor/login')
//     },
//   })

//   return (
//     <Box
//       className="min-h-screen flex items-center justify-center px-4 py-12"
//       sx={{ background: 'linear-gradient(160deg, #f0f7ff 0%, #f8fafc 60%)' }}
//     >
//       <Box className="w-full max-w-lg">
//         <Box className="text-center mb-8">
//           <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} color="primary.main">
//             BookEase
//           </Typography>
//           <Typography variant="body2" color="text.secondary" mt={1}>
//             Register your business
//           </Typography>
//         </Box>

//         <Box className="card">
//           <Typography variant="h5" fontFamily="Clash Display" fontWeight={700} mb={1}>
//             Create Vendor Account
//           </Typography>
//           <Typography variant="body2" color="text.secondary" mb={4}>
//             Fill in your business details. Your account will be reviewed before activation.
//           </Typography>

//           {mutation.isError && (
//             <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
//               {mutation.error?.response?.data?.message || 'Registration failed. Please try again.'}
//             </Alert>
//           )}

//           <Box
//             component="form"
//             onSubmit={handleSubmit((d) => mutation.mutate(d))}
//             className="flex flex-col gap-4"
//             noValidate
//           >
//             <TextField
//               label="Business Name"
//               fullWidth
//               autoFocus
//               {...register('businessName')}
//               error={Boolean(errors.businessName)}
//               helperText={errors.businessName?.message} />

//             <TextField
//               label="Email Address"
//               type="email"
//               fullWidth
//               {...register('email')}
//               error={Boolean(errors.email)}
//               helperText={errors.email?.message} />

//             <TextField
//               label="Phone Number"
//               fullWidth
//               inputProps={{ maxLength: 10 }}
//               {...register('phone')}
//               error={Boolean(errors.phone)}
//               helperText={errors.phone?.message} />

//             <TextField label="Password" type="password" fullWidth
//               {...register('password')} error={Boolean(errors.password)}
//               helperText={errors.password?.message} />

//             <TextField
//               label="Booking URL Slug"
//               fullWidth
//               {...register('slug')}
//               error={Boolean(errors.slug)}
//               helperText={errors.slug?.message || 'Customers book via: bookease.com/book/your-slug'}
//               InputProps={{
//                 startAdornment: (
//                   <Typography variant="body2" color="text.disabled" sx={{ mr: 0.5 }}>
//                     /book/
//                   </Typography>
//                 ),
//               }}
//             />

//             <Box className="grid grid-cols-2 gap-4">
//               <TextField
//                 select
//                 label="Slot Mode"
//                 fullWidth
//                 defaultValue="FIXED"
//                 {...register('slotMode')}
//                 error={Boolean(errors.slotMode)}
//                 helperText={errors.slotMode?.message}
//               >
//                 <MenuItem value="FIXED">Fixed Slots</MenuItem>
//                 <MenuItem value="FLEXIBLE">Flexible</MenuItem>
//               </TextField>

//               <TextField
//                 label="Slot Duration (min)"
//                 type="number"
//                 fullWidth
//                 {...register('slotDuration')}
//                 error={Boolean(errors.slotDuration)}
//                 helperText={errors.slotDuration?.message}
//               />
//             </Box>

//             <Button
//               type="submit" variant="contained" size="large" fullWidth
//               disabled={mutation.isPending}
//               sx={{ borderRadius: 2, py: 1.5, mt: 1 }}
//             >
//               {mutation.isPending
//                 ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> Submitting...</>
//                 : 'Submit Registration'
//               }
//             </Button>
//           </Box>

//           <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
//             Already registered?{' '}
//             <Link to="/vendor/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
//               Sign in →
//             </Link>
//           </Typography>
//         </Box>
//       </Box>
//     </Box>
//   )
// }
