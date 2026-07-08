'use client';

import { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { Appointment, AppointmentStatus, updateAppointmentStatus } from "@/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { RescheduleModal } from "./reschedule-modal";

const statusColors: Record<AppointmentStatus, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  checked_in: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  no_show: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const statusLabels: Record<AppointmentStatus, string> = {
  scheduled: "Scheduled",
  checked_in: "Checked In",
  completed: "Completed",
  no_show: "No Show",
};

interface AppointmentsTableProps {
  data: Appointment[];
  simulateFailure: boolean;
  filterLocation?: string;
  filterStatus?: string;
}

export function AppointmentsTable({ data, simulateFailure }: AppointmentsTableProps) {
  const queryClient = useQueryClient();
  const [sorting, setSorting] = useState<SortingState>([{ id: "appointmentTime", desc: false }]);
  const [rescheduleData, setRescheduleData] = useState<Appointment | null>(null);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      updateAppointmentStatus(id, status, simulateFailure),
    onMutate: async (newAppointment) => {
      await queryClient.cancelQueries({ queryKey: ["appointments"] });
      const previousAppointments = queryClient.getQueryData<Appointment[]>(["appointments"]);

      // Optimistically update to the new value
      queryClient.setQueryData<Appointment[]>(["appointments"], (old) =>
        old?.map((app) =>
          app.id === newAppointment.id ? { ...app, status: newAppointment.status } : app
        )
      );

      return { previousAppointments };
    },
    onError: (err, newAppointment, context) => {
      queryClient.setQueryData(["appointments"], context?.previousAppointments);
      toast.error(`Operation Failed: ${err.message}`, { 
        duration: 5000,
        style: { background: '#dc2626', color: '#ffffff', border: 'none' },
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onSuccess: () => {
      toast.success("Status updated successfully");
    }
  });

  const columns = useMemo<ColumnDef<Appointment>[]>(() => [
    {
      accessorKey: "patientName",
      header: "Patient",
    },
    {
      accessorKey: "location",
      header: "Location",
    },
    {
      accessorKey: "practitioner",
      header: "Practitioner",
    },
    {
      accessorKey: "appointmentTime",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4 h-10 px-4 flex items-center gap-1 uppercase tracking-wider font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-zinc-700/50 text-sm cursor-pointer"
          >
            Time
            {column.getIsSorted() === "asc" ? " ↑" : column.getIsSorted() === "desc" ? " ↓" : " ↕"}
          </Button>
        );
      },
      cell: ({ row }) => format(parseISO(row.getValue("appointmentTime")), "PPp"),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const appointment = row.original;
        return (
          <Select
            value={appointment.status}
            onValueChange={(val) =>
              val && statusMutation.mutate({ id: appointment.id, status: val as AppointmentStatus })
            }
          >
            <SelectTrigger className={`w-40 h-8 text-base md:text-base cursor-pointer ${statusColors[appointment.status]}`}>
              <SelectValue>{statusLabels[appointment.status]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="scheduled" className="text-base md:text-base cursor-pointer">Scheduled</SelectItem>
              <SelectItem value="checked_in" className="text-base md:text-base cursor-pointer">Checked In</SelectItem>
              <SelectItem value="completed" className="text-base md:text-base cursor-pointer">Completed</SelectItem>
              <SelectItem value="no_show" className="text-base md:text-base cursor-pointer">No Show</SelectItem>
            </SelectContent>
          </Select>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <Button 
          variant="secondary" 
          className="text-base h-8 px-4 font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border-0 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors shadow-sm"
          onClick={() => setRescheduleData(row.original)}
        >
          Reschedule
        </Button>
      ),
    },
  ], [statusMutation]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
    onSortingChange: setSorting,
  });

  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No appointments found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <RescheduleModal
        appointment={rescheduleData}
        isOpen={!!rescheduleData}
        onClose={() => setRescheduleData(null)}
        simulateFailure={simulateFailure}
      />
    </div>
  );
}
