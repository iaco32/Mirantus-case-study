import { Appointment } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

export function calculateSummary(appointments: Appointment[]) {
  return appointments.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}

export function SummaryView({ appointments }: { appointments: Appointment[] }) {
  const counts = calculateSummary(appointments);

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="text-base font-semibold text-slate-700 dark:text-slate-300 mr-2">Summary:</div>
      <Badge variant="outline" className="text-sm px-3 py-1 bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">
        Scheduled: {counts['scheduled'] || 0}
      </Badge>
      <Badge variant="outline" className="text-sm px-3 py-1 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800">
        Checked In: {counts['checked_in'] || 0}
      </Badge>
      <Badge variant="outline" className="text-sm px-3 py-1 bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800">
        Completed: {counts['completed'] || 0}
      </Badge>
      <Badge variant="outline" className="text-sm px-3 py-1 bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800">
        No Show: {counts['no_show'] || 0}
      </Badge>
      <Badge variant="secondary" className="text-base font-bold px-3 py-1">
        Total: {appointments.length}
      </Badge>
    </div>
  );
}
