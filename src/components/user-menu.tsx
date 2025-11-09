"use client";

import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";

export function UserMenu() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span className="text-sm">Chargement...</span>;
  }

  if (!session) {
    return (
      <button onClick={() => signIn()} className="rounded-md border px-3 py-1 text-xs">
        Connexion
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <Link href="/compte">{session.user?.name ?? session.user?.email}</Link>
      <button onClick={() => signOut()} className="rounded-md border px-3 py-1 text-xs">
        Déconnexion
      </button>
    </div>
  );
}
