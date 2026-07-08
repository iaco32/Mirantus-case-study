import { Appointment } from './api';

export function filterAppointments(
  appointments: Appointment[] | undefined,
  location: string,
  status: string
): Appointment[] {
  if (!appointments) return [];
  
  return appointments.filter(app => {
    if (location !== "all" && app.location !== location) return false;
    if (status !== "all" && app.status !== status) return false;
    return true;
  });
}

export function validateRescheduleData(dateStr: string, timeStr: string, practitioner: string, now: Date = new Date()): { isValid: boolean; error?: string; newDateIso?: string } {
  if (!dateStr || !timeStr || !practitioner.trim()) {
    return { isValid: false, error: "All fields are required" };
  }

  try {
    const dateTimeStr = `${dateStr}T${timeStr}:00`;
    const newDate = new Date(dateTimeStr);
    
    // Check if the date is invalid
    if (isNaN(newDate.getTime())) {
      return { isValid: false, error: "Invalid date or time format" };
    }
    
    if (newDate < now) {
      return { isValid: false, error: "Cannot reschedule to a past time" };
    }

    return { isValid: true, newDateIso: newDate.toISOString() };
  } catch (e) {
    return { isValid: false, error: "Invalid date or time format" };
  }
}
