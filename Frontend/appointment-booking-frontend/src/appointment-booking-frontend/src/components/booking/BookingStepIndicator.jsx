import { Box, Typography } from '@mui/material'
import CheckIcon from '@mui/icons-material/Check'

const STEPS = ['Services', 'Date & Time', 'Your Details', 'Confirm']

export default function BookingStepIndicator({ currentStep }) {
  return (
    <Box className="flex items-center justify-center gap-0 mb-8">
      {STEPS.map((label, index) => {
        const stepNumber = index + 1
        const isDone   = currentStep > stepNumber
        const isActive = currentStep === stepNumber

        return (
          <Box key={label} className="flex items-center">
            {/* Circle */}
            <Box className="flex flex-col items-center gap-1">
              <Box
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                  isDone   ? 'bg-green-500 text-white' :
                  isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' :
                             'bg-slate-100 text-slate-400'
                }`}
              >
                {isDone ? <CheckIcon sx={{ fontSize: 18 }} /> : stepNumber}
              </Box>
              <Typography
                variant="caption"
                className={`whitespace-nowrap font-medium ${
                  isActive ? 'text-blue-600' : isDone ? 'text-green-600' : 'text-slate-400'
                }`}
              >
                {label}
              </Typography>
            </Box>

            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <Box
                className={`h-0.5 w-12 sm:w-20 mx-1 mb-5 transition-all duration-500 ${
                  currentStep > stepNumber ? 'bg-green-400' : 'bg-slate-200'
                }`}
              />
            )}
          </Box>
        )
      })}
    </Box>
  )
}
