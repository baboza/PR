import { NextRequest, NextResponse } from "next/server";
import { getScheduleEventById } from "@/lib/api/schedule";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const id = params.id;
  const tenantId = req.nextUrl.searchParams.get("tenantId") || "t-msu-music";

  if (!id) {
    return new NextResponse("Missing event ID", { status: 400 });
  }

  try {
    const event = await getScheduleEventById(tenantId, id);
    
    if (!event) {
      return new NextResponse("Event not found", { status: 404 });
    }

    // Format for ICS
    // Date formatting: YYYYMMDDTHHMMSSZ
    const formatDate = (dateStr: string, timeStr: string) => {
      // dateStr: YYYY-MM-DD
      // timeStr: HH:MM
      const d = new Date(`${dateStr}T${timeStr}:00+07:00`); // Assuming UTC+7 for Thailand
      return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    const start = formatDate(event.date, event.startTime);
    let end;
    if (event.endTime) {
      end = formatDate(event.date, event.endTime);
    } else {
      // Default to 1 hour if no end time
      const d = new Date(`${event.date}T${event.startTime}:00+07:00`);
      d.setHours(d.getHours() + 1);
      end = d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    }
    
    const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Smart PR Platform//MSU Music//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${event.id}@smartpr.msu.ac.th`,
      `DTSTAMP:${now}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description || ""}`,
      `LOCATION:${event.location}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    return new NextResponse(icsContent, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="event-${event.id}.ics"`,
      }
    });
  } catch (error) {
    console.error("Calendar API Error:", error);
    return new NextResponse(`Failed to generate calendar: ${(error as Error).message || error}`, { status: 500 });
  }
}
