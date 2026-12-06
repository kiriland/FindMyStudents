"use client";

import type { MouseEvent } from "react";

import { signOut } from "aws-amplify/auth";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { buttonClass } from "@/components/ui/button";
import Logo from "@/components/ui/Logo";
import { withReturnTo } from "@/features/auth/return-to";
import { keepReturnTo } from "@/features/auth/return-to-browser";
import { useAuth } from "@/features/auth/useAuth";
import { DISCOVERY_PATH } from "@/features/courses/course-model";
import { profileHref } from "@/features/profiles/profile-model";

import AccountMenu from "./AccountMenu";

// The bar turns solid once the page scrolls under it. The server and hydration
// render it at the top of the page.
function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => {
    window.removeEventListener("scroll", onChange);
  };
}
const isScrolled = () => window.scrollY > 8;
const atTop = () => false;

const AUTH_PATHS = [
  "/login",
  "/signup",
  "/confirm-signup",
  "/reset-password",
  "/confirm-reset-password",
];

/**
 * Where Log in and Sign up should lead, so a student lands back on the page
 * they were on: a course, a profile or their search. Auth pages pass along
 * the return path they already carry. Read at click time, since the search
 * in the URL changes as the student types.
 */
function authHref(path: string) {
  const { pathname, search } = window.location;
  if (AUTH_PATHS.includes(pathname)) {
    return keepReturnTo(path);
  }
  const here = `${pathname}${search}`;
  return withReturnTo(path, here === "/" ? null : here);
}

/**
 * The navbar follows the student's goals: the logo, then Log in and Sign up
 * for visitors, or the Dashboard (course search) and the account menu once
 * signed in. How it works, Offer help and Questions are in the footer.
 */
export default function Navbar({
  profileBadge,
}: {
  /** Shown on the account menu, such as a count of pending requests. */
  profileBadge?: React.ReactNode;
}) {
  const { account, isLoading, error } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled, atTop);
  const pathname = usePathname();
  const router = useRouter();

  const alertMessage = error ?? logoutError;
  // Course pages are reached from the Dashboard, so they keep it highlighted.
  const onDashboard =
    pathname === DISCOVERY_PATH || pathname.startsWith("/courses/");

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    setLogoutError("");
    setLoggingOut(true);

    try {
      await signOut();
      router.push("/");
      // Re-render server pages so signed-in content leaves the screen.
      router.refresh();
    } catch {
      setLogoutError("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  // A plain click follows the link with the current page as its return path.
  // Modified clicks (new tab, new window) keep the link's own href.
  function returnHere(path: string) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      router.push(authHref(path));
    };
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[background-color,box-shadow] duration-250 ${
        scrolled
          ? "bg-surface/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-[14px] backdrop-saturate-[1.4]"
          : "bg-canvas"
      }`}
    >
      <nav aria-label="Main" className="wrap flex h-[68px] items-center gap-3">
        {/* Signed in, narrow phones show the mark alone to make room for Dashboard. */}
        <Logo compact={Boolean(account)} />

        <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-1.5">
          {isLoading && (
            <span
              role="status"
              className="h-10 w-[68px] animate-pulse rounded-full bg-well sm:w-40"
            >
              <span className="sr-only">Loading account…</span>
            </span>
          )}
          {!isLoading && account && (
            <>
              <Link
                href={DISCOVERY_PATH}
                aria-current={onDashboard ? "page" : undefined}
                className={buttonClass({
                  variant: "ghost",
                  className:
                    "max-sm:px-3 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-strong",
                })}
              >
                Dashboard
              </Link>
              <AccountMenu
                email={account.email}
                profileHref={profileHref(account.userId)}
                profileBadge={profileBadge}
                onLogout={() => {
                  void handleLogout();
                }}
                loggingOut={loggingOut}
              />
            </>
          )}
          {!isLoading && !account && (
            <>
              <Link
                href="/login"
                onClick={returnHere("/login")}
                aria-current={pathname === "/login" ? "page" : undefined}
                className={buttonClass({
                  variant: "ghost",
                  className:
                    "max-sm:px-2.5 max-[360px]:px-2 max-[360px]:text-sm aria-[current=page]:text-brand-strong",
                })}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                onClick={returnHere("/signup")}
                aria-current={pathname === "/signup" ? "page" : undefined}
                className={buttonClass({
                  className:
                    "max-sm:px-3.5 max-[360px]:px-3 max-[360px]:text-sm",
                })}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>

      {alertMessage && (
        <div
          role="alert"
          className="border-t border-red-200 bg-danger-soft px-4 py-3 text-center text-sm text-danger"
        >
          {alertMessage}
        </div>
      )}
    </header>
  );
}
