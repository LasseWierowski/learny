'use client'

import { useState } from 'react'
import { Clock, Loader2, Check, X, AlertCircle } from 'lucide-react'
import { useCreationQueue } from '@/lib/context/CreationQueueContext'

export function CreationQueueButton() {
  const { jobs, dismissJob } = useCreationQueue()
  const [open, setOpen] = useState(false)

  const pendingCount = jobs.filter((j) => j.status === 'pending').length

  if (jobs.length === 0) return null

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 34,
          height: 34,
          borderRadius: '50%',
          border: '1.5px solid var(--divider)',
          background: 'var(--cream)',
          cursor: 'pointer',
          color: 'var(--ink-2)',
        }}
      >
        <Clock size={15} />
        {pendingCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              width: 16,
              height: 16,
              borderRadius: '50%',
              background: 'var(--brand)',
              color: '#fff',
              fontSize: 10,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-outfit), sans-serif',
            }}
          >
            {pendingCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 199 }}
            onClick={() => setOpen(false)}
          />
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              width: 260,
              background: 'var(--white)',
              borderRadius: 14,
              border: '1px solid var(--divider)',
              boxShadow: '0 8px 24px rgba(26,22,40,0.12)',
              zIndex: 200,
              overflow: 'hidden',
              fontFamily: 'var(--font-outfit), sans-serif',
            }}
          >
            <div
              style={{
                padding: '10px 14px',
                borderBottom: '1px solid var(--divider)',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--ink-3)',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              Erstellung
            </div>
            <div style={{ maxHeight: 280, overflowY: 'auto' }}>
              {jobs.map((job) => (
                <div
                  key={job.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderBottom: '1px solid var(--divider)',
                  }}
                >
                  <div style={{ flexShrink: 0 }}>
                    {job.status === 'pending' && (
                      <Loader2
                        size={15}
                        color="var(--brand)"
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                    )}
                    {job.status === 'done' && <Check size={15} color="var(--mint)" />}
                    {job.status === 'error' && <AlertCircle size={15} color="var(--amber)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: 'var(--ink)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {job.title}
                    </div>
                    {job.status === 'pending' && (
                      <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 1 }}>
                        Wird generiert…
                      </div>
                    )}
                    {job.status === 'done' && (
                      <div style={{ fontSize: 11, color: 'var(--mint)', marginTop: 1 }}>
                        Fertig
                      </div>
                    )}
                    {job.status === 'error' && (
                      <div style={{ fontSize: 11, color: 'var(--amber)', marginTop: 1 }}>
                        {job.error ?? 'Fehler'}
                      </div>
                    )}
                  </div>
                  {job.status !== 'pending' && (
                    <button
                      onClick={() => dismissJob(job.id)}
                      style={{
                        flexShrink: 0,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 2,
                        color: 'var(--ink-3)',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
