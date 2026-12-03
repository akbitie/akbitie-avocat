# Maître Abdoul Kader Bitie — site et administration

Site vitrine Next.js 15 / React 19 / Tailwind 4, avec une administration Payload CMS (même socle que
Doxamed, Capitello et Teledok) pour :

- **Ressources juridiques** : écrire, modifier, dépublier (brouillon) ou supprimer un article ;
- **Coordonnées** : adresse, téléphones, e-mail. Ils sont repris partout sur le site, et la carte de la section
  Contact suit l'adresse (géocodage IGN à l'enregistrement, voir `src/lib/geocodage.ts`).

## Lancer le site

```bash
cp .env.example .env   # renseigner PAYLOAD_SECRET (openssl rand -hex 32)
npm install
npm run seed           # première fois : crée la base et charge les coordonnées et les 6 articles d'origine
npm run dev
```

Site : http://localhost:3111. Administration : http://localhost:3111/BO. Le premier compte créé sur l'écran
d'accueil est super administrateur ; il invite ensuite les autres comptes (lien par e-mail via Resend).

## Organisation

| Fichier | Rôle |
| --- | --- |
| `src/app/(site)` | Le site public (accueil, ressources, pages légales). |
| `src/app/(payload)`, `src/payload.config.ts` | L'administration (`/BO`) et son habillage (`custom.scss`). |
| `src/collections/Articles.ts` | Les articles (titre, chapô, texte, mots-clés, date, domaine, adresse de page). |
| `src/globals/Coordonnees.ts` | Les coordonnées et la géolocalisation de l'adresse. |
| `src/lib/contenu.ts` | Lecture des contenus de l'administration par les pages. |
| `src/lib/domaines.ts` | Liste des domaines proposés pour un article. |
| `scripts/seed.ts`, `scripts/articles-initiaux.ts` | Contenus de départ (idempotent). |

Accès, mots de passe (10 caractères, majuscule, chiffre, caractère spécial), verrouillage après 10 échecs et
captcha Turnstile devant `/BO` : mêmes règles que sur Teledok (`src/middleware.ts`).

## Mise en ligne

En local, la base est un fichier SQLite (`payload.db`, hors git). En ligne, il faut une base PostgreSQL
(`DATABASE_URI=postgres://…`) et des migrations (`npx payload migrate:create initial`, puis
`npx payload migrate` avant chaque compilation), comme sur Teledok (Clever Cloud). Le site n'a pas de
bibliothèque de fichiers, donc pas de stockage S3 à prévoir.
