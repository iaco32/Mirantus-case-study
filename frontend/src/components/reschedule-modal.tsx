import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Appointment, rescheduleAppointment } from "@/lib/api";
import { validateRescheduleData } from "@/lib/logic";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface RescheduleModalProps {
  appointment: Appointment | null;
  isOpen: boolean;
  onClose: () => void;
  simulateFailure: boolean;
}

export function RescheduleModal({ appointment, isOpen, onClose, simulateFailure }: RescheduleModalProps) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [practitioner, setPractitioner] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: (updates: { appointmentTime: string; practitioner: string }) => {
      if (!appointment) throw new Error("No appointment");
      return rescheduleAppointment(appointment.id, updates, simulateFailure);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment rescheduled successfully");
      onClose();
    },
    onError: (err) => {
      toast.error(`Operation Failed: ${err.message || "Failed to reschedule appointment"}`, {
        duration: 5000,
        style: { background: '#dc2626', color: '#ffffff', border: 'none' },
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    const validation = validateRescheduleData(date, time, practitioner);
    if (!validation.isValid) {
      setError(validation.error!);
      return;
    }

    mutation.mutate({ 
      appointmentTime: validation.newDateIso!, 
      practitioner 
    });
  };

  // Initialize values when modal opens
  useEffect(() => {
    if (appointment && isOpen) {
      const d = parseISO(appointment.appointmentTime);
      setDate(format(d, "yyyy-MM-dd"));
      setTime(format(d, "HH:mm"));
      setPractitioner(appointment.practitioner);
      setError("");
    }
  }, [appointment, isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-106.25 rounded-2xl shadow-2xl border-2 border-slate-200 dark:border-zinc-700 overflow-hidden bg-white dark:bg-zinc-900">
        <DialogHeader className="pb-4 border-b-2 border-slate-100 dark:border-zinc-800">
          <DialogTitle className="text-2xl font-bold text-slate-900 dark:text-white">Reschedule Appointment</DialogTitle>
          <DialogDescription className="text-base text-slate-600 dark:text-slate-400">
            Change the time or practitioner for <span className="font-semibold text-slate-900 dark:text-slate-200">{appointment?.patientName}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 py-4">
          {error && <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">{error}</div>}
          
          <div className="grid gap-2">
            <Label htmlFor="date" className="text-base text-slate-700 dark:text-slate-300 font-medium">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-base md:text-base h-11 px-3 rounded-xl border-2 border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="time" className="text-base text-slate-700 dark:text-slate-300 font-medium">Time</Label>
            <Input
              id="time"
              type="time"
              lang="en-GB"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="text-base md:text-base h-11 px-3 rounded-xl border-2 border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="practitioner" className="text-base text-slate-700 dark:text-slate-300 font-medium">Practitioner</Label>
            <Input
              id="practitioner"
              value={practitioner}
              onChange={(e) => setPractitioner(e.target.value)}
              placeholder="Dr. Smith"
              className="text-base md:text-base h-11 px-3 rounded-xl border-2 border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <DialogFooter className="pt-4 border-t-2 border-slate-100 dark:border-zinc-800 flex items-center gap-2 sm:justify-end">
            <Button 
              type="button" 
              onClick={onClose} 
              disabled={mutation.isPending}
              className="h-8 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-md font-semibold px-6 text-base md:text-base"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={mutation.isPending}
              className="h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md font-semibold px-6 text-base md:text-base"
            >
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
