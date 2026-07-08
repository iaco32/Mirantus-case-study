export type AppointmentStatus = 'scheduled' | 'checked_in' | 'completed' | 'no_show';

export interface Appointment {
  id: string;
  patientName: string;
  location: string;
  appointmentTime: string;
  status: AppointmentStatus;
  practitioner: string;
}

const API_BASE = 'http://localhost:4000/appointments';

export async function fetchAppointments(filters?: { location?: string; status?: string; simulateFailure?: boolean }): Promise<Appointment[]> {
  const url = new URL(API_BASE);
  if (filters?.location) url.searchParams.append('location', filters.location);
  if (filters?.status) url.searchParams.append('status', filters.status);
  
  // Sort by appointmentTime ascending by default as required
  url.searchParams.append('sort', 'appointmentTime');
  url.searchParams.append('order', 'asc');

  const headers: HeadersInit = {};
  if (filters?.simulateFailure) {
    headers['x-simulate-failure'] = 'true';
  }

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error('Failed to fetch appointments');
  return res.json();
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus, simulateFailure = false): Promise<Appointment> {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (simulateFailure) {
    headers['x-simulate-failure'] = 'true';
  }
  
  const res = await fetch(`${API_BASE}/${id}/status`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ status }),
  });
  
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}

export async function rescheduleAppointment(
  id: string, 
  updates: { appointmentTime?: string; practitioner?: string },
  simulateFailure = false
): Promise<Appointment> {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (simulateFailure) {
    headers['x-simulate-failure'] = 'true';
  }

  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(updates),
  });

  if (!res.ok) throw new Error('Failed to reschedule appointment');
  return res.json();
}
