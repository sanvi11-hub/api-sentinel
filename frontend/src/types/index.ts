export interface Endpoint {
  id: number
  name: string
  url: string
  interval_seconds: number
  is_active: boolean
  user_id: number
}

export interface AnalyticsOverview {
  total_endpoints: number
  active_endpoints: number
  inactive_endpoints: number
  total_checks: number
  successful_checks: number
  failed_checks: number
  uptime_percentage: number
  average_response_time_ms: number
  total_incidents: number
  open_incidents: number
  resolved_incidents: number
}

export interface EndpointAnalytics {
  endpoint_id: number
  name: string
  url: string
  total_checks: number
  successful_checks: number
  failed_checks: number
  uptime_percentage: number
  average_response_time_ms: number
  latest_status: string
  latest_checked_at: string | null
}

export interface EndpointHealth {
  endpoint_id: number
  name: string
  url: string
  status: string
  latest_status_code: number | null
  latest_response_time_ms: number | null
  last_checked_at: string | null
  consecutive_failures: number
}

export interface Incident {
  id: number
  endpoint_id: number
  title: string
  failure_reason: string | null
  status: string
  started_at: string
  resolved_at: string | null
}

export interface MonitoringCheck {
  id: number
  endpoint_id: number
  status_code: number | null
  response_time_ms: number | null
  is_success: boolean
  error_message: string | null
  checked_at: string
}