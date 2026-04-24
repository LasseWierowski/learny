'use client'

import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export function SignOutButton() {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <button
      onClick={handleSignOut}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        width: '100%',
        padding: '12px 16px',
        borderRadius: 12,
        border: 'none',
        background: 'transparent',
        color: '#ef4444',
        fontSize: 14,
        fontWeight: 500,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      <LogOut size={15} />
      Abmelden
    </button>
  )
}
