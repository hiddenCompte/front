import { useCallback, useEffect, useState } from "react"

import { csrfHeaders } from "@/lib/api"

export type Company = {
  id: string
  name: string
  slug: string
  currency: string
  logoUrl: string | null
  active: boolean
}

type State = {
  companies: Company[]
  activeId: string | null
  loading: boolean
  error: boolean
}

export function useCompanies() {
  const [state, setState] = useState<State>({
    companies: [],
    activeId: null,
    loading: true,
    error: false,
  })

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/companies", { credentials: "include", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        const data = await res.json()
        setState({
          companies: data.companies,
          activeId: data.activeId,
          loading: false,
          error: false,
        })
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setState((s) => ({ ...s, loading: false, error: true }))
        }
      })

    return () => controller.abort()
  }, [])

  const activeCompany = state.companies.find((c) => c.id === state.activeId) ?? null

  const switchTo = useCallback(async (id: string) => {
    const res = await fetch(`/api/companies/${id}/activate`, {
      method: "POST",
      credentials: "include",
      headers: await csrfHeaders(),
    })
    if (res.ok) window.location.reload()
  }, [])

  return { ...state, activeCompany, switchTo }
}