# ScanSafe — correction « Zone de vente » (page Rappel officiel)

Correctif ciblé de la web-app **ScanSafe** (Capacitor), page **Rappel officiel**
(`RecallDetailScreen`). Ne concerne que la section **Zone de vente**.

## Problème

Les zones/départements s'affichaient **empilés en colonne** (une zone par
ligne) : carte trop haute, moitié droite vide, alignement incohérent avec les
autres blocs.

## Cause

Le conteneur des chips (`.rcl-zone-chips`) était **déjà** en
`display:flex; flex-wrap:wrap`. Le vrai problème : la grille d'infos est en
**2 colonnes** (`.rcl-info-grid { grid-template-columns:1fr 1fr }`) et seules
les cellules marquées `wide` occupent toute la largeur
(`.rcl-info-cell.wide { grid-column:1 / -1 }`). « Modèles / Lot » et
« Distributeurs » étaient `wide`, mais **« Zone de vente » ne l'était pas** →
cellule confinée à la moitié de la carte, donc chips à un par ligne + colonne
vide à droite.

## Correctif (`screens.jsx`)

Voir `zone-de-vente.patch.diff` (+20 / −4). Deux changements, strictement
limités à la section Zone de vente :

1. Ajout de `wide: true` à la ligne « Zone de vente » de `infoRows` → la cellule
   passe pleine largeur, alignée avec les autres blocs, et le `flex-wrap`
   existant répartit enfin les chips sur plusieurs lignes. Aucun changement CSS.
2. Repli optionnel : au-delà de `ZONE_LIMIT = 12` zones, on n'affiche que les 12
   premières + un bouton **« Voir toutes les zones (N) »** / **« Voir moins »**
   (classe `.rcl-more` déjà existante), pour éviter une carte interminable.

Non modifié : motif du rappel, Modèles/Lot, Distributeurs, Contact, bouton
« site officiel de l'État », routes, plein écran. La **casse** des départements
(ex. « aude » en minuscule) n'est pas traitée ici (défaut distinct, hors
périmètre).

## Vérification

- `screens.jsx` transpile proprement avec le Babel embarqué de l'app.
- Rendu isolé (Playwright, 360×800) en mode clair et sombre : chips en
  flex-wrap sur plusieurs lignes, carte compacte, même largeur que les autres
  blocs, **aucun débordement horizontal** (mesuré à 0 px). Voir
  `verify-before-after-light.png` et `verify-before-after-dark.png`
  (comparatif AVANT / APRÈS).

## Comment reconstruire l'APK

`screens.jsx` est chargé/transpilé au runtime (Babel navigateur), donc remplacer
ce fichier suffit — pas de compilation JS.

**Option A — projet Capacitor (recommandé, conserve votre clé de signature) :**

```bash
cp screens.jsx <projet>/<webDir>/screens.jsx   # ex. www/ ou dist/
npx cap sync android
cd android && ./gradlew assembleDebug
# APK signé : android/app/build/outputs/apk/debug/app-debug.apk
```

**Option B — à partir de l'APK, avec le SDK Android (apksigner + zipalign) :**

```bash
# 1. injecter le fichier corrigé dans l'APK
(cd <dossier_assets> && zip apk.apk assets/public/screens.jsx)
# 2. aligner puis signer (clé debug)
zipalign -f 4 apk.apk apk-aligned.apk
apksigner sign --ks ~/.android/debug.keystore \
  --ks-pass pass:android --key-pass pass:android \
  --out ScanSafe-signed.apk apk-aligned.apk
```

Une désinstallation de l'ancienne app peut être nécessaire avant sideload si la
signature diffère.
