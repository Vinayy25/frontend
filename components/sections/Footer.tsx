import Image from "next/image";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-foreground/10 bg-gradient-to-b from-background/40 to-background/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Image src="/logo/logo.png" alt="Wayfinder" width={100} height={32} />
          <span className="text-sm text-foreground/80">Wayfinder</span>
        </div>
        <div className="text-xs text-foreground/60">
          © {new Date().getFullYear()} Wayfinder. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
