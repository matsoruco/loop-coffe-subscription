'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

const PUBLIC_ROUTES = ['/', '/login', '/signup', '/demo', '/forgot-password', '/pricing']

export function useSessionValidation() {
  const router = useRouter()
  const pathname = usePathname()
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    // Skip validation on public routes
    if (PUBLIC_ROUTES.includes(pathname) || pathname.startsWith('/demo')) return
    // El panel admin usa su propia sesión (cookie firmada), no la de Supabase
    if (pathname.startsWith('/admin')) return

    const validateSession = async () => {
      try {
        const res = await fetch('/api/me/verify')
        if (!res.ok) {
          setShowModal(true)
          setTimeout(() => {
            router.push('/login')
          }, 2000)
        } else {
          // Reset modal if user is still a member
          setShowModal(false)
        }
      } catch (err) {
        console.error('Session validation error:', err)
      }
    }

    // Validate on mount
    validateSession()

    // Validate every 5 minutes
    const interval = setInterval(validateSession, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [router, pathname])

  return showModal
}
