
"use client";

import "./globals.css";
import Navbar from "./components/Navbar";

import { useEffect, useState } from "react";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import { onAuthStateChanged } from "firebase/auth";

import { auth } from "./firebase";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [checkingAccess, setCheckingAccess] = useState(true);

  // =========================================================
  // PUBLIC ROUTES - NO LOGIN REQUIRED
  // =========================================================

  const isPublicRoute =
    pathname === "/login" ||
    pathname === "/privacy-policy" ||
    pathname === "/delete-account";

  // =========================================================
  // ROUTE / TERMS ACCESS CONTROL
  // =========================================================

  useEffect(() => {

    // Public pages do not require authentication.
    if (isPublicRoute) {
      setCheckingAccess(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {

        // Everything else requires Google authentication.
        if (!firebaseUser) {
          setCheckingAccess(false);
          router.replace("/login");
          return;
        }

        // Terms page is available to authenticated users.
        if (pathname === "/terms") {
          setCheckingAccess(false);
          return;
        }

        // Check user-specific Terms acceptance.
        const accepted =
          localStorage.getItem(
            `termsAccepted_${firebaseUser.uid}`
          ) === "true";

        if (!accepted) {
          setCheckingAccess(false);
          router.replace("/terms");
          return;
        }

        // User is authenticated and has accepted Terms.
        setCheckingAccess(false);
      }
    );

    return () => {
      unsubscribe();
    };

  }, [pathname, router, isPublicRoute]);

  // =========================================================
  // ACCESS CHECKING SCREEN
  // =========================================================

  if (checkingAccess && !isPublicRoute) {
    return (
      <html lang="en">
        <head>
          <link rel="manifest" href="/manifest.json" />

          <meta
            name="theme-color"
            content="#f97316"
          />

          <link
            rel="apple-touch-icon"
            href="/icon-192.png"
          />
        </head>

        <body className="bg-black text-white">
          <main className="min-h-screen flex items-center justify-center bg-black">
            <div className="text-center">
              <div className="text-3xl font-black text-orange-500">
                RideMate 🏍️
              </div>

              <p className="text-zinc-500 mt-3">
                Checking access...
              </p>
            </div>
          </main>
        </body>
      </html>
    );
  }

  // =========================================================
  // HIDE NAVBAR ON LOGIN + TERMS
  // =========================================================

  const hideNavbar =
    pathname === "/login" ||
    pathname === "/terms";

  return (
    <html lang="en">
      <head>
        <link
          rel="manifest"
          href="/manifest.json"
        />

        <meta
          name="theme-color"
          content="#f97316"
        />

        <link
          rel="apple-touch-icon"
          href="/icon-192.png"
        />
      </head>

      <body>
        {!hideNavbar && <Navbar />}

        {children}
      </body>
    </html>
  );
}
