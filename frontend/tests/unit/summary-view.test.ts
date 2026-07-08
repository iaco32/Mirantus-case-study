import { describe, it, expect } from 'vitest';
import { calculateSummary } from '@/components/summary-view';
import { Appointment } from '@/lib/api';

describe('calculateSummary', () => {
  it('correctly counts appointments by status', () => {
    const mockAppointments: Appointment[] = [
      { id: '1', status: 'scheduled', location: 'Hamburg', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
      { id: '2', status: 'scheduled', location: 'Hamburg', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
      { id: '3', status: 'completed', location: 'Hamburg', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
      { id: '4', status: 'no_show', location: 'Hamburg', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
    ];

    const result = calculateSummary(mockAppointments);

    expect(result).toEqual({
      scheduled: 2,
      completed: 1,
      no_show: 1,
    });
  });

  it('handles empty arrays', () => {
    expect(calculateSummary([])).toEqual({});
  });
});
