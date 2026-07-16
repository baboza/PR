"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Screen } from "../schema";
import Link from "next/link";

export function ScreenList({ screens, onSettings }: { screens: Screen[], onSettings?: (screen: Screen) => void }) {
  return (
    <div className="rounded-md border border-slate-800 bg-slate-900 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Screen Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Current Playlist</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {screens.map((screen) => (
            <TableRow key={screen.id}>
              <TableCell className="font-medium text-slate-200">{screen.name}</TableCell>
              <TableCell className="text-slate-400">
                {screen.building}, Fl. {screen.floor}
              </TableCell>
              <TableCell>
                {(() => {
                  const lastSeenTime = screen.lastSeen ? new Date(screen.lastSeen).getTime() : 0;
                  const isOnline = (Date.now() - lastSeenTime) < 120000; // 2 minutes
                  return (
                    <Badge variant={isOnline ? "success" : "destructive"} className="flex w-fit items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-brand-400 animate-pulse' : 'bg-red-200'}`} />
                      {isOnline ? "ONLINE" : "OFFLINE"}
                    </Badge>
                  );
                })()}
              </TableCell>
              <TableCell className="text-slate-400">{screen.currentPlaylist || "-"}</TableCell>
              <TableCell className="text-right">
                <Link 
                  href={`/screen/${screen.id}`}
                  target="_blank"
                  className="text-blue-400 hover:text-blue-300 text-sm font-medium mr-4"
                >
                  Launch
                </Link>
                <button className="text-brand-400 hover:text-brand-300 text-sm font-medium mr-4">
                  Manage
                </button>
                <button 
                  onClick={() => onSettings?.(screen)}
                  className="text-slate-400 hover:text-slate-300 text-sm font-medium"
                >
                  Settings
                </button>
              </TableCell>
            </TableRow>
          ))}
          {screens.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                No screens registered yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
