'use client';

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAppointments } from "@/lib/api";
import { filterAppointments } from "@/lib/logic";
import { AppointmentsTable } from "@/components/appointments-table";
import { SummaryView } from "@/components/summary-view";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Toaster } from "@/components/ui/sonner";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  const [location, setLocation] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [simulateFailure, setSimulateFailure] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["appointments"],
    queryFn: () => fetchAppointments(),
  });

  const filteredData = useMemo(() => {
    return filterAppointments(data, location, status);
  }, [data, location, status]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors duration-300">
      <div className="container mx-auto py-10 px-4 space-y-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">Screening Operations Console</h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 mt-1">Manage today's appointments across all locations.</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 bg-white dark:bg-zinc-900 shadow-sm border border-slate-200 dark:border-zinc-800 p-3 rounded-full">
              <Label htmlFor="simulate-failure" className="text-base text-slate-700 dark:text-slate-300 font-semibold cursor-pointer">Simulate API Failure</Label>
              <Switch
                id="simulate-failure"
                checked={simulateFailure}
                onCheckedChange={(val) => setSimulateFailure(typeof val === 'boolean' ? val : !simulateFailure)}
              />
            </div>
            <ThemeToggle />
          </div>
        </div>

      <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-zinc-900 shadow-sm p-4 rounded-2xl border-2 border-slate-200 dark:border-zinc-800">
        <div className="space-y-1 w-full md:w-auto">
          <Label className="text-base font-bold text-slate-700 dark:text-slate-300">Location</Label>
          <Select value={location} onValueChange={(val) => val && setLocation(val)}>
            <SelectTrigger className="w-full md:w-50 bg-slate-50 dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-xl text-base md:text-base cursor-pointer h-10">
              <SelectValue placeholder="All Locations" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-2 border-slate-200 dark:border-zinc-800">
              <SelectItem value="all" className="text-base cursor-pointer">All Locations</SelectItem>
              <SelectItem value="Berlin-Mitte" className="text-base cursor-pointer">Berlin-Mitte</SelectItem>
              <SelectItem value="Berlin-Kreuzberg" className="text-base cursor-pointer">Berlin-Kreuzberg</SelectItem>
              <SelectItem value="Munich" className="text-base cursor-pointer">Munich</SelectItem>
              <SelectItem value="Hamburg" className="text-base cursor-pointer">Hamburg</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-1 w-full md:w-auto">
          <Label className="text-base font-bold text-slate-700 dark:text-slate-300">Status</Label>
          <Select value={status} onValueChange={(val) => val && setStatus(val)}>
            <SelectTrigger className="w-full md:w-50 bg-slate-50 dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 rounded-xl text-base md:text-base cursor-pointer h-10">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-2 border-slate-200 dark:border-zinc-800">
              <SelectItem value="all" className="text-base cursor-pointer">All Statuses</SelectItem>
              <SelectItem value="scheduled" className="text-base cursor-pointer">Scheduled</SelectItem>
              <SelectItem value="checked_in" className="text-base cursor-pointer">Checked In</SelectItem>
              <SelectItem value="completed" className="text-base cursor-pointer">Completed</SelectItem>
              <SelectItem value="no_show" className="text-base cursor-pointer">No Show</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-10 text-slate-500 dark:text-slate-400">Loading appointments...</div>
      ) : isError ? (
        <div className="text-center py-10 text-red-500 dark:text-red-400">Failed to load appointments.</div>
      ) : (
        <div className="space-y-4">
          <SummaryView appointments={filteredData} />
          <div className="rounded-2xl border-2 border-slate-200 dark:border-zinc-800 shadow-sm bg-white dark:bg-zinc-900 p-2 md:p-4 w-full">
            <AppointmentsTable 
              data={filteredData} 
              simulateFailure={simulateFailure}
            />
          </div>
        </div>
      )}
      
      <Toaster richColors position="bottom-right" />
      </div>
    </div>
  );
}
