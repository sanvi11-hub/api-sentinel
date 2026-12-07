import api from './api'

import type {
  Endpoint,
  AnalyticsOverview,
  EndpointAnalytics,
  EndpointHealth,
  Incident,
  MonitoringCheck,
} from '../types'

// Analytics overview
export const getOverview = async () => {
  const response = await api.get<AnalyticsOverview>(
    '/api/analytics/overview'
  )

  return response.data
}

// All endpoints
export const getEndpoints = async () => {
  const response = await api.get<Endpoint[]>(
    '/api/endpoints/'
  )

  return response.data
}

// Endpoint analytics
export const getEndpointAnalytics = async () => {
  const response = await api.get<EndpointAnalytics[]>(
    '/api/analytics/endpoints'
  )

  return response.data
}

// Endpoint health
export const getEndpointHealth = async (id: number) => {
  const response = await api.get<EndpointHealth>(
    `/api/analytics/health/${id}`
  )

  return response.data
}

// Monitoring history
export const getMonitoringHistory = async (id: number) => {
  const response = await api.get<MonitoringCheck[]>(
    `/api/analytics/history/${id}`
  )

  return response.data
}

// Incidents
export const getIncidents = async (status?: string) => {
  const response = await api.get<Incident[]>(
    '/api/incidents/',
    {
      params: status ? { status } : {},
    }
  )

  return response.data
}

// Trigger manual API check
export const triggerCheck = async (id: number) => {
  const response = await api.post<MonitoringCheck>(
    `/api/endpoints/${id}/check`
  )

  return response.data
}

// Create endpoint
export const createEndpoint = async (data: {
  name: string
  url: string
  interval_seconds: number
}) => {
  const response = await api.post<Endpoint>(
    '/api/endpoints/',
    data
  )

  return response.data
}

// Update endpoint
export const updateEndpoint = async (
  id: number,
  data: Partial<Endpoint>
) => {
  const response = await api.put<Endpoint>(
    `/api/endpoints/${id}`,
    data
  )

  return response.data
}

// Delete endpoint
export const deleteEndpoint = async (id: number) => {
  await api.delete(`/api/endpoints/${id}`)
}

// Toggle endpoint monitoring
export const toggleEndpoint = async (id: number) => {
  const response = await api.patch<Endpoint>(
    `/api/endpoints/${id}/toggle`
  )

  return response.data
}

// Resolve incident
export const resolveIncident = async (id: number) => {
  const response = await api.patch<Incident>(
    `/api/incidents/${id}/resolve`
  )

  return response.data
}