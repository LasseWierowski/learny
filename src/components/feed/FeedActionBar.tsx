'use client'

import { Bookmark, Heart, ThumbsDown } from 'lucide-react'

interface FeedActionBarProps {
  isSaved: boolean
  onSave: () => void
  onLike: () => void
  onLess: () => void
}

export function FeedActionBar({ isSaved, onSave, onLike, onLess }: FeedActionBarProps) {
  const buttons = [
    { icon: Bookmark, onClick: onSave, active: isSaved, activeColor: 'var(--brand)', label: 'Speichern' },
    { icon: Heart, onClick: onLike, active: false, activeColor: '#ef4444', label: 'Like' },
    { icon: ThumbsDown, onClick: onLess, active: false, activeColor: 'var(--ink-3)', label: 'Weniger' },
  ]

  return (
    <div
      style={{
        position: 'absolute',
        right: 12,
        bottom: 72,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        zIndex: 10,
      }}
    >
      {buttons.map(({ icon: Icon, onClick, active, activeColor, label }) => (
        <button
          key={label}
          onClick={onClick}
          aria-label={label}
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            border: '1.5px solid var(--divider)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'transform 0.1s, box-shadow 0.1s',
          }}
        >
          <Icon
            size={18}
            color={active ? activeColor : 'var(--ink-2)'}
            fill={active ? activeColor : 'none'}
          />
        </button>
      ))}
    </div>
  )
}
