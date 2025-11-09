import Link from "next/link";
import { UserMenu } from "@/components/user-menu";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b bg-white/80 backdrop-blur">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-semibold">
          Pièce Autoparts
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/catalogue" className="hover:text-primary">
            Catalogue
          </Link>
          <Link href="/panier" className="hover:text-primary">
            Panier
          </Link>
          <Link href="/compte" className="hover:text-primary">
            Compte
          </Link>
          <ThemeToggle />
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
