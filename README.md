# BARABELLA — Studio Nail Art (Mains & Pieds)

> **BARABELLA, Votre beauté commence au bout des doigts.**

Application web complète, responsive et mobile-first pour le studio de nail art **BARABELLA**, conçue pour fonctionner à **0 € / mois** en utilisant uniquement des offres **100 % gratuites** (*Free Tiers*), sans aucune bibliothèque ni API payante.

---

## Architecture 100 % Gratuite (0 €)

| Composant | Service gratuit utilisé | Limite gratuite |
| :--- | :--- | :--- |
| **Hébergement** | **Vercel (plan Hobby gratuit)** | Sous-domaine gratuit `barabella.vercel.app` + SSL |
| **Base de données** | **Neon Postgres (gratuit)** *(ou Supabase gratuit)* | 0,5 Go Postgres (Neon) / 500 Mo (Supabase) |
| **Stockage d'images** | **Cloudinary (gratuit)** *(ou Supabase Storage gratuit)* | 25 Go/mois (Cloudinary) / 1 Go (Supabase) + compression WebP avant envoi |
| **Notifications WhatsApp** | **CallMeBot (gratuit)** + liens `wa.me` gratuits | Notifications automatiques au propriétaire à 0 € |

> **Portabilité & Migration facile** : Le projet repose sur Next.js standard, Prisma ORM (compatible SQLite et PostgreSQL sans modifier les modèles) et une couche d'abstraction de stockage (`src/lib/storage.ts`). Vous pouvez changer d'hébergeur ou de base de données à tout moment (voir Section 7).

---

## 1. Installation locale (sans aucun compte externe)

### Prérequis
- **Node.js 18+** ([nodejs.org](https://nodejs.org/))

### Étapes
1. Ouvrez un terminal dans le dossier du projet (`barabella`).
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Copiez `.env.example` vers `.env` si besoin (en local, `DATABASE_URL="file:./dev.db"` utilise SQLite directement).
4. Créez la base locale et insérez les données initiales (couleurs, formes, tarifs, horaires, compte admin) :
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
5. Lancez le serveur de développement :
   ```bash
   npm run dev
   ```
6. Ouvrez **http://localhost:3000** dans votre navigateur.

### Compte Administrateur par défaut (`/admin`)
- **URL** : http://localhost:3000/admin
- **Email** : `admin@barabella.tn`
- **Mot de passe** : `Barabella2026!`

> **Important avant la mise en ligne** : Changez `JWT_SECRET` dans vos variables d'environnement par une longue phrase secrète aléatoire, et modifiez le mot de passe dans `prisma/seed.ts` (ou directement en base) avant de déployer.

---

## 2. Créer votre base de données PostgreSQL gratuite (Neon — Recommandé)

> *Alternative : vous pouvez aussi utiliser **Supabase (Free Plan)** si vous préférez regrouper base de données et stockage d'images au même endroit.*

### Option A : Neon (Gratuit)
1. Rendez-vous sur **[neon.tech](https://neon.tech/)** et cliquez sur **Sign Up** (connectez-vous gratuitement avec GitHub ou votre email).
2. Cliquez sur **Create a project** :
   - Nom du projet : `barabella`
   - Choisissez la région la plus proche (ex. `Europe (Frankfurt)`).
   - Plan : **Free** (0 $).
3. Une fois le projet créé, ouvrez l'onglet **Dashboard → Connection Details**.
4. Copiez la chaîne de connexion (**Connection string**), qui ressemble à :
   ```text
   postgresql://neondb_owner:MOT_DE_PASSE@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
5. Conservez cette URL pour la variable `DATABASE_URL` sur Vercel.

### Option B : Supabase Postgres (Gratuit)
1. Créez un compte gratuit sur **[supabase.com](https://supabase.com/)** → **New Project** (plan **Free**).
2. Allez dans **Project Settings → Database → Connection string → URI** (mode *Transaction pooler* ou *Session pooler*).
3. Copiez l'URL et remplacez `[YOUR-PASSWORD]` par le mot de passe choisi lors de la création du projet.

---

## 3. Configurer le stockage d'images gratuit (avec compression automatique)

Toutes les photos envoyées depuis `/admin` (Galerie, Promotions, Logo) sont **compressées et redimensionnées automatiquement en WebP côté navigateur** (`src/lib/imageCompression.ts`) avant d'être envoyées, afin d'économiser au maximum votre quota gratuit.

> Sur Vercel, le système de fichiers est temporaire : vous devez configurer **Cloudinary** ou **Supabase Storage** (les deux sont gratuits).

### Option A : Cloudinary (Gratuit — 25 Go/mois, recommandé)
1. Créez un compte gratuit sur **[cloudinary.com](https://cloudinary.com/users/register_free)** (aucune carte bancaire requise).
2. Connectez-vous au **Dashboard** ([console.cloudinary.com](https://console.cloudinary.com/)).
3. Sur la page d'accueil (**Programmable Media → Dashboard**), notez vos 3 identifiants :
   - **Cloud Name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** (cliquez sur l'œil pour l'afficher) → `CLOUDINARY_API_SECRET`
4. Ajoutez ces variables dans Vercel :
   ```env
   STORAGE_PROVIDER="cloudinary"
   CLOUDINARY_CLOUD_NAME="votre_cloud_name"
   CLOUDINARY_API_KEY="votre_api_key"
   CLOUDINARY_API_SECRET="votre_api_secret"
   CLOUDINARY_FOLDER="barabella"
   ```

### Option B : Supabase Storage (Gratuit — 1 Go)
1. Dans votre projet **[supabase.com](https://supabase.com/)**, ouvrez **Storage → New bucket**.
2. Nommez le bucket `barabella` et cochez **Public bucket** → **Create bucket**.
3. Allez dans **Project Settings → API** et récupérez :
   - **Project URL** → `SUPABASE_URL`
   - **service_role** (clé secrète serveur uniquement) → `SUPABASE_SERVICE_ROLE_KEY`
4. Ajoutez ces variables dans Vercel :
   ```env
   STORAGE_PROVIDER="supabase"
   SUPABASE_URL="https://votre-projet.supabase.co"
   SUPABASE_SERVICE_ROLE_KEY="votre_cle_service_role"
   SUPABASE_STORAGE_BUCKET="barabella"
   ```

---

## 4. Configurer les notifications gratuites (WhatsApp CallMeBot et/ou E-mail SMTP)

À chaque nouvelle réservation, **BARABELLA** peut vous notifier **simultanément** par **WhatsApp** et par **E-mail SMTP** (les deux paramètres sont indépendants et 100 % gratuits).

### Option A — Notifications par E-mail via SMTP Gmail (100 % gratuit, sans limite de places)
L'e-mail reçu contient le récapitulatif complet du rendez-vous **+ un bouton direct « Répondre sur WhatsApp »** pour contacter la cliente en 1 clic.

1. Utilisez votre compte Google gratuit (**Gmail**) et activez la **Validation en deux étapes** dans [myaccount.google.com/security](https://myaccount.google.com/security).
2. Allez dans **Sécurité → Mots de passe des applications** ([myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)).
3. Créez un mot de passe d'application nommé `BARABELLA` : Google génère un code de **16 caractères** (ex. `abcd efgh ijkl mnop` — saisissez-le sans espaces dans `SMTP_PASS`).
4. Ajoutez ces variables dans `.env` et sur Vercel :
   ```env
   EMAIL_PROVIDER="smtp"
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="465"
   SMTP_SECURE="true"
   SMTP_USER="votre.email@gmail.com"
   SMTP_PASS="votre_mot_de_passe_application_16_caracteres"
   SMTP_FROM="BARABELLA <votre.email@gmail.com>"
   NOTIFICATION_EMAIL="votre.email@gmail.com"
   ```

### Option B — Notifications WhatsApp gratuites via CallMeBot
> `Nouveau RDV chez BARABELLA: [nom], [téléphone], [prestation], [forme], [couleur(s)], [date], [heure], [prix]`

Les clientes disposent également d'un bouton **Envoyer un message sur WhatsApp** (`wa.me`, 100 % gratuit) après la confirmation de leur rendez-vous, et vous pouvez leur écrire en un clic depuis `/admin`.

1. Ouvrez la page officielle **[callmebot.com/blog/free-api-whatsapp-messages](https://www.callmebot.com/blog/free-api-whatsapp-messages/)**.
2. Ajoutez le numéro du bot CallMeBot affiché sur cette page à vos contacts WhatsApp *(si le bot indique temporairement « full », réessayez plus tard et utilisez l'e-mail SMTP en attendant)*.
3. Envoyez le message d'activation indiqué sur la page (ex. `I allow callmebot to send me messages`) au bot depuis votre numéro WhatsApp.
4. Le bot vous répond avec votre **`apikey`**.
5. Ajoutez ces variables dans `.env` / Vercel (avec l'indicatif pays, ex. `216XXXXXXXX` pour la Tunisie) :
   ```env
   WHATSAPP_PROVIDER="callmebot"
   CALLMEBOT_PHONE="216XXXXXXXX"
   CALLMEBOT_API_KEY="VOTRE_CLE_API"
   ```

---

## 5. Déployer gratuitement sur Vercel (`barabella.vercel.app`)

1. Créez un compte gratuit sur **[github.com](https://github.com/)** et poussez ce projet dans un dépôt privé (`.env` et `prisma/dev.db` sont déjà ignorés par `.gitignore`).
2. Créez un compte gratuit **Hobby** sur **[vercel.com](https://vercel.com/)** (connectez-le à votre compte GitHub).
3. Cliquez sur **Add New… → Project**, sélectionnez votre dépôt `barabella` (nommez le projet `barabella` pour obtenir le sous-domaine gratuit **`barabella.vercel.app`**).
4. Avant de cliquer sur **Deploy**, ouvrez **Environment Variables** et ajoutez :
   - `DATABASE_URL` (votre URL Neon ou Supabase Postgres)
   - `JWT_SECRET` (une longue phrase aléatoire de 32+ caractères)
   - `STORAGE_PROVIDER` (`cloudinary` ou `supabase`) + les clés associées (Section 3)
   - `WHATSAPP_PROVIDER` (`callmebot` ou `none`) + `CALLMEBOT_PHONE` + `CALLMEBOT_API_KEY` (Section 4)
   - `EMAIL_PROVIDER` (`smtp` ou `none`) + `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `NOTIFICATION_EMAIL` (Section 4)
5. Cliquez sur **Deploy**. *(Le script `build` bascule automatiquement `prisma/schema.prisma` sur `postgresql` lorsque `DATABASE_URL` commence par `postgresql://`.)*
6. Une fois déployé, initialisez les tables et données par défaut dans votre base Neon/Supabase depuis votre terminal local :
   ```bash
   # Remplacez temporairement DATABASE_URL par votre URL Neon/Supabase :
   set DATABASE_URL="postgresql://..."   # Windows PowerShell : $env:DATABASE_URL="postgresql://..."
   npm run db:postgres
   npx prisma db push
   npx prisma db seed
   ```
   *(Pour revenir à SQLite en local ensuite, exécutez simplement `npm run db:sqlite`.)*
7. Votre site est en ligne gratuitement sur **`https://barabella.vercel.app`** !

---

## 6. Connecter un nom de domaine personnalisé plus tard (optionnel)

Si vous décidez plus tard d'acheter un nom de domaine (`barabella.com`, `barabella.tn`, `barabella.shop`, etc.) :
1. Achetez le domaine auprès d'un registraire (OVH, Namecheap, Cloudflare Registrar, ou un registraire `.tn`).
2. Sur Vercel : **Project → Settings → Domains → Add**, entrez votre domaine (ex. `barabella.com`).
3. Vercel affiche les enregistrements DNS à copier (généralement un enregistrement **`A`** vers l'IP Vercel pour la racine `@`, et un **`CNAME`** vers `cname.vercel-dns.com` pour `www`).
4. Ajoutez ces enregistrements dans la zone DNS de votre registraire.
5. Attendez la propagation DNS (quelques minutes à quelques heures) : le certificat **HTTPS SSL est généré et renouvelé gratuitement** par Vercel.

---

## 7. Migrer facilement vers un autre hébergeur ou une autre base de données

Le projet est conçu sans verrouillage propriétaire (*no vendor lock-in*) :
- **Changer d'hébergeur** (Render, Railway, Fly.io, VPS Ubuntu, Docker, etc.) :
  - C'est une application Next.js standard (`npm run build` puis `npm run start`).
  - Copiez simplement vos variables d'environnement sur le nouvel hébergeur et pointez votre domaine vers lui.
- **Changer de base de données PostgreSQL** (ex. de Neon vers Supabase, Railway, ou un Postgres auto-hébergé) :
  - Exportez vos données avec `pg_dump "$OLD_DATABASE_URL" > backup.sql`
  - Importez dans la nouvelle base avec `psql "$NEW_DATABASE_URL" < backup.sql`
  - Mettez à jour `DATABASE_URL` — aucun code applicatif à changer.
- **Changer de fournisseur d'images** :
  - Toute la logique d'upload est centralisée dans `src/lib/storage.ts`. Il suffit de basculer `STORAGE_PROVIDER` (`cloudinary` ↔ `supabase` ↔ `local`) et de renseigner les variables d'environnement correspondantes.

---

## 8. Guide rapide de l'Espace Admin (`/admin`)

- **RDV** : Consultez les nouveaux rendez-vous (badge de notification), vérifiez les choix de la cliente (prestation, forme, couleurs, modèle), confirmez / marquez terminé / annulez, ou cliquez sur **WhatsApp** pour lui écrire en un clic.
- **Horaires** : Activez/désactivez chaque jour de la semaine, ajoutez/retirez des créneaux horaires (`10:00`, `14:00`...) et bloquez vos jours de congé.
- **Galerie** : Publiez vos photos *Mains* ou *Pieds* (compressées automatiquement en WebP avant l'envoi).
- **Couleurs** : Ajoutez de nouvelles teintes avec le sélecteur de couleur, masquez les couleurs en rupture, et ajustez les tarifs des prestations et formes d'ongles.
- **Promos** : Créez des offres limitées dans le temps (les promos expirées disparaissent automatiquement du site).
- **Paramètres** : Modifiez le nom du salon (`BARABELLA`), le slogan, le logo, le numéro WhatsApp, Instagram, l'adresse et les horaires.
