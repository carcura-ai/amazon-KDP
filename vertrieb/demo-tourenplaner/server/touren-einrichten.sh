#!/usr/bin/env bash
# Demo-Tourenplaner auf dem Carcura-Server einrichten oder aktualisieren → https://app.carcura.info/touren/
# Aufruf auf dem Server als root (eine Zeile):
#   curl -fsSL https://raw.githubusercontent.com/carcura-ai/amazon-KDP/claude/modest-curie-5ms2t7/vertrieb/demo-tourenplaner/server/touren-einrichten.sh -o /root/touren-einrichten.sh && bash /root/touren-einrichten.sh
# Kann beliebig oft laufen: Liste und PIN bleiben erhalten.
set -euo pipefail

REPO=https://github.com/carcura-ai/amazon-KDP.git
BRANCH=${TOUREN_BRANCH:-claude/modest-curie-5ms2t7}
ROOT=/opt/touren-planer
DIR=$ROOT/vertrieb/demo-tourenplaner/server
DATA=/opt/touren-daten
GATE=/opt/carcura/carcura-assistent/deploy/gemeinsam
DOMAIN=${APP_DOMAIN:-app.carcura.info}

schritt() { printf '\n\033[1;33m==> %s\033[0m\n' "$1"; }
ok()      { printf '\033[1;32m    OK: %s\033[0m\n' "$1"; }
abbruch() { printf '\n\033[1;31mABBRUCH: %s\033[0m\n' "$1"; exit 1; }

[ "$(id -u)" = 0 ] || abbruch "Bitte als root ausführen."
command -v docker >/dev/null || abbruch "Docker fehlt."
docker network inspect deploy_default >/dev/null 2>&1 || abbruch "Netz des Managers (deploy_default) fehlt – läuft der Carcura Manager?"
[ -f "$GATE/Caddyfile" ] || abbruch "Gemeinsamer Eingang fehlt in $GATE."

schritt "1/4 Programm holen bzw. aktualisieren"
if [ -d "$ROOT/.git" ]; then
  git -C "$ROOT" fetch -q --depth 1 origin "$BRANCH" && git -C "$ROOT" reset -q --hard FETCH_HEAD
  ok "aktualisiert"
else
  git clone -q --depth 1 --filter=blob:none --sparse -b "$BRANCH" "$REPO" "$ROOT"
  git -C "$ROOT" sparse-checkout set vertrieb/demo-tourenplaner/server
  ok "heruntergeladen nach $ROOT"
fi
[ -f "$DIR/server.mjs" ] || abbruch "Programmdateien fehlen in $DIR."

schritt "2/4 Datenordner und PIN"
mkdir -p "$DATA/liste"
chown 1000:1000 "$DATA/liste" && chmod 700 "$DATA/liste"
if [ ! -s "$DATA/pin.env" ]; then
  pin=$(printf '%08d' $(( $(od -An -N4 -tu4 /dev/urandom | tr -d ' ') % 100000000 )))
  echo "TOUREN_PIN=$pin" > "$DATA/pin.env"
  ok "neue PIN erzeugt"
else
  ok "PIN vorhanden (bleibt unverändert)"
fi
chmod 600 "$DATA/pin.env"

schritt "3/4 Tourenplaner starten"
cd "$DIR"
docker compose up -d --force-recreate
for i in $(seq 1 30); do
  if docker compose exec -T touren node -e "fetch('http://127.0.0.1:8080/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null; then ok "läuft"; break; fi
  [ "$i" = 30 ] && { docker compose logs --tail 30 touren; abbruch "Tourenplaner startet nicht (Protokoll oben)."; }
  sleep 2
done

schritt "4/4 Adresse https://$DOMAIN/touren/ im gemeinsamen Eingang freischalten"
if ! grep -q 'touren:8080' "$GATE/Caddyfile"; then
  cp "$GATE/Caddyfile" "$GATE/Caddyfile.vor-touren"
  awk '{print} /^\{\$APP_DOMAIN\} \{/ && !d {print "\t# Demo-Tourenplaner (vertrieb/demo-tourenplaner/server)\n\tredir /touren /touren/\n\thandle_path /touren/* {\n\t\treverse_proxy touren:8080\n\t}"; d=1}' "$GATE/Caddyfile.vor-touren" > "$GATE/Caddyfile"
  grep -q 'touren:8080' "$GATE/Caddyfile" || { cp "$GATE/Caddyfile.vor-touren" "$GATE/Caddyfile"; abbruch "Eintrag im Caddyfile nicht möglich."; }
  ok "Eintrag ergänzt (Sicherung: Caddyfile.vor-touren)"
else
  ok "Eintrag schon vorhanden"
fi
cd "$GATE"
if ! docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
  [ -f Caddyfile.vor-touren ] && cp Caddyfile.vor-touren Caddyfile && docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile || true
  abbruch "Caddy hat die neue Einstellung abgelehnt – alte Einstellung wiederhergestellt."
fi
sleep 2
code=$(curl -s -o /dev/null -w '%{http_code}' "https://$DOMAIN/touren/" || true)
[ "$code" = 200 ] && ok "https://$DOMAIN/touren/ antwortet" || printf '\033[1;31m    ACHTUNG: https://%s/touren/ antwortet mit %s\033[0m\n' "$DOMAIN" "$code"
curl -s -o /dev/null -w '' "https://$DOMAIN/api/health" && ok "Manager weiterhin erreichbar" || true

printf '\n\033[1;32m============================================================\033[0m\n'
printf '\033[1;32m  FERTIG – Tourenplaner: https://%s/touren/\033[0m\n' "$DOMAIN"
printf '\033[1;32m============================================================\033[0m\n'
printf '\n  PIN für alle Nutzer:  \033[1;36m%s\033[0m\n' "$(cut -d= -f2 "$DATA/pin.env")"
echo "  PIN ändern: $DATA/pin.env bearbeiten, dann dieses Skript noch einmal ausführen."
echo "  Liste sichern: $DATA/liste/kunden.json"
