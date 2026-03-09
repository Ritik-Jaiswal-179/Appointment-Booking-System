import { useState } from 'react'
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, IconButton, Divider, useMediaQuery, useTheme
} from '@mui/material'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import DashboardIcon    from '@mui/icons-material/Dashboard'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import MiscellaneousServicesIcon from '@mui/icons-material/MiscellaneousServices'
import PersonIcon       from '@mui/icons-material/Person'
import MenuIcon         from '@mui/icons-material/Menu'
import LogoutIcon       from '@mui/icons-material/Logout'
import QrCodeIcon       from '@mui/icons-material/QrCode'
import { useAuth } from '../../context/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { getVendorProfile } from '../../api/vendorApi'

const DRAWER_WIDTH = 240

const NAV_ITEMS = [
  { label: 'Dashboard',  icon: <DashboardIcon />,    path: '/vendor/dashboard' },
  { label: 'Bookings',   icon: <CalendarMonthIcon />, path: '/vendor/bookings' },
  { label: 'Services',   icon: <MiscellaneousServicesIcon />, path: '/vendor/services' },
  { label: 'Profile',    icon: <PersonIcon />,        path: '/vendor/profile' },
  { label: 'QR Code',    icon: <QrCodeIcon />,        path: '/vendor/qr-code' },
]

function SidebarContent({ profile, onNavigate, onLogout, currentPath }) {
  return (
    <Box className="flex flex-col h-full">
      {/* Brand */}
      <Box className="px-6 py-5 border-b border-slate-100">
        <Typography variant="h6" fontFamily="Clash Display" fontWeight={700} color="primary.main">
          BookEase
        </Typography>
        <Typography variant="caption" color="text.disabled">Vendor Portal</Typography>
      </Box>

      {/* Vendor info */}
      <Box className="px-4 py-4 border-b border-slate-100">
        <Box className="flex items-center gap-3">
          <Avatar sx={{ bgcolor: 'primary.main', width: 38, height: 38, fontSize: '0.9rem' }}>
            {profile?.businessName?.[0] ?? '?'}
          </Avatar>
          <Box className="overflow-hidden">
            <Typography variant="body2" fontWeight={600} noWrap>
              {profile?.businessName ?? '—'}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {profile?.email ?? ''}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Nav items */}
      <List className="flex-1 px-2 py-3">
        {NAV_ITEMS.map((item) => {
          const active = currentPath === item.path ||
                        (item.path !== '/vendor/dashboard' && currentPath.startsWith(item.path))
          return (
            <ListItemButton
              key={item.path}
              onClick={() => onNavigate(item.path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                bgcolor: active ? 'primary.main' : 'transparent',
                color:   active ? 'white' : 'text.secondary',
                '&:hover': {
                  bgcolor: active ? 'primary.dark' : 'action.hover',
                },
                '& .MuiListItemIcon-root': { color: active ? 'white' : 'text.secondary', minWidth: 36 },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: active ? 600 : 500, fontSize: '0.9rem' }}
              />
            </ListItemButton>
          )
        })}
      </List>

      {/* Logout */}
      <Box className="p-3 border-t border-slate-100">
        <ListItemButton
          onClick={onLogout}
          sx={{ borderRadius: 2, color: 'error.main', '& .MuiListItemIcon-root': { color: 'error.main', minWidth: 36 } }}
        >
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Sign Out" primaryTypographyProps={{ fontWeight: 500, fontSize: '0.9rem' }} />
        </ListItemButton>
      </Box>
    </Box>
  )
}

export default function VendorDashboardLayout() {
  const { logout, user }  = useAuth()
  const navigate          = useNavigate()
  const location          = useLocation()
  const theme             = useTheme()
  const isMobile          = useMediaQuery(theme.breakpoints.down('md'))
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { data: profile } = useQuery({
    queryKey: ['vendor-profile'],
    queryFn:  getVendorProfile,
    staleTime: 5 * 60 * 1000,
  })

  const handleNavigate = (path) => {
    navigate(path)
    if (isMobile) setDrawerOpen(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/vendor/login')
  }

  const sidebarProps = {
    profile,
    onNavigate: handleNavigate,
    onLogout:   handleLogout,
    currentPath: location.pathname,
  }

  return (
    <Box className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      {!isMobile && (
        <Box
          component="nav"
          sx={{ width: DRAWER_WIDTH, flexShrink: 0 }}
        >
          <Box
            sx={{
              width: DRAWER_WIDTH,
              position: 'fixed',
              top: 0, bottom: 0,
              bgcolor: 'white',
              borderRight: '1px solid #f1f5f9',
              overflowY: 'auto',
            }}
          >
            <SidebarContent {...sidebarProps} />
          </Box>
        </Box>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          PaperProps={{ sx: { width: DRAWER_WIDTH } }}
        >
          <SidebarContent {...sidebarProps} />
        </Drawer>
      )}

      {/* Main content */}
      <Box className="flex-1 flex flex-col" sx={{ minWidth: 0 }}>
        {/* Mobile topbar */}
        {isMobile && (
          <Box className="flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-100 sticky top-0 z-10">
            <IconButton onClick={() => setDrawerOpen(true)} size="small">
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={700} color="primary.main">
              BookEase
            </Typography>
          </Box>
        )}

        {/* Page content */}
        <Box className="flex-1 p-4 md:p-8" sx={{ maxWidth: 1200 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
