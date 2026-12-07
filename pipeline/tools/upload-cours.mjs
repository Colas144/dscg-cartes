#!/usr/bin/env node
// Uploads a restyled course to the private Supabase bucket "cours", at <user_id>/<deckId>.html.
// Usage: node pipeline/tools/upload-cours.mjs <deckId> <course.html>
// Signs in as the app's user (no service_role key): credentials come from a file kept outside the
// repository, written by pipeline/bin/connect-supabase.sh.
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CREDS = join(homedir(), 'Library', 'Application Support', 'DSCG Cartes', 'supabase.json');

const [deckId, file] = process.argv.slice(2);
if (!deckId || !file || !/^ue\d+-ch\d+$/.test(deckId)) {
  console.error('Usage : upload-cours.mjs <deckId, ex. ue1-ch01> <cours.html>');
  process.exit(2);
}

let creds;
try {
  creds = JSON.parse(readFileSync(CREDS, 'utf8'));
} catch {
  console.error(`Identifiants introuvables (${CREDS}). Lance d'abord pipeline/bin/connect-supabase.sh.`);
  process.exit(1);
}

const supabase = createClient(creds.url, creds.anonKey, { auth: { persistSession: false } });
const { data: auth, error: authError } = await supabase.auth.signInWithPassword({ email: creds.email, password: creds.password });
if (authError) {
  console.error(`Connexion à Supabase refusée : ${authError.message}`);
  process.exit(1);
}

const html = readFileSync(file);
const path = `${auth.user.id}/${deckId}.html`;
const { error } = await supabase.storage.from('cours').upload(path, html, { contentType: 'text/html; charset=utf-8', upsert: true, cacheControl: '60' });
if (error) {
  console.error(`Dépôt du cours refusé : ${error.message}`);
  process.exit(1);
}
await supabase.auth.signOut({ scope: 'local' });
console.log(`Cours déposé : ${deckId}`);
