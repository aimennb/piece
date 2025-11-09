import { PrismaAdapter } from "@auth/prisma-adapter";
import { type NextAuthConfig } from "next-auth";
import EmailProvider from "next-auth/providers/email";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { getResend } from "@/lib/email";

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "database"
  },
  pages: {
    signIn: "/login"
  },
  providers: [
    EmailProvider({
      from: process.env.RESEND_FROM_EMAIL,
      sendVerificationRequest: async ({ identifier, url, provider }) => {
        try {
          const resend = getResend();
          await resend.emails.send({
            from: provider.from ?? process.env.RESEND_FROM_EMAIL ?? "login@example.com",
            to: identifier,
            subject: "Connexion à Pièce Autoparts",
            html: `<p>Bonjour,</p><p>Cliquez sur le lien suivant pour vous connecter : <a href="${url}">${url}</a></p>`
          });
        } catch (error) {
          console.warn("Unable to send login email", error);
        }
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ""
    })
  ],
  callbacks: {
    session: async ({ session, user }) => {
      if (session.user) {
        session.user.id = user.id;
        session.user.role = user.role;
      }
      return session;
    },
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = user.role;
      }
      return token;
    }
  }
};
