"use client";

import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { useEffect, useState } from "react";

export function NavbarDemo() {
  const [isAdmin, setIsAdmin] = useState(false);
  const navItems = [
    { name: "Features", link: "#features" },
    { name: "Pricing", link: "#pricing" },
    { name: "Contact", link: "#contact" },
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/check", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) setIsAdmin(!!data.isAdmin);
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative w-full">
      <Navbar>
        {/* Desktop Navigation */}
        <NavBody>
          <NavbarLogo />
          <NavItems items={navItems} />
          <div className="flex items-center gap-4">
            <SignedOut>
              <SignInButton mode="modal">
                <NavbarButton variant="secondary">Login</NavbarButton>
              </SignInButton>
              <SignUpButton mode="modal">
                <NavbarButton variant="primary">Sign Up</NavbarButton>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton
                appearance={{
                  variables: { colorPrimary: "rgb(147 51 234)" },
                  elements: {
                    userButtonBox:
                      "rounded-md border border-foreground/15 bg-background/80 backdrop-blur",
                    userButtonAvatarBox: "ring-1 ring-foreground/15",
                    userButtonPopoverCard:
                      "rounded-xl border border-foreground/10 bg-gradient-to-b from-background/80 to-background/60 backdrop-blur shadow-xl",
                    userButtonPopoverActions: "p-1",
                    userButtonPopoverActionButton:
                      "text-sm rounded-md hover:bg-foreground/5",
                    userButtonPopoverActionButtonIcon: "text-foreground/80",
                    userButtonPopoverFooter: "hidden",
                  },
                }}
              >
                <UserButton.MenuItems>
                  {isAdmin && (
                    <UserButton.Link
                      label="Admin"
                      href="/admin"
                      labelIcon={
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 6v6l4 2M4 12a8 8 0 1116 0 8 8 0 01-16 0z"
                          />
                        </svg>
                      }
                    />
                  )}
                  <UserButton.Link
                    label="History"
                    href="/history"
                    labelIcon={
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    }
                  />
                </UserButton.MenuItems>
              </UserButton>
            </SignedIn>
          </div>
        </NavBody>

        {/* Mobile Navigation */}
        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu isOpen={isMobileMenuOpen}>
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="relative text-neutral-600 dark:text-neutral-300"
              >
                <span className="block">{item.name}</span>
              </a>
            ))}
            <div className="flex w-full flex-col gap-4">
              <SignedOut>
                <SignInButton mode="modal">
                  <NavbarButton
                    onClick={() => setIsMobileMenuOpen(false)}
                    variant="primary"
                    className="w-full"
                  >
                    Login
                  </NavbarButton>
                </SignInButton>
                <SignUpButton mode="modal">
                  <NavbarButton
                    onClick={() => setIsMobileMenuOpen(false)}
                    variant="primary"
                    className="w-full"
                  >
                    Sign Up
                  </NavbarButton>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <div className="flex justify-center">
                  <UserButton
                    appearance={{
                      variables: { colorPrimary: "rgb(147 51 234)" },
                      elements: {
                        userButtonBox:
                          "rounded-md border border-foreground/15 bg-background/80 backdrop-blur",
                        userButtonAvatarBox: "ring-1 ring-foreground/15",
                        userButtonPopoverCard:
                          "rounded-xl border border-foreground/10 bg-gradient-to-b from-background/80 to-background/60 backdrop-blur shadow-xl",
                        userButtonPopoverActions: "p-1",
                        userButtonPopoverActionButton:
                          "text-sm rounded-md hover:bg-foreground/5",
                        userButtonPopoverActionButtonIcon: "text-foreground/80",
                        userButtonPopoverFooter: "hidden",
                      },
                    }}
                  >
                    <UserButton.MenuItems>
                      {isAdmin && (
                        <UserButton.Link
                          label="Admin"
                          href="/admin"
                          labelIcon={
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 6v6l4 2M4 12a8 8 0 1116 0 8 8 0 01-16 0z"
                              />
                            </svg>
                          }
                        />
                      )}
                      <UserButton.Link
                        label="History"
                        href="/history"
                        labelIcon={
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        }
                      />
                    </UserButton.MenuItems>
                  </UserButton>
                </div>
              </SignedIn>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>
    </div>
  );
}

export default NavbarDemo;
