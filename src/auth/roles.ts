export const USER_ROLES = ['ADMIN', 'GUARDA', 'INSTRUCTOR'] as const;

export type UserRole = (typeof USER_ROLES)[number];