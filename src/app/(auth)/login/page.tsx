"use client";

import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold">Connexion</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Connectez-vous avec votre adresse email ou votre compte Google.
      </p>
      <div className="mt-8 space-y-4">
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget as HTMLFormElement;
            const email = (form.elements.namedItem("email") as HTMLInputElement).value;
            await signIn("email", { email });
          }}
        >
          <label className="block text-sm font-medium" htmlFor="email">
            Adresse email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            className="w-full rounded-md border px-3 py-2"
            placeholder="vous@example.com"
          />
          <button type="submit" className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Recevoir un lien magique
          </button>
        </form>
        <button
          onClick={() => signIn("google")}
          className="w-full rounded-md border px-4 py-2 text-sm font-semibold"
        >
          Continuer avec Google
        </button>
      </div>
    </div>
  );
}
