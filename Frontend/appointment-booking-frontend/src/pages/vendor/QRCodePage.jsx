import { Box, Typography, Button, Card, CardContent, CircularProgress } from '@mui/material'
import { QRCodeSVG } from 'qrcode.react'
import { useQuery } from '@tanstack/react-query'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DownloadIcon    from '@mui/icons-material/Download'
import toast from 'react-hot-toast'
import { getVendorProfile } from '../../api/vendorApi'

export default function QRCodePage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['vendor-profile'],
    queryFn:  getVendorProfile,
    staleTime: 5 * 60 * 1000,
  })

  const bookingUrl = profile?.slug
    ? `${window.location.origin}/book/${profile.slug}`
    : null

  const copyLink = () => {
    if (!bookingUrl) return
    navigator.clipboard.writeText(bookingUrl)
    toast.success('Booking link copied!')
  }

  const downloadQR = () => {
    const svg = document.getElementById('vendor-qr-code')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([svgData], { type: 'image/svg+xml' })
    const url  = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${profile?.slug ?? 'booking'}-qr.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Box>
      <Typography variant="h4" fontFamily="Clash Display" fontWeight={700} mb={2}>
        QR Code & Booking Link
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={6}>
        Share your QR code or booking link with customers. They can scan to book instantly — no app needed.
      </Typography>

      <Box className="flex flex-col lg:flex-row gap-8 items-start">
        {/* QR code */}
        <Card sx={{ maxWidth: 340 }}>
          <CardContent className="flex flex-col items-center gap-4 p-8">
            {isLoading ? (
              <Box className="w-52 h-52 flex items-center justify-center">
                <CircularProgress />
              </Box>
            ) : bookingUrl ? (
              <>
                <Box className="p-4 bg-white rounded-2xl border-2 border-slate-100 shadow-sm">
                  <QRCodeSVG
                    id="vendor-qr-code"
                    value={bookingUrl}
                    size={200}
                    level="H"
                    includeMargin={false}
                    fgColor="#1e3a5f"
                  />
                </Box>
                <Typography variant="body2" fontWeight={600} textAlign="center">
                  {profile?.businessName}
                </Typography>
              </>
            ) : (
              <Typography variant="body2" color="text.disabled">
                Profile not loaded
              </Typography>
            )}

            <Box className="flex gap-2 w-full">
              <Button
                variant="outlined" fullWidth startIcon={<DownloadIcon />}
                onClick={downloadQR} disabled={!bookingUrl}
                sx={{ borderRadius: 2 }}
              >
                Download
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Link & tips */}
        <Box className="flex-1 flex flex-col gap-4">
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} fontFamily="Clash Display" mb={2}>
                Your Booking Link
              </Typography>
              <Box className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
                <Typography
                  variant="body2" fontWeight={500} color="primary.main"
                  className="flex-1 break-all"
                >
                  {bookingUrl ?? '—'}
                </Typography>
                <Button
                  size="small" startIcon={<ContentCopyIcon />}
                  onClick={copyLink} disabled={!bookingUrl}
                  sx={{ borderRadius: 2, whiteSpace: 'nowrap' }}
                >
                  Copy
                </Button>
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} fontFamily="Clash Display" mb={3}>
                How to use
              </Typography>
              {[
                { num: '1', text: 'Print the QR code and place it at your reception or entry.' },
                { num: '2', text: 'Customers scan with any phone camera — no app needed.' },
                { num: '3', text: 'Share the booking link via WhatsApp, Instagram bio, or Google My Business.' },
                { num: '4', text: 'Customers receive instant SMS/email confirmation after booking.' },
              ].map((tip) => (
                <Box key={tip.num} className="flex gap-3 mb-3">
                  <Box className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center
                    justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    {tip.num}
                  </Box>
                  <Typography variant="body2" color="text.secondary">{tip.text}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}
