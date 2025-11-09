# Pièce Autoparts

Pièce Autoparts est un MVP e-commerce Next.js dédié à la vente de pièces détachées auto et moto pour le marché français. Le projet fournit un catalogue filtrable, des fiches produit optimisées SEO, un panier persistant, un checkout Stripe, une gestion des comptes clients et une interface d'administration minimaliste.

## Stack principale

- [Next.js 15](https://nextjs.org/) (App Router) & TypeScript
- [Tailwind CSS](https://tailwindcss.com/) + composants inspirés de shadcn/ui
- [Prisma](https://www.prisma.io/) + PostgreSQL (Neon recommandé)
- Authentification via [NextAuth](https://next-auth.js.org/) (email magique + Google OAuth)
- Paiements via [Stripe](https://stripe.com/) (Payment Intents, webhooks, Stripe Tax activable)
- Stockage d'images via [UploadThing](https://uploadthing.com/)
- Emails transactionnels avec [Resend](https://resend.com/)

## Fonctionnalités clés

- Catalogue public avec filtres (marque, catégorie, prix, texte, OEM) et tri.
- Fiche produit enrichie (galerie, prix TTC, stock, compatibilités, JSON-LD Product).
- Panier stocké en cookie signé et checkout Stripe avec calcul de frais de port (paliers poids).
- Comptes clients (NextAuth) avec historique de commandes.
- Interface admin (rôles ADMIN/STAFF) : gestion produits, import CSV, gestion commandes, upload images.
- API RESTful (`/api/products`, `/api/cart`, `/api/checkout`, `/api/admin/import`, `/api/stripe/webhook`).
- Email de confirmation de commande et email de connexion par lien magique (Resend).
- SEO de base : `<Metadata>`, sitemap, robots, OpenGraph, JSON-LD.
- Sécurité : validation Zod, rate limiting simple, webhooks Stripe signés, middleware de rôles.
- Tests (Vitest + Testing Library) sur un composant et deux endpoints.
- Pages légales placeholders + bannière cookies (placeholder conformité RGPD).

## Prérequis

- Node.js 20+
- PostgreSQL 15+ (Neon conseillé) ou base compatible
- Compte Stripe avec clés API + webhook
- Compte Google OAuth (client ID/secret)
- Compte Resend (API key)
- Compte UploadThing (APP ID + secret)

## Installation

```bash
npm install
npm run prisma:generate
```

### Configuration environnement

Copiez `.env.example` (à créer depuis la liste ci-dessous) vers `.env.local` et renseignez les valeurs :

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | URL PostgreSQL (Neon) |
| `NEXTAUTH_URL` | URL publique de l'app (ex : `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Secret NextAuth (openssl rand -hex 32) |
| `GOOGLE_CLIENT_ID` | Client ID OAuth Google |
| `GOOGLE_CLIENT_SECRET` | Secret OAuth Google |
| `RESEND_API_KEY` | Clé API Resend |
| `RESEND_FROM_EMAIL` | Adresse expéditeur (ex : `support@domain.tld`) |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe (sk_*) |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe (pk_*) |
| `UPLOADTHING_APP_ID` | App ID UploadThing |
| `UPLOADTHING_SECRET` | Secret UploadThing |

> Les tests et le développement local fonctionnent même si Stripe/Resend/UploadThing ne sont pas configurés : le code journalise les erreurs et retourne des valeurs de remplacement.

### Base de données & seed

```bash
npm run db:push     # applique le schéma Prisma
npm run db:seed     # insère 10 marques, 30 catégories, 80 produits, variantes & compatibilités
```

## Démarrage

```bash
npm run dev
```

- Front-office : http://localhost:3000
- Admin : http://localhost:3000/admin/products (rôles ADMIN/STAFF requis)

## Tests

```bash
npm test
```

Les tests couvrent :
- Rendu du composant `ProductCard` (Testing Library).
- Endpoint `GET /api/products` (Vitest + mocks Prisma).
- Endpoint `POST /api/checkout` (Vitest + mocks Stripe).

## Déploiement

- **Web** : [Vercel](https://vercel.com/) (build `npm run build`, adapter les variables d'environnement ci-dessus).
- **Base de données** : [Neon](https://neon.tech/) ou tout PostgreSQL compatible.
- Configurer un webhook Stripe pointant vers `/api/stripe/webhook`.
- Ajouter les secrets UploadThing (`UPLOADTHING_SECRET`, `UPLOADTHING_APP_ID`).
- Configurer Resend (expéditeur vérifié) et Google OAuth (redirect URI Vercel).

## Structure des dossiers

```
src/
  app/               # Routes App Router (pages publiques, admin, API)
  components/        # UI réutilisable (cards, formulaires, tables...)
  lib/               # Prisma, auth, Stripe, emails, utils, rate limit
  styles/            # Tailwind global + styles uploadthing
  types/             # Typages NextAuth
prisma/
  schema.prisma      # Schéma DB complet (users, produits, compatibilité...)
  seed.ts            # Seed réaliste (10 marques, 30 catégories, 80 produits)
```

## Import CSV (admin)

Endpoint `/api/admin/import` (POST multipart) accepte un fichier CSV avec colonnes :

- `name`, `sku`, `oemRef`, `brand`, `categories` (`|` séparateur), `priceCents`, `stock`, `images` (`|`), `specs` (JSON)

Les catégories et marques sont créées/maj automatiquement. Les images sont stockées dans le champ JSON `{ urls: string[] }`.

## Cookies & conformité

- Panier stocké dans un cookie signé `piece-cart`.
- Bannière cookies placeholder à personnaliser avant mise en prod.
- Pages légales (`/mentions-legales`, `/cgv`, `/confidentialite`) fournies en squelette.

## Notes

- Les frais de port sont calculés par paliers de poids (données dans `Variant.attributes.weightKg`).
- Les prix affichés sont TTC (centimes stockés en base).
- Pensez à configurer Stripe Tax ou TVA selon votre entité.
- Pour l'upload d'images, l'endpoint UploadThing `productImage` exige une session authentifiée.

Bon développement !
