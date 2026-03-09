import { useState } from 'react'
import {
  Box, Typography, Card, CardContent, Chip, Button,
  Skeleton, Select, MenuItem, FormControl, InputLabel
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import dayjs from 'dayjs'
import { getDashboard } from '../../api/vendorApi'
import BookingListItem from '../../components/vendor/BookingListItem'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import TrendingUpIcon   from '@mui/icons-material/TrendingUp'
import CheckCircleIcon  from '@mui/icons-material/CheckCircle'
import CancelIcon       from '@mui/icons-material/Cancel'
import EventBusyIcon    from '@mui/icons-material/EventBusy'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444']

const RANGES = [
  { label: 'This Month',  value: 'month' },
  { label: 'Last 7 Days', value: 'week' },
  { label: 'Today',       value: 'today' },
]

function getRangeDates(range) {
  const today = dayjs()
  switch (range) {
    case 'today': return { fromDate: today.format('YYYY-MM-DD'), toDate: today.format('YYYY-MM-DD') }
    case 'week':  return { fromDate: today.subtract(6, 'day').format('YYYY-MM-DD'), toDate: today.format('YYYY-MM-DD') }
    default:      return { fromDate: today.startOf('month').format('YYYY-MM-DD'), toDate: today.format('YYYY-MM-DD') }
  }
}

function StatCard({ label, value, icon, color, sub }) {
  return (
    <Card>
      <CardContent>
        <Box className="flex items-start justify-between">
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {label.toUpperCase()}
            </Typography>
            <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mt={0.5}>
              {value ?? <Skeleton width={60} />}
            </Typography>
            {sub && (
              <Typography variant="caption" color="text.secondary">{sub}</Typography>
            )}
          </Box>
          <Box className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const [range, setRange] = useState('month')
  const dates = getRangeDates(range)

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', dates],
    queryFn:  () => getDashboard(dates),
    staleTime: 60_000,
  })

  const today  = data?.today
  const period = data?.period

  // Build pie chart data from period stats
  const pieData = period ? [
    { name: 'Completed', value: period.completedBookings },
    { name: 'Confirmed', value: period.confirmedBookings },
    { name: 'Cancelled', value: period.cancelledBookings },
    { name: 'No Show',   value: period.noShowBookings },
  ].filter(d => d.value > 0) : []

  return (
    <Box>
      {/* Header */}
      <Box className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <Box>
          <Typography variant="h4" fontFamily="Clash Display" fontWeight={700}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {dayjs().format('dddd, D MMMM YYYY')}
          </Typography>
        </Box>

        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            sx={{ borderRadius: 2 }}
          >
            {RANGES.map(r => (
              <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Today's quick stats */}
      <Typography variant="overline" color="text.secondary" fontWeight={600}>
        Today
      </Typography>
      <Box className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2 mb-8">
        <StatCard
          label="Total Today"
          value={today?.totalBookings ?? '—'}
          icon={<CalendarTodayIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-blue-500"
        />
        <StatCard
          label="Confirmed"
          value={today?.confirmedBookings ?? '—'}
          icon={<TrendingUpIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-indigo-500"
        />
        <StatCard
          label="Completed"
          value={today?.completedBookings ?? '—'}
          icon={<CheckCircleIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-green-500"
        />
        <StatCard
          label="Revenue Today"
          value={today ? `₹${parseFloat(today.todayRevenue).toFixed(0)}` : '—'}
          icon={<TrendingUpIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-orange-500"
        />
      </Box>

      {/* Period stats */}
      <Typography variant="overline" color="text.secondary" fontWeight={600}>
        Period Overview
      </Typography>
      <Box className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2 mb-8">
        <StatCard
          label="Total Bookings"
          value={period?.totalBookings ?? '—'}
          icon={<CalendarTodayIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-blue-500"
        />
        <StatCard
          label="Total Revenue"
          value={period ? `₹${parseFloat(period.totalRevenue).toFixed(0)}` : '—'}
          icon={<TrendingUpIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-green-500"
          sub={period ? `${period.completionRate}% completion rate` : null}
        />
        <StatCard
          label="Cancelled"
          value={period?.cancelledBookings ?? '—'}
          icon={<CancelIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-red-400"
        />
        <StatCard
          label="No Shows"
          value={period?.noShowBookings ?? '—'}
          icon={<EventBusyIcon sx={{ color: 'white', fontSize: 20 }} />}
          color="bg-amber-500"
          sub={period ? `${period.noShowRate}% no-show rate` : null}
        />
      </Box>

      {/* Charts row */}
      <Box className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Daily bookings bar chart */}
        <Card sx={{ gridColumn: 'span 2' }}>
          <CardContent>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
              Daily Bookings
            </Typography>
            {isLoading ? (
              <Skeleton variant="rounded" height={200} />
            ) : data?.dailyBookings?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.dailyBookings.map(d => ({
                  date: dayjs(d.date).format('D MMM'),
                  count: d.count,
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} name="Bookings" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Box className="flex items-center justify-center h-48 text-slate-400">
                <Typography variant="body2">No booking data for this period</Typography>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Booking status pie */}
        <Card>
          <CardContent>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
              Status Breakdown
            </Typography>
            {isLoading ? (
              <Skeleton variant="circular" width={160} height={160} sx={{ mx: 'auto' }} />
            ) : pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconType="circle" iconSize={8}
                    formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Box className="flex items-center justify-center h-48 text-slate-400">
                <Typography variant="body2">No data</Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Top services + Today's bookings */}
      <Box className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top services */}
        <Card>
          <CardContent>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={600} mb={3}>
              Top Services
            </Typography>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} height={36} sx={{ mb: 1, borderRadius: 1 }} />
              ))
            ) : data?.topServices?.length > 0 ? (
              data.topServices.slice(0, 6).map((s, i) => (
                <Box key={i} className="flex items-center justify-between py-2
                  border-b border-slate-50 last:border-0">
                  <Box className="flex items-center gap-2">
                    <Typography variant="caption" className="w-5 h-5 bg-blue-100 text-blue-600
                      rounded-full flex items-center justify-center font-bold text-xs">
                      {i + 1}
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>{s.serviceName}</Typography>
                  </Box>
                  <Chip label={`${s.bookingCount} bookings`} size="small"
                    sx={{ bgcolor: 'primary.50', color: 'primary.main', fontWeight: 600, fontSize: '0.7rem' }} />
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.disabled">No data</Typography>
            )}
          </CardContent>
        </Card>

        {/* Today's bookings */}
        <Card sx={{ gridColumn: 'span 2' }}>
          <CardContent>
            <Box className="flex items-center justify-between mb-3">
              <Typography variant="h6" fontFamily="Clash Display" fontWeight={600}>
                Today's Bookings
              </Typography>
              <Button size="small" href="/vendor/bookings"
                sx={{ borderRadius: 2, fontSize: '0.8rem' }}>
                View All →
              </Button>
            </Box>

            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} height={72} sx={{ mb: 1, borderRadius: 2 }} />
              ))
            ) : data?.today?.totalBookings === 0 ? (
              <Box className="flex items-center justify-center h-32 text-slate-400">
                <Typography variant="body2">No bookings today</Typography>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" className="text-center py-8">
                View your full booking list in the{' '}
                <a href="/vendor/bookings" style={{ color: '#2563eb' }}>Bookings</a> tab.
              </Typography>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}
