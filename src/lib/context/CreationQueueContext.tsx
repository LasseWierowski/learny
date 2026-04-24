'use client'

import { createContext, useContext, useState, useCallback } from 'react'

interface FeedItem {
  id: string
  format: string
  topicTitle: string
  payload: unknown
}

interface EnqueueParams {
  title: string
  contentTypes: string[]
  specializations?: string
  priority: number
}

interface Job {
  id: string
  title: string
  status: 'pending' | 'done' | 'error'
  error?: string
}

interface QueueContextValue {
  jobs: Job[]
  enqueue: (params: EnqueueParams, onSuccess?: (items: FeedItem[]) => void) => void
  dismissJob: (id: string) => void
}

const CreationQueueContext = createContext<QueueContextValue | null>(null)

export function CreationQueueProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([])

  const enqueue = useCallback((params: EnqueueParams, onSuccess?: (items: FeedItem[]) => void) => {
    const id = crypto.randomUUID()
    setJobs((prev) => [...prev, { id, title: params.title, status: 'pending' }])

    fetch('/api/topics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: params.title,
        contentTypes: params.contentTypes,
        specializations: params.specializations,
        priority: params.priority,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Fehler beim Hinzufügen')
        return res.json()
      })
      .then((data) => {
        setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: 'done' } : j)))
        onSuccess?.(data.items ?? [])
      })
      .catch((err) => {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === id
              ? { ...j, status: 'error', error: err instanceof Error ? err.message : 'Fehler' }
              : j
          )
        )
      })
  }, [])

  const dismissJob = useCallback((id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id))
  }, [])

  return (
    <CreationQueueContext.Provider value={{ jobs, enqueue, dismissJob }}>
      {children}
    </CreationQueueContext.Provider>
  )
}

export function useCreationQueue(): QueueContextValue {
  const ctx = useContext(CreationQueueContext)
  if (!ctx) throw new Error('useCreationQueue must be used within CreationQueueProvider')
  return ctx
}
