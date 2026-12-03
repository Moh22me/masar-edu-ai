import type {
  AttendanceRecord,
  AttendanceSession,
  CourseItem,
} from "@/types/api";

export const DEFAULT_MASAR_COURSES: readonly CourseItem[] = [
  {
    id: "cs-301",
    code: "CS 301",
    name: "Algorithms",
    department: "Computer Science",
    is_once_a_year: true,
    enrolled_count: 3,
  },
  {
    id: "cs-210",
    code: "CS 210",
    name: "Databases",
    department: "Information Systems",
    is_once_a_year: false,
    enrolled_count: 2,
  },
  {
    id: "cs-450",
    code: "CS 450",
    name: "Capstone",
    department: "Computer Science",
    is_once_a_year: true,
    enrolled_count: 2,
  },
  {
    id: "ma-201",
    code: "MA 201",
    name: "Discrete Math",
    department: "Computer Science",
    is_once_a_year: false,
    enrolled_count: 2,
  },
];

export const mockAttendanceSessions: AttendanceSession[] = [
  {
    id: "att-ses-demo01",
    course_id: "cs-301",
    course_code: "CS 301",
    course_name: "Algorithms",
    lecturer_id: "lec-209",
    center_lat: 30.5852,
    center_lng: 31.502,
    radius_meters: 65,
    qr_interval_seconds: 15,
    status: "active",
    created_at: "2026-12-01T09:00:00Z",
    closed_at: null,
    present_count: 1,
    provisional_count: 1,
    absent_count: 0,
  },
];

export const mockAttendanceRecords: AttendanceRecord[] = [
  {
    id: "att-rec-demo01",
    session_id: "att-ses-demo01",
    student_id: "stu-2023-0412",
    student_name: "Youssef El-Sayed",
    student_email: "youssef.elsayed@fci.zu.edu.eg",
    course_id: "cs-301",
    course_code: "CS 301",
    course_name: "Algorithms",
    status: "Present",
    distance_meters: 14.2,
    location_permission: "granted",
    review_note: null,
    reviewed_by: null,
    reviewed_at: null,
    scanned_at: "2026-12-01T09:03:10Z",
  },
  {
    id: "att-rec-demo02",
    session_id: "att-ses-demo01",
    student_id: "stu-2025-1108",
    student_name: "Mariam Hassan",
    student_email: "mariam.hassan@fci.zu.edu.eg",
    course_id: "cs-301",
    course_code: "CS 301",
    course_name: "Algorithms",
    status: "Provisional",
    distance_meters: 112.5,
    location_permission: "granted",
    review_note: null,
    reviewed_by: null,
    reviewed_at: null,
    scanned_at: "2026-12-01T09:04:45Z",
  },
];

export function computePreviewHaversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
}
