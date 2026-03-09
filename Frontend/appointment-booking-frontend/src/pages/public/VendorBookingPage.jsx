import { Box, Typography, Avatar, Chip, Skeleton } from '@mui/material'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import PhoneIcon from '@mui/icons-material/Phone'
import { BookingProvider, useBooking } from '../../context/BookingContext'
import { getVendorBySlug, getVendorServices } from '../../api/publicApi'
import BookingStepIndicator from '../../components/booking/BookingStepIndicator'
import ServiceSelectionStep from '../../components/booking/ServiceSelectionStep'
import DateSlotStep from '../../components/booking/DateSlotStep'
import CustomerDetailsStep from '../../components/booking/CustomerDetailsStep'
import ConfirmationStep from '../../components/booking/ConfirmationStep'
import BookingSuccessStep from '../../components/booking/BookingSuccessStep'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorState from '../../components/common/ErrorState'

// ── Vendor header ──────────────────────────────────────────────────────────────

function VendorHeader({ vendor, isLoading }) {
  if (isLoading) {
    return (
      <Box className="flex items-center gap-4 mb-8">
        <Skeleton variant="circular" width={64} height={64} />
        <Box className="flex-1">
          <Skeleton width="50%" height={28} />
          <Skeleton width="35%" height={20} />
        </Box>
      </Box>
    )
  }

  return (
    <Box className="flex items-start gap-4 mb-8">
      <Avatar
        sx={{ width: 64, height: 64, fontSize: '1.5rem', bgcolor: 'primary.main' }}
      >
        {vendor?.businessName?.[0]}
      </Avatar>
      <Box className="flex-1">
        <Typography variant="h5" fontFamily="Clash Display" fontWeight={700}>
          {vendor?.businessName}
        </Typography>
        <Box className="flex flex-wrap gap-3 mt-1">
          {vendor?.businessAddress && (
            <Box className="flex items-center gap-1 text-slate-500">
              <LocationOnIcon sx={{ fontSize: 15 }} />
              <Typography variant="caption">{vendor.businessAddress}</Typography>
            </Box>
          )}
          {vendor?.businessPhone && (
            <Box className="flex items-center gap-1 text-slate-500">
              <PhoneIcon sx={{ fontSize: 15 }} />
              <Typography variant="caption">{vendor.businessPhone}</Typography>
            </Box>
          )}
        </Box>
        {vendor?.slotMode && (
          <Chip
            label={vendor.slotMode === 'FIXED' ? 'Fixed Slots' : 'Flexible Slots'}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ mt: 1, borderRadius: 1 }}
          />
        )}
      </Box>
    </Box>
  )
}

// ── Step renderer ──────────────────────────────────────────────────────────────

function BookingSteps({ slug, services, isServicesLoading }) {
  const { state } = useBooking()

  return (
    <>
      {state.step < 5 && <BookingStepIndicator currentStep={state.step} />}

      {state.step === 1 && (
        <ServiceSelectionStep services={services} isLoading={isServicesLoading} />
      )}
      {state.step === 2 && <DateSlotStep vendorSlug={slug} />}
      {state.step === 3 && <CustomerDetailsStep />}
      {state.step === 4 && <ConfirmationStep vendorSlug={slug} />}
      {state.step === 5 && <BookingSuccessStep />}
    </>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function VendorBookingPage() {
  const { slug } = useParams()

  const { data: vendor, isLoading: vendorLoading, isError: vendorError } = useQuery({
    queryKey: ['vendor', slug],
    queryFn: () => getVendorBySlug(slug),
    staleTime: 5 * 60 * 1000,
  })

  const { data: services, isLoading: servicesLoading } = useQuery({
    queryKey: ['vendor-services', slug],
    queryFn: () => getVendorServices(slug),
    enabled: Boolean(vendor),
    staleTime: 5 * 60 * 1000,
  })

  if (vendorError) {
    return (
      <Box className="page-container">
        <ErrorState message="This booking page could not be found. Please check the link and try again." />
      </Box>
    )
  }

  return (
    <Box
      className="min-h-screen"
      sx={{ background: 'linear-gradient(160deg, #f0f7ff 0%, #f8fafc 60%)' }}
    >
      <Box className="page-container max-w-2xl">
        {/* Brand nav */}
        <Box className="flex items-center justify-between mb-8 pt-2">
          <Typography
            variant="h6"
            fontFamily="Clash Display"
            fontWeight={700}
            color="primary.main"
          >
            BookEase
          </Typography>
          <Typography
            component="a"
            href="/track"
            variant="body2"
            color="text.secondary"
            sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
          >
            Track my booking →
          </Typography>
        </Box>

        {/* Vendor header */}
        <VendorHeader vendor={vendor} isLoading={vendorLoading} />

        {/* Booking card */}
        {vendorLoading ? (
          <LoadingSpinner message="Loading booking page..." />
        ) : (
          <Box className="card">
            <BookingProvider>
              <BookingSteps
                slug={slug}
                services={services}
                isServicesLoading={servicesLoading}
              />
            </BookingProvider>
          </Box>
        )}

        {/* Footer */}
        <Typography
          variant="caption"
          color="text.disabled"
          className="text-center block mt-6"
        >
          Powered by BookEase · No account needed to book
        </Typography>
      </Box>
    </Box>
  )
}
