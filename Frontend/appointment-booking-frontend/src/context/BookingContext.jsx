import { createContext, useContext, useReducer } from 'react'

const BookingContext = createContext(null)

const initialState = {
  step: 1,           // 1=services, 2=date+slot, 3=details, 4=confirm, 5=done
  vendor: null,
  selectedServices: [],
  selectedDate: null,
  selectedSlot: null,
  customerDetails: { name: '', phone: '', email: '' },
  confirmedBooking: null,
}

function bookingReducer(state, action) {
  switch (action.type) {
    case 'SET_VENDOR':
      return { ...state, vendor: action.payload }
    case 'TOGGLE_SERVICE': {
      const exists = state.selectedServices.find(s => s.id === action.payload.id)
      return {
        ...state,
        selectedServices: exists
          ? state.selectedServices.filter(s => s.id !== action.payload.id)
          : [...state.selectedServices, action.payload],
        // Reset slot when services change
        selectedSlot: null,
      }
    }
    case 'SET_DATE':
      return { ...state, selectedDate: action.payload, selectedSlot: null }
    case 'SET_SLOT':
      return { ...state, selectedSlot: action.payload }
    case 'SET_CUSTOMER_DETAILS':
      return { ...state, customerDetails: action.payload }
    case 'SET_STEP':
      return { ...state, step: action.payload }
    case 'SET_CONFIRMED_BOOKING':
      return { ...state, confirmedBooking: action.payload }
    case 'RESET':
      return { ...initialState, vendor: state.vendor }
    default:
      return state
  }
}

export function BookingProvider({ children }) {
  const [state, dispatch] = useReducer(bookingReducer, initialState)

  const goToStep = (step) => dispatch({ type: 'SET_STEP', payload: step })
  const nextStep = () => dispatch({ type: 'SET_STEP', payload: state.step + 1 })
  const prevStep = () => dispatch({ type: 'SET_STEP', payload: state.step - 1 })

  const totalDuration = state.selectedServices.reduce((sum, s) => sum + s.duration, 0)
  const totalPrice    = state.selectedServices.reduce((sum, s) => sum + parseFloat(s.price), 0)

  return (
    <BookingContext.Provider value={{ state, dispatch, goToStep, nextStep, prevStep, totalDuration, totalPrice }}>
      {children}
    </BookingContext.Provider>
  )
}

export const useBooking = () => {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
