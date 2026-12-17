# SpeedWash — Guide staff (1 page)

## Connexion
- Ouvrez `/fr/login`, entrez votre numéro (+216…), puis le code SMS.

## Scanner / trouver un client
- Ouvrez `/fr/admin/staff`.
- Scannez le QR du client **ou** cherchez par numéro de téléphone / plaque.
- La fiche affiche le nom, le compteur (x/5) et les réservations du jour.

## Enregistrer un lavage
1. **Démarrer** quand le lavage commence.
2. **Terminer** quand la voiture est prête.
   - Le système enregistre le lavage, met à jour le compteur, marque la réservation terminée.
   - Le client reçoit un SMS “voiture prête”.
   - Après le 5e lavage payé, le client reçoit “lavage offert” et le 6e est gratuit.

## Règles importantes
- Ne pas appuyer deux fois sur “Terminer” (le système bloque les doublons).
- En cas d’erreur, un admin peut annuler un lavage (Void) — le compteur se recalcule.
- Si le téléphone SMS est hors ligne: les SMS restent en attente/échec; le lavage et la réservation restent valides.

## Problèmes
- SMS non reçu: vérifier le téléphone passerelle, le crédit SIM, et le journal SMS (`/fr/admin/dashboard`).
