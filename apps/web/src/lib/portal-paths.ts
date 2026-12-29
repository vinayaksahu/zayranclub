/**
 * Non-guessable portal route paths for ZayranClub.
 * Keep this file as the single source of truth for all auth and admin routes.
 * Legacy predictable paths (/login, /register, /rpwd, /adminlogin, /superrootadminlogin, /admin)
 * return 404 Not Found.
 */

export const PORTAL_PATHS = {
  // Super Root Admin (Zero-Knowledge Supervisor) — keep private
  superRootLogin: "/sr-7x4m9q2k8w5n3p-gate",
  superRootPanel: "/sr-7x4m9q2k8w5n3p",

  // Branch Admin & Sub-Admin (Finance / Support) — share only with authorized staff
  adminLogin: "/ad-3v8c5r9j2t6h4y-gate",
  adminPanel: "/ad-3v8c5r9j2t6h4y",
  adminRecover: "/ad-3v8c5r9j2t6h4y-recover",

  // Member (Player)
  memberLogin: "/mb-9z4p2k7w6m3d8x-signin",
  memberRegister: "/mb-9z4p2k7w6m3d8x-signup",
  memberRecover: "/mb-9z4p2k7w6m3d8x-recover",
} as const;

export function isSecretAdminPath(pathname: string): boolean {
  return (
    pathname.startsWith(PORTAL_PATHS.superRootPanel) ||
    pathname.startsWith(PORTAL_PATHS.adminPanel) ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/superrootadminlogin")
  );
}

export function isMemberAuthPath(pathname: string): boolean {
  return (
    pathname === PORTAL_PATHS.memberLogin ||
    pathname === PORTAL_PATHS.memberRegister ||
    pathname === PORTAL_PATHS.memberRecover
  );
}
