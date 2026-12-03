import type { AuthUser, LoginResponse, UserRole } from "@/types/api";

export const DEMO_USERS: Record<UserRole, AuthUser> = {
  student: {
    id: "stu-2023-0412",
    full_name: "Youssef El-Sayed",
    email: "youssef.elsayed@fci.zu.edu.eg",
    role: "student",
    department: "Computer Science",
    title: "Level 4 · Final-Year Student",
  },
  advisor: {
    id: "adv-104",
    full_name: "Dr. Mona Abdelrahman",
    email: "mona.abdelrahman@fci.zu.edu.eg",
    role: "advisor",
    department: "Computer Science",
    title: "Academic Advisor · CS Cohort",
  },
  lecturer: {
    id: "lec-209",
    full_name: "Dr. Tarek Mansour",
    email: "tarek.mansour@fci.zu.edu.eg",
    role: "lecturer",
    department: "Computer Science",
    title: "Course Lecturer · CS 301 Algorithms",
  },
  admin: {
    id: "adm-001",
    full_name: "Prof. Hisham El-Gamal",
    email: "dean.office@fci.zu.edu.eg",
    role: "admin",
    department: "Faculty Administration",
    title: "Vice Dean for Education & Student Affairs",
  },
};

export function buildMockLoginResponse(role: UserRole): LoginResponse {
  const user = DEMO_USERS[role];
  return {
    access_token: `masar-demo-jwt.${role}.2026`,
    token_type: "bearer",
    user,
  };
}
