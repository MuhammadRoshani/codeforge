"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// icons
import { FaHome, FaMicrophone } from "react-icons/fa";
import { FaRegCircleUser } from "react-icons/fa6";
import { IoSchool } from "react-icons/io5";
import { MdArticle } from "react-icons/md";
import { BsCart3 } from "react-icons/bs";
import { LuUserRound, LuBookOpen } from "react-icons/lu";
import { PiCaretRight } from "react-icons/pi";
import { RiLogoutBoxLine } from "react-icons/ri";
import { TbCertificate } from "react-icons/tb";
import { FiMenu, FiX } from "react-icons/fi";

import useAuth from "@/hooks/useAuth";
import useCart from "@/hooks/useCart";
import { usePathname } from "next/navigation";
import Swal from "sweetalert2";
import Image from "next/image";
import Link from "next/link";

import styles from "./Header.module.css";

/**
 * Main navigation header.
 *
 * - Displays the primary navigation links, authentication controls,
 * user profile menu, and shopping cart access.
 * - Authentication state is managed through the custom useAuth hook,
 * while shopping cart state and the cart item count are managed through
 * the Redux Toolkit cart store via the custom useCart hook.
 * - The current pathname is used to highlight the active navigation link.
 * - Logout actions require user confirmation through SweetAlert2 before
 * the authentication logout function is executed.
 * - On mobile devices and small tablets, the desktop navigation is replaced
 * with an accessible offcanvas menu.
 */

interface UserProfileMenuProps {
  logout: () => void | Promise<void>;
}

export default function Header() {
  // Retrieves the authenticated user, loading state, and logout action.
  const { user, isLoading, logout } = useAuth();

  // Retrieves the current number of items stored in the Redux cart.
  const { cartCount } = useCart();

  // Retrieves the current route for active navigation styling.
  const pathname = usePathname();

  // Controls the visibility of the mobile offcanvas navigation.
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Keeps the mobile menu mounted while its closing animation is running.
  const [isMobileMenuMounted, setIsMobileMenuMounted] = useState(false);

  // Stores the closing animation timeout so it can be cleared when necessary.
  const closeAnimationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // References the mobile menu toggle and close buttons for keyboard accessibility.
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Remembers the previous route to detect actual navigation changes.
  const previousPathnameRef = useRef(pathname);

  /**
   * Opens the mobile navigation menu.
   *
   * Clears any pending closing timeout so the menu can be reopened
   * smoothly even while its closing animation is still running.
   */
  const openMobileMenu = useCallback((): void => {
    if (closeAnimationTimeoutRef.current !== null) {
      clearTimeout(closeAnimationTimeoutRef.current);
      closeAnimationTimeoutRef.current = null;
    }

    setIsMobileMenuMounted(true);
    setIsMobileMenuOpen(true);
  }, []);

  /**
   * Closes the mobile navigation menu.
   *
   * The menu remains mounted until its closing animation finishes.
   * After that, it is removed from the page.
   */
  const closeMobileMenu = useCallback((): void => {
    setIsMobileMenuOpen(false);

    // Clears a previous timeout before starting a new closing animation.
    if (closeAnimationTimeoutRef.current !== null) {
      clearTimeout(closeAnimationTimeoutRef.current);
      closeAnimationTimeoutRef.current = null;
    }

    // Respects the user's reduced-motion accessibility preference.
    const closeAnimationDuration = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
      ? 0
      : 250;

    // Immediately removes the menu when animations are disabled.
    if (closeAnimationDuration === 0) {
      setIsMobileMenuMounted(false);
      return;
    }

    // Removes the menu only after its closing animation has finished.
    closeAnimationTimeoutRef.current = setTimeout(() => {
      setIsMobileMenuMounted(false);
      closeAnimationTimeoutRef.current = null;
    }, closeAnimationDuration);
  }, []);

  // Closes the mobile menu when the current route changes.
  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;
      closeMobileMenu();
    }
  }, [pathname, closeMobileMenu]);

  /**
   * Locks page scrolling while the mobile navigation is open.
   *
   * Also supports closing the menu with the Escape key and automatically
   * closes it when the viewport reaches the desktop breakpoint.
   */
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    };

    const handleResize = (): void => {
      if (window.innerWidth > 900) {
        closeMobileMenu();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    // Moves keyboard focus to the close button when the menu opens.
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);

      // Returns keyboard focus to the menu toggle after the menu closes.
      menuToggleRef.current?.focus();
    };
  }, [isMobileMenuOpen, closeMobileMenu]);

  // Clears the closing timeout if the Header component unmounts.
  useEffect(() => {
    return () => {
      if (closeAnimationTimeoutRef.current !== null) {
        clearTimeout(closeAnimationTimeoutRef.current);
      }
    };
  }, []);

  /**
   * Displays a confirmation dialog before logging the user out.
   *
   * The actual logout function is executed only when the user confirms
   * the action through the SweetAlert2 dialog.
   */
  const handleLogout = async (): Promise<void> => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, log me out",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
      focusCancel: true,
      customClass: {
        popup: "deleteCourseAlert",
        confirmButton: "deleteConfirmButton",
        cancelButton: "deleteCancelButton",
      },
    });

    if (result.isConfirmed) {
      await logout();
    }
  };

  // Closes the mobile menu before displaying the logout confirmation dialog.
  const handleMobileLogout = async (): Promise<void> => {
    closeMobileMenu();
    await handleLogout();
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerTop}>
        <Image
          src="/images/CodeForge-logo.png"
          alt="CodeForge Logo"
          className={styles.logo}
          width={60}
          height={60}
          priority
        />

        {/* Desktop navigation */}
        <ul>
          <li>
            <Link
              href="/"
              className={pathname === "/" ? styles.activeLink : ""}
            >
              <FaHome />
              <span>Home</span>
            </Link>
          </li>

          <li>
            <Link
              href="/courses"
              className={pathname === "/courses" ? styles.activeLink : ""}
            >
              <IoSchool />
              <span>Courses</span>
            </Link>
          </li>

          <li>
            <Link
              href="/podcast"
              className={pathname === "/podcast" ? styles.activeLink : ""}
            >
              <FaMicrophone />
              <span>Podcast</span>
            </Link>
          </li>

          <li>
            <Link
              href="/articles"
              className={pathname === "/articles" ? styles.activeLink : ""}
            >
              <MdArticle />
              <span>Articles</span>
            </Link>
          </li>
        </ul>

        <div className={styles.headerActions}>
          {/* Desktop authentication controls */}
          <div className={styles.desktopAccount}>
            {isLoading ? (
              // Displays a loading placeholder while authentication state is being resolved.
              <div className={styles.skeletonAvatar}></div>
            ) : user ? (
              // Displays the authenticated user's profile menu.
              <div className={`${styles.cardIconWrapper} ${styles.userIcon}`}>
                <LuUserRound />
                <UserProfileMenu logout={handleLogout} />
              </div>
            ) : (
              // Displays the authentication link for unauthenticated users.
              <Link href="/auth" className={styles.authBtn}>
                Log in | Sign up
              </Link>
            )}
          </div>

          {/* Displays the shopping cart icon and the current cart item count. */}
          <Link href="/cart" aria-label="Shopping cart">
            <div
              className={`${styles.cardIconWrapper} ${styles.cartIconWrapper}`}
            >
              {cartCount > 0 && (
                <div className={styles.cartCount}>{cartCount}</div>
              )}

              <BsCart3 />
            </div>
          </Link>

          {/* Mobile navigation toggle */}
          <button
            ref={menuToggleRef}
            type="button"
            className={styles.menuToggle}
            aria-label="Open navigation menu"
            aria-controls="mobile-navigation"
            aria-expanded={isMobileMenuOpen}
            onClick={openMobileMenu}
          >
            <FiMenu />
          </button>
        </div>
      </div>

      {/* Mobile offcanvas navigation */}
      {isMobileMenuMounted && (
        <>
          {/* Closes the menu when the user clicks outside the offcanvas panel. */}
          <button
            type="button"
            className={`${styles.mobileMenuOverlay} ${
              isMobileMenuOpen
                ? styles.mobileMenuOverlayOpen
                : styles.mobileMenuOverlayClosing
            }`}
            aria-label="Close navigation menu"
            tabIndex={-1}
            onClick={closeMobileMenu}
          />

          <aside
            id="mobile-navigation"
            className={`${styles.mobileMenu} ${
              isMobileMenuOpen
                ? styles.mobileMenuOpen
                : styles.mobileMenuClosing
            }`}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            aria-hidden={!isMobileMenuOpen}
          >
            <div className={styles.mobileMenuHeader}>
              <Image
                src="/images/CodeForge-logo.png"
                alt="CodeForge Logo"
                className={styles.mobileMenuLogo}
                width={60}
                height={60}
              />

              <button
                ref={closeButtonRef}
                type="button"
                className={styles.mobileMenuClose}
                aria-label="Close navigation menu"
                onClick={closeMobileMenu}
              >
                <FiX />
              </button>
            </div>

            <nav
              className={styles.mobileMenuContent}
              aria-label="Main navigation"
            >
              <ul className={styles.mobileNav}>
                <li>
                  <Link
                    href="/"
                    className={`${styles.mobileNavLink} ${
                      pathname === "/" ? styles.activeLink : ""
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <FaHome />
                    <span>Home</span>
                  </Link>
                </li>

                <li>
                  <Link
                    href="/courses"
                    className={`${styles.mobileNavLink} ${
                      pathname === "/courses" ? styles.activeLink : ""
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <IoSchool />
                    <span>Courses</span>
                  </Link>
                </li>

                <li>
                  <Link
                    href="/podcast"
                    className={`${styles.mobileNavLink} ${
                      pathname === "/podcast" ? styles.activeLink : ""
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <FaMicrophone />
                    <span>Podcast</span>
                  </Link>
                </li>

                <li>
                  <Link
                    href="/articles"
                    className={`${styles.mobileNavLink} ${
                      pathname === "/articles" ? styles.activeLink : ""
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <MdArticle />
                    <span>Articles</span>
                  </Link>
                </li>

                <li>
                  <Link
                    href="/cart"
                    className={`${styles.mobileNavLink} ${
                      pathname === "/cart" ? styles.activeLink : ""
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <BsCart3 />
                    <span>Shopping cart</span>

                    {cartCount > 0 && (
                      <span className={styles.mobileCartCount}>
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </li>
              </ul>

              {/* Mobile authentication and profile links */}
              <div className={styles.mobileAccountSection}>
                {isLoading ? (
                  // Displays a loading placeholder while authentication state is being resolved.
                  <div className={styles.mobileAuthLoading}>
                    <div className={styles.skeletonAvatar}></div>
                    <span>Loading account...</span>
                  </div>
                ) : user ? (
                  // Displays profile navigation links for authenticated users.
                  <>
                    <p className={styles.mobileSectionTitle}>My Account</p>

                    <Link
                      href="/profile"
                      className={styles.mobileAccountLink}
                      onClick={closeMobileMenu}
                    >
                      <FaRegCircleUser />
                      <span>Profile</span>
                    </Link>

                    <Link
                      href="/profile"
                      className={styles.mobileAccountLink}
                      onClick={closeMobileMenu}
                    >
                      <LuBookOpen />
                      <span>My courses</span>
                    </Link>

                    <Link
                      href="/profile"
                      className={styles.mobileAccountLink}
                      onClick={closeMobileMenu}
                    >
                      <TbCertificate />
                      <span>My license</span>
                    </Link>

                    <button
                      type="button"
                      className={styles.mobileLogoutButton}
                      onClick={handleMobileLogout}
                    >
                      <RiLogoutBoxLine />
                      <span>Log out</span>
                    </button>
                  </>
                ) : (
                  // Displays the authentication link for unauthenticated users.
                  <Link
                    href="/auth"
                    className={`${styles.authBtn} ${styles.mobileAuthBtn}`}
                    onClick={closeMobileMenu}
                  >
                    Log in | Sign up
                  </Link>
                )}
              </div>
            </nav>
          </aside>
        </>
      )}
    </header>
  );
}

/**
 * User profile dropdown menu.
 *
 * Provides navigation links to the user's profile, enrolled courses,
 * and certificates, along with the logout action.
 */

function UserProfileMenu({ logout }: UserProfileMenuProps) {
  return (
    <div className={styles.userProfileMenu}>
      <ul>
        <li>
          <Link href="/profile">
            <div className={styles.item}>
              <p>
                <FaRegCircleUser />
                <span>Profile</span>
              </p>

              <PiCaretRight className={styles.caretIcon} />
            </div>
          </Link>
        </li>

        <li>
          <Link href="/profile">
            <div className={styles.item}>
              <p>
                <LuBookOpen />
                <span>My courses</span>
              </p>

              <PiCaretRight className={styles.caretIcon} />
            </div>
          </Link>
        </li>

        <li>
          <Link href="/profile">
            <div className={styles.item}>
              <p>
                <TbCertificate />
                <span>My license</span>
              </p>

              <PiCaretRight className={styles.caretIcon} />
            </div>
          </Link>
        </li>

        <li>
          <button type="button" className={styles.menuButton} onClick={logout}>
            <p>
              <RiLogoutBoxLine />
              <span>Log out</span>
            </p>

            <PiCaretRight className={styles.caretIcon} />
          </button>
        </li>
      </ul>
    </div>
  );
}
