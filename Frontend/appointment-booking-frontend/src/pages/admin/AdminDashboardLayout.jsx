import { useState } from 'react'
import {
  Box, Typography, Avatar, IconButton, List, ListItemButton,
  ListItemIcon, ListItemText, Drawer, useMediaQuery, useTheme, Chip
} from '@mui/material'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import DashboardIcon     from '@mui/icons-material/Dashboard'
import StoreIcon         from '@mui/icons-material/Store'
import PendingActionsIcon from '@mui/icons-material/PendingActions'
import MenuIcon          from '@mui/icons-material/Menu'
import LogoutIcon        from '@mui/icons-material/Logout'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import { useAuth } from '../../context/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { getVendors } from '../../api/adminApi'

const DRAWER_WIDTH = 240

const NAV_ITEMS = [
  { label: 'Overview',       icon: <DashboardIcon />,      path: '/admin/dashboard' },
  { label: 'All Vendors',    icon: <StoreIcon />,          path: '/admin/vendors' },
  { label: 'Pending Review', icon: <PendingActionsIcon />, path: '/admin/vendors/pending', badge: true },
]

function SidebarContent({ pendingCount, onNavigate, onLogout, currentPath, user }) {
  return (
    <Box className="flex flex-col h-full"
      sx={{ bgcolor: '#0f172a', color: 'white', height: '100%' }}>

      {/* Brand */}
      <Box className="px-6 py-5" sx={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Box className="flex items-center gap-2">
          <AdminPanelSettingsIcon sx={{ color: '#818cf8', fontSize: 22 }} />
          <Typography variant="h6" fontFamily="Clash Display" fontWeight={700}
            sx={{ color: 'white' }}>
            BookEase
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.35)' }}>
          Admin Portal
        </Typography>
      </Box>

      {/* Admin info */}
      <Box className="px-4 py-4" sx={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Box className="flex items-center gap-3">
          <Avatar sx={{ bgcolor: '#4f46e5', width: 36, height: 36, fontSize: '0.85rem' }}>
            {user?.name?.[0] ?? 'A'}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={600} sx={{ color: 'white' }} noWrap>
              {user?.name ?? 'Admin'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
              Super Admin
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Nav */}
      <List className="flex-1 px-2 py-3">
        {NAV_ITEMS.map((item) => {
          const active = currentPath === item.path ||
            (item.path !== '/admin/dashboard' && currentPath.startsWith(item.path))
          return (
            <ListItemButton
              key={item.path}
              onClick={() => onNavigate(item.path)}
              sx={{
                borderRadius: 2, mb: 0.5,
                bgcolor: active ? 'rgba(99,102,241,0.2)' : 'transparent',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
                '& .MuiListItemIcon-root': {
                  color: active ? '#818cf8' : 'rgba(255,255,255,0.4)',
                  minWidth: 36,
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: active ? 600 : 400,
                  fontSize: '0.875rem',
                  color: active ? '#c7d2fe' : 'rgba(255,255,255,0.6)',
                }}
              />
              {item.badge && pendingCount > 0 && (
                <Chip
                  label={pendingCount}
                  size="small"
                  sx={{
                    bgcolor: '#ef4444', color: 'white',
                    height: 20, fontSize: '0.7rem', fontWeight: 700,
                    '& .MuiChip-label': { px: 1 },
                  }}
                />
              )}
            </ListItemButton>
          )
        })}
      </List>

      {/* Logout */}
      <Box className="p-3" sx={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <ListItemButton
          onClick={onLogout}
          sx={{
            borderRadius: 2,
            '& .MuiListItemIcon-root': { color: '#f87171', minWidth: 36 },
          }}
        >
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          <ListItemText
            primary="Sign Out"
            primaryTypographyProps={{ fontSize: '0.875rem', color: '#f87171' }}
          />
        </ListItemButton>
      </Box>
    </Box>
  )
}

export default function AdminDashboardLayout() {
  const { logout, user } = useAuth()
  const navigate         = useNavigate()
  const location         = useLocation()
  const theme            = useTheme()
  const isMobile         = useMediaQuery(theme.breakpoints.down('md'))
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { data: vendors } = useQuery({
    queryKey: ['admin-vendors', { status: 'APPROVED' }],
    queryFn:  () => getVendors({ status: 'APPROVED' }),
    staleTime: 60_000,
  })

  // Count pending vendors for badge
  const { data: pendingVendors } = useQuery({
    queryKey: ['admin-vendors-pending'],
    queryFn:  () => getVendors({ status: 'PENDING' }),
    staleTime: 30_000,
  })

  const pendingCount = pendingVendors?.length ?? 0

  const handleNavigate = (path) => {
    navigate(path)
    if (isMobile) setDrawerOpen(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const sidebarProps = {
    pendingCount,
    onNavigate:  handleNavigate,
    onLogout:    handleLogout,
    currentPath: location.pathname,
    user,
  }

  return (
    <Box className="flex min-h-screen" sx={{ bgcolor: '#f8fafc' }}>
      {/* Desktop sidebar */}
      {!isMobile && (
        <Box sx={{ width: DRAWER_WIDTH, flexShrink: 0 }}>
          <Box sx={{
            width: DRAWER_WIDTH,
            position: 'fixed',
            top: 0, bottom: 0,
            bgcolor: '#0f172a',
            overflowY: 'auto',
          }}>
            <SidebarContent {...sidebarProps} />
          </Box>
        </Box>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          PaperProps={{ sx: { width: DRAWER_WIDTH, bgcolor: '#0f172a' } }}
        >
          <SidebarContent {...sidebarProps} />
        </Drawer>
      )}

      {/* Main content */}
      <Box className="flex-1 flex flex-col" sx={{ minWidth: 0 }}>
        {/* Mobile topbar */}
        {isMobile && (
          <Box className="flex items-center gap-3 px-4 py-3 sticky top-0 z-10"
            sx={{ bgcolor: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <IconButton onClick={() => setDrawerOpen(true)} size="small"
              sx={{ color: 'white' }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontFamily="Clash Display" fontWeight={700} color="white">
              BookEase Admin
            </Typography>
          </Box>
        )}

        <Box className="flex-1 p-4 md:p-8" sx={{ maxWidth: 1200 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
