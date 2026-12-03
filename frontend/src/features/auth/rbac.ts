import type { UserRole } from "@/types/api";

export interface RoleMetadata {
  readonly role: UserRole;
  readonly label: string;
  readonly shortDescription: string;
  readonly accessSummary: string;
  readonly defaultRoute: string;
}

export const ROLE_METADATA: Record<UserRole, RoleMetadata> = {
  student: {
    role: "student",
    label: "Student",
    shortDescription: "Query bylaws & simulate course failure impact.",
    accessSummary: "AI Academic Advisor (own profile)",
    defaultRoute: "/advisor",
  },
  advisor: {
    role: "advisor",
    label: "Advisor",
    shortDescription: "Review priority risks & approve/reject interventions.",
    accessSummary: "Risk, Interventions (Approve/Reject), Advisor",
    defaultRoute: "/risk",
  },
  lecturer: {
    role: "lecturer",
    label: "Lecturer",
    shortDescription: "Monitor course risk signals & intervention status.",
    accessSummary: "Risk, Interventions (Read-Only), Advisor",
    defaultRoute: "/risk",
  },
  admin: {
    role: "admin",
    label: "Admin",
    shortDescription: "View faculty-wide KPIs, trends & cohort decisions.",
    accessSummary: "Admin Dashboard, Risk, Interventions, Advisor",
    defaultRoute: "/admin",
  },
};

export const ALL_ROLES: readonly UserRole[] = ["student", "advisor", "lecturer", "admin"];

export function canAccessRoles(
  userRole: UserRole | null | undefined,
  allowedRoles?: readonly UserRole[],
): boolean {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }
  if (!userRole) {
    return false;
  }
  return allowedRoles.includes(userRole);
}

export function canApproveInterventions(userRole: UserRole | null | undefined): boolean {
  return userRole === "advisor";
}

export function getDefaultRouteForRole(role: UserRole): string {
  return ROLE_METADATA[role].defaultRoute;
}
