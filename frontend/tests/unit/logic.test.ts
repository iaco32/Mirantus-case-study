import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { filterAppointments, validateRescheduleData } from '@/lib/logic';
import { Appointment } from '@/lib/api';

describe('Business Logic Tests', () => {

  describe('filterAppointments', () => {
    const mockData: Appointment[] = [
      { id: '1', status: 'scheduled', location: 'Hamburg', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
      { id: '2', status: 'completed', location: 'Munich', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
      { id: '3', status: 'scheduled', location: 'Munich', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
      { id: '4', status: 'no_show', location: 'Berlin-Mitte', patientName: 'A', practitioner: 'B', appointmentTime: '2026-07-07T10:00:00Z' },
    ];

    it('returns empty array when data is undefined', () => {
      expect(filterAppointments(undefined, 'all', 'all')).toEqual([]);
    });

    it('returns all appointments when filters are "all"', () => {
      const result = filterAppointments(mockData, 'all', 'all');
      expect(result.length).toBe(4);
    });

    it('filters correctly by location only', () => {
      const result = filterAppointments(mockData, 'Munich', 'all');
      expect(result.length).toBe(2);
      expect(result.every(app => app.location === 'Munich')).toBe(true);
    });

    it('filters correctly by status only', () => {
      const result = filterAppointments(mockData, 'all', 'scheduled');
      expect(result.length).toBe(2);
      expect(result.every(app => app.status === 'scheduled')).toBe(true);
    });

    it('filters correctly by both location and status', () => {
      const result = filterAppointments(mockData, 'Munich', 'scheduled');
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('3');
    });

    it('returns empty array when no combination matches', () => {
      const result = filterAppointments(mockData, 'Hamburg', 'no_show');
      expect(result.length).toBe(0);
    });
  });

  describe('validateRescheduleData', () => {
    // We will use a fixed "now" date for testing: January 1, 2026 12:00:00
    const MOCK_NOW = new Date('2026-01-01T12:00:00Z');

    it('returns invalid when any field is missing', () => {
      expect(validateRescheduleData('', '10:00', 'Dr. Smith', MOCK_NOW).isValid).toBe(false);
      expect(validateRescheduleData('2026-02-01', '', 'Dr. Smith', MOCK_NOW).isValid).toBe(false);
      expect(validateRescheduleData('2026-02-01', '10:00', '   ', MOCK_NOW).isValid).toBe(false);
    });

    it('returns invalid when the rescheduled time is in the past', () => {
      // Trying to reschedule to 2025
      const result = validateRescheduleData('2025-01-01', '10:00', 'Dr. Smith', MOCK_NOW);
      expect(result.isValid).toBe(false);
      expect(result.error).toMatch(/past time/i);
    });

    it('returns invalid when the rescheduled time is in the past on the same date', () => {
      // MOCK_NOW is 2026-01-01T12:00:00Z
      // Trying to reschedule to 10:00 on the same day (which is in the past relative to 12:00)
      const result = validateRescheduleData('2026-01-01', '10:00', 'Dr. Smith', MOCK_NOW);
      expect(result.isValid).toBe(false);
      expect(result.error).toMatch(/past time/i);
    });

    it('returns invalid on malformed date strings', () => {
      const result = validateRescheduleData('2026-13-45', '25:70', 'Dr. Smith', MOCK_NOW);
      expect(result.isValid).toBe(false);
    });

    it('returns valid and parses ISO date when inputs are correct and in the future', () => {
      // Future date: Feb 1, 2026
      const result = validateRescheduleData('2026-02-01', '14:30', 'Dr. Smith', MOCK_NOW);
      expect(result.isValid).toBe(true);
      // Validate that it correctly parsed the local time back to a Date object that matches our input
      const parsedDate = new Date(result.newDateIso!);
      expect(parsedDate.getFullYear()).toBe(2026);
      expect(parsedDate.getMonth()).toBe(1); // Feb is 1
      expect(parsedDate.getDate()).toBe(1);
      expect(parsedDate.getHours()).toBe(14);
      expect(parsedDate.getMinutes()).toBe(30);
      expect(result.error).toBeUndefined();
    });
  });

});
