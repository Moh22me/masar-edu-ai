import type { UserRole } from "@/types/api";

export interface NavRouteItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly description: string;
  /** If omitted, visible to all visitors (including unauthenticated). */
  readonly allowedRoles?: readonly UserRole[];
}

/**
 * Centralized navigation registry for Masar EDU AI Core Frontend.
 *
 * Extension Point:
 * Future feature modules developed on separate branches can be registered
 * here by appending a NavRouteItem entry without modifying Navbar internals.
 */
export const NAV_ROUTES: readonly NavRouteItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    description: "Platform overview and core decision pillars",
  },
  {
    id: "risk",
    label: "Risk",
    href: "/risk",
    description: "Priority = Failure Probability x Academic Impact",
    allowedRoles: ["advisor", "lecturer", "admin"],
  },
  {
    id: "interventions",
    label: "Interventions",
    href: "/interventions",
    description: "Advisor-approved intervention workflow and audit trail",
    allowedRoles: ["advisor", "lecturer", "admin"],
  },
  {
    id: "advisor",
    label: "Advisor",
    href: "/advisor",
    description: "Regulation-grounded AI Academic Advisor with citations",
    allowedRoles: ["student", "advisor", "lecturer", "admin"],
  },
  {
    id: "admin",
    label: "Admin",
    href: "/admin",
    description: "Faculty decision dashboard and cohort trends",
    allowedRoles: ["admin"],
  },
  {
    id: "attendance",
    label: "Attendance",
    href: "/attendance",
    description: "QR Attendance with server-side geofence verification",
    allowedRoles: ["student", "lecturer"],
  },
  {
    id: "quizzes",
    label: "Quizzes",
    href: "/quizzes",
    description: "Timed MCQ quizzes with server-side grading and analytics",
    allowedRoles: ["student", "lecturer"],
  },
  {
    id: "ai-lab",
    label: "AI Lab",
    href: "/ai-lab",
    description: "Live AI model demo: risk model, interventions and the bylaw advisor",
  },
];
