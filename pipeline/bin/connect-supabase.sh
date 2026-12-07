#!/bin/bash
# Saves the Supabase sign-in used by the pipeline to upload courses, outside the repository,
# readable by this Mac user only. The password is typed here and never shown.
set -euo pipefail
DIR="$HOME/Library/Application Support/DSCG Cartes"
FILE="$DIR/supabase.json"
URL="https://xcywqdxvhkzmlzaqupmw.supabase.co"
# Public key (already in the published app): not a secret.
ANON="sb_publishable_aeDJIIXaLypc9THyCtS-XA_3IMZdEb9"

echo "Connexion du Mac à Supabase (pour déposer les cours)."
read -r -p "E-mail de ton compte dans l'app : " EMAIL
read -r -s -p "Mot de passe (rien ne s'affiche, c'est normal) : " PASS; echo
mkdir -p "$DIR"
umask 077
ANON="$ANON" EMAIL="$EMAIL" PASS="$PASS" URL="$URL" python3 -c '
import json, os
print(json.dumps({"url": os.environ["URL"], "anonKey": os.environ["ANON"], "email": os.environ["EMAIL"], "password": os.environ["PASS"]}))' > "$FILE"
chmod 600 "$FILE"
echo "Enregistré dans : $FILE"
