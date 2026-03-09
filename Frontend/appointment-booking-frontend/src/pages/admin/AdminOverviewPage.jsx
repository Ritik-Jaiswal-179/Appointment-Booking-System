import { Box, Typography, Card, CardContent, Chip, Skeleton } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getVendors } from '../../api/adminApi'
import StoreIcon         from '@mui/icons-material/Store'
import CheckCircleIcon   from '@mui/icons-material/CheckCircle'
import PendingActionsIcon from '@mui/icons-material/PendingActions'
import BlockIcon         from '@mui/icons-material/Block'
import ArrowForwardIcon  from '@mui/icons-material/ArrowForward'

const STATUS_META = {
  PENDING:  { color: 'warning', label: 'Pending Review' },
  APPROVED: { color: 'info',    label: 'Approved' },
  ACTIVE:   { color: 'success', label: 'Active' },
  STOPPED:  { color: 'error',   label: 'Stopped' },
  REJECTED: { color: 'default', label: 'Rejected' },
}

function StatCard({ label, value, icon, bg, onClick }) {
  return (
    <Card
      onClick={onClick}
      sx={{ cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { transform: 'translateY(-2px)', transition: 'transform 0.2s' } : {} }}
    >
      <CardContent>
        <Box className="flex items-start justify-between">
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {label.toUpperCase()}
            </Typography>
            <Typography variant="h3" fontFamily="Clash Display" fontWeight={700} mt={0.5}>
              {value ?? <Skeleton width={48} />}
            </Typography>
          </Box>
          <Box className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bg}`}>
            {icon}
          </Box>
        </Box>
        {onClick && (
          <Box className="flex items-center gap-1 mt-3">
            <Typography variant="caption" color="primary.main" fontWeight={600}>
              View all
            </Typography>
            <ArrowForwardIcon sx={{ fontSize: 14, color: 'primary.main' }} />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default function AdminOverviewPage() {
  const navigate = useNavigate()

  const { data: allVendors, isLoading } = useQuery({
    queryKey: ['admin-all-vendors'],
    queryFn:  () => getVendors({}),
    staleTime: 30_000,
  })

  const counts = {
    total:    allVendors?.length ?? 0,
    active:   allVendors?.filter(v => v.status === 'ACTIVE').length   ?? 0,
    pending:  allVendors?.filter(v => v.status === 'PENDING').length  ?? 0,
    stopped:  allVendors?.filter(v => v.status === 'STOPPED').length  ?? 0,
    rejected: allVendors?.filter(v => v.status === 'REJECTED').length ?? 0,
  }

  // Recent vendors — last 5
  const recent = allVendors
    ?.slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <Box>
      <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mb={1}>
        Platform Overview
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={6}>
        All vendors across the BookEase platform
      </Typography>

      {/* Stat cards */}
      <Box className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Vendors"
          value={isLoading ? null : counts.total}
          icon={<StoreIcon sx={{ color: 'white', fontSize: 22 }} />}
          bg="bg-blue-500"
          onClick={() => navigate('/admin/vendors')}
        />
        <StatCard
          label="Active"
          value={isLoading ? null : counts.active}
          icon={<CheckCircleIcon sx={{ color: 'white', fontSize: 22 }} />}
          bg="bg-green-500"
          onClick={() => navigate('/admin/vendors?status=ACTIVE')}
        />
        <StatCard
          label="Pending Review"
          value={isLoading ? null : counts.pending}
          icon={<PendingActionsIcon sx={{ color: 'white', fontSize: 22 }} />}
          bg="bg-amber-500"
          onClick={() => navigate('/admin/vendors/pending')}
        />
        <StatCard
          label="Stopped"
          value={isLoading ? null : counts.stopped}
          icon={<BlockIcon sx={{ color: 'white', fontSize: 22 }} />}
          bg="bg-red-400"
          onClick={() => navigate('/admin/vendors?status=STOPPED')}
        />
      </Box>

      {/* Recent registrations */}
      <Card>
        <CardContent>
          <Box className="flex items-center justify-between mb-4">
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={600}>
              Recent Registrations
            </Typography>
            <Typography
              variant="body2" color="primary.main" fontWeight={600}
              className="cursor-pointer hover:underline"
              onClick={() => navigate('/admin/vendors')}
            >
              View All →
            </Typography>
          </Box>

          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height={56} sx={{ mb: 1, borderRadius: 2 }} />
            ))
          ) : recent?.length === 0 ? (
            <Typography variant="body2" color="text.disabled" className="py-8 text-center">
              No vendors registered yet
            </Typography>
          ) : (
            <Box className="flex flex-col gap-2">
              {recent?.map((vendor) => (
                <Box
                  key={vendor.id}
                  onClick={() => navigate(`/admin/vendors/${vendor.id}`)}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-100
                    hover:border-blue-200 hover:bg-blue-50/30 cursor-pointer transition-all"
                >
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {vendor.businessName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {vendor.email}
                    </Typography>
                  </Box>
                  <Box className="flex items-center gap-2">
                    <Chip
                      label={STATUS_META[vendor.status]?.label ?? vendor.status}
                      color={STATUS_META[vendor.status]?.color ?? 'default'}
                      size="small"
                      sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
