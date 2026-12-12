<?php
/**
 * Plugin Name: Carcura Treuekarte
 * Description: Digitale Stempelkarte ohne App unter /treuekarte/. Kunde holt die Karte per Link oder QR-Code, das Team stempelt per QR-Scan oder Team-Liste. Mitteilungen auf dem Sperrbildschirm per Web-Push (Android sofort, iPhone über „Zum Home-Bildschirm“): bei jedem Stempel und als Pflege-Erinnerung nach 6 Wochen. 5 Stempel = 50 € auf die nächste Leistung.
 * Version: 1.1.0
 * Author: Carcura GbR
 * Requires PHP: 7.4
 *
 * Seiten (ohne Theme, eigene App-Oberfläche):
 *   /treuekarte/              Karte holen bzw. eigene Karte (?k=TOKEN)
 *   /treuekarte/?s=TOKEN      Team: Karte stempeln (Ziel des QR-Codes auf der Kundenkarte)
 *   /treuekarte/?team=1       Team: Liste aller Karten
 * REST: /wp-json/carcura-karte/v1/…  Team-PIN setzen: POST admin/pin {pin} (nur Administratoren).
 * Daten: Beitragstyp cc_treuekarte (privat), sichtbar unter „Treuekarten“ im Backend.
 */

if (!defined('ABSPATH')) {
    exit;
}

const CCTK_VERSION          = '1.1.0';
const CCTK_ZIEL             = 5;    // Stempel bis zur Prämie
const CCTK_PRAEMIE          = 50;   // Euro Gutschrift
const CCTK_ERINNERUNG_TAGE  = 42;   // Pflege-Erinnerung nach 6 Wochen ohne Stempel
const CCTK_NS               = 'carcura-karte/v1';
const CCTK_EINWILLIGUNG     = 'v1 (12.12.2026): Mitteilungen zur Treuekarte (Stempel, Prämie) und Pflege-Erinnerungen von Carcura auf dieses Gerät. Abbestellbar jederzeit in der Karte.';
// Aktions-Links: /treuekarte/?aktion=CODE schenkt neuen Karten Stempel (nur bis zum Enddatum).
const CCTK_AKTIONEN         = array('social' => array('stempel' => 2, 'bis' => '2027-02-28'));
const CCTK_PUSH_HOSTS       = array('fcm.googleapis.com', 'updates.push.services.mozilla.com', 'push.services.mozilla.com', 'web.push.apple.com', 'notify.windows.com');

/* ------------------------------------------------------------------ */
/* Datentyp, Aktivierung, Cron                                         */
/* ------------------------------------------------------------------ */

add_action('init', function () {
    register_post_type('cc_treuekarte', array(
        'labels'       => array('name' => 'Treuekarten', 'singular_name' => 'Treuekarte'),
        'public'       => false,
        'show_ui'      => true,
        'show_in_menu' => true,
        'show_in_rest' => false,
        'menu_icon'    => 'dashicons-tickets-alt',
        'supports'     => array('title'),
    ));
});

register_activation_hook(__FILE__, function () {
    cctk_vapid();
    if (!wp_next_scheduled('cctk_taeglich')) {
        wp_schedule_event(strtotime('tomorrow 17:00:00', time()), 'daily', 'cctk_taeglich');
    }
});

register_deactivation_hook(__FILE__, function () {
    wp_clear_scheduled_hook('cctk_taeglich');
});

/* ------------------------------------------------------------------ */
/* Hilfsfunktionen                                                     */
/* ------------------------------------------------------------------ */

function cctk_b64u($bin) {
    return rtrim(strtr(base64_encode($bin), '+/', '-_'), '=');
}

function cctk_b64u_dec($s) {
    $s = strtr((string) $s, '-_', '+/');
    return base64_decode($s . str_repeat('=', (4 - strlen($s) % 4) % 4), true);
}

function cctk_ip_key($art) {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : '';
    return 'cctk_rl_' . $art . '_' . substr(hash('sha256', $ip . wp_salt('nonce')), 0, 20);
}

/** true, wenn das Limit noch nicht erreicht ist (zählt mit). */
function cctk_limit($art, $max, $sekunden) {
    $key = cctk_ip_key($art);
    $n   = (int) get_transient($key);
    if ($n >= $max) {
        return false;
    }
    set_transient($key, $n + 1, $sekunden);
    return true;
}

function cctk_karte_id($token) {
    if (!is_string($token) || !preg_match('/^[a-f0-9]{32}$/', $token)) {
        return 0;
    }
    $ids = get_posts(array(
        'post_type'   => 'cc_treuekarte',
        'post_status' => 'private',
        'meta_key'    => '_cctk_token',
        'meta_value'  => $token,
        'numberposts' => 1,
        'fields'      => 'ids',
    ));
    return $ids ? (int) $ids[0] : 0;
}

function cctk_stempel($id) {
    $s = get_post_meta($id, '_cctk_stempel', true);
    return is_array($s) ? $s : array();
}

/** Zeitpunkt eines Stempel-Eintrags. Geschenk-Stempel sind mit „G“ vorangestellt. */
function cctk_zeit($eintrag) {
    return (int) strtotime(ltrim((string) $eintrag, 'G'));
}

function cctk_geschenkt($stempel) {
    return count(array_filter($stempel, function ($e) {
        return strpos((string) $e, 'G') === 0;
    }));
}

function cctk_aktion($code) {
    $code = (string) $code;
    if (!array_key_exists($code, CCTK_AKTIONEN)) {
        return null;
    }
    $a = CCTK_AKTIONEN[$code];
    return wp_date('Y-m-d') <= $a['bis'] ? $a : null;
}

function cctk_karten_url($token) {
    return home_url('/treuekarte/?k=' . $token);
}

function cctk_daten($id) {
    $stempel = cctk_stempel($id);
    $n       = count($stempel);
    return array(
        'name'    => get_post_field('post_title', $id),
        'stempel' => $n,
        'daten'   => array_values($stempel),
        'geschenk' => cctk_geschenkt($stempel),
        'ziel'    => CCTK_ZIEL,
        'praemie' => CCTK_PRAEMIE,
        'bereit'  => $n >= CCTK_ZIEL,
        'runden'  => (int) get_post_meta($id, '_cctk_runden', true),
        'push'    => (bool) get_post_meta($id, '_cctk_sub', true),
        'seit'    => get_the_date('d.m.Y', $id),
    );
}

/* ------------------------------------------------------------------ */
/* Team-Anmeldung (PIN → signiertes Team-Zeichen, 180 Tage)            */
/* ------------------------------------------------------------------ */

function cctk_team_schluessel() {
    return wp_salt('auth') . '|' . (string) get_option('cctk_pin_hash', '');
}

function cctk_team_zeichen() {
    $exp = time() + 180 * DAY_IN_SECONDS;
    return $exp . '.' . hash_hmac('sha256', 'team|' . $exp, cctk_team_schluessel());
}

function cctk_ist_team(WP_REST_Request $r) {
    if (!get_option('cctk_pin_hash')) {
        return false;
    }
    $z = (string) $r->get_header('x-cctk-team');
    if (!preg_match('/^(\d{10})\.([a-f0-9]{64})$/', $z, $m) || (int) $m[1] < time()) {
        return false;
    }
    return hash_equals(hash_hmac('sha256', 'team|' . $m[1], cctk_team_schluessel()), $m[2]);
}

/* ------------------------------------------------------------------ */
/* Web-Push: VAPID (RFC 8292) und Verschlüsselung aes128gcm (RFC 8291)  */
/* ------------------------------------------------------------------ */

function cctk_ec_raw_public($details) {
    $x = str_pad($details['ec']['x'], 32, "\0", STR_PAD_LEFT);
    $y = str_pad($details['ec']['y'], 32, "\0", STR_PAD_LEFT);
    return "\x04" . $x . $y;
}

function cctk_ec_public_pem($raw65) {
    $der = hex2bin('3059301306072a8648ce3d020106082a8648ce3d030107034200') . $raw65;
    return "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode($der), 64, "\n") . "-----END PUBLIC KEY-----\n";
}

function cctk_neuer_ec_schluessel() {
    return openssl_pkey_new(array('curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC));
}

/** VAPID-Schlüssel: array('pem' => privat, 'pub' => base64url öffentlich). */
function cctk_vapid() {
    $v = get_option('cctk_vapid');
    if (is_array($v) && !empty($v['pem']) && !empty($v['pub'])) {
        return $v;
    }
    $key = cctk_neuer_ec_schluessel();
    openssl_pkey_export($key, $pem);
    $v = array('pem' => $pem, 'pub' => cctk_b64u(cctk_ec_raw_public(openssl_pkey_get_details($key))));
    update_option('cctk_vapid', $v, false);
    return $v;
}

/** DER-Signatur (ECDSA) → 64 Byte r||s für ES256. */
function cctk_der_zu_raw($der) {
    $pos = 2;
    if (ord($der[1]) & 0x80) {
        $pos += ord($der[1]) & 0x7f;
    }
    $teile = array();
    for ($i = 0; $i < 2; $i++) {
        $len     = ord($der[$pos + 1]);
        $wert    = ltrim(substr($der, $pos + 2, $len), "\0");
        $teile[] = str_pad($wert, 32, "\0", STR_PAD_LEFT);
        $pos    += 2 + $len;
    }
    return $teile[0] . $teile[1];
}

function cctk_vapid_header($endpoint) {
    $v     = cctk_vapid();
    $teile = wp_parse_url($endpoint);
    $aud   = $teile['scheme'] . '://' . $teile['host'];
    $kopf  = cctk_b64u(wp_json_encode(array('typ' => 'JWT', 'alg' => 'ES256')));
    $daten = cctk_b64u(wp_json_encode(array('aud' => $aud, 'exp' => time() + 12 * HOUR_IN_SECONDS, 'sub' => home_url('/'))));
    openssl_sign($kopf . '.' . $daten, $sig, $v['pem'], OPENSSL_ALGO_SHA256);
    return 'vapid t=' . $kopf . '.' . $daten . '.' . cctk_b64u(cctk_der_zu_raw($sig)) . ', k=' . $v['pub'];
}

/** Verschlüsselt $nachricht für ein Abo. Gibt den Body (aes128gcm) zurück oder null. */
function cctk_verschluesseln($nachricht, $p256dh_b64u, $auth_b64u) {
    $ua_pub = cctk_b64u_dec($p256dh_b64u);
    $auth   = cctk_b64u_dec($auth_b64u);
    if (strlen((string) $ua_pub) !== 65 || strlen((string) $auth) !== 16) {
        return null;
    }
    $as_key = cctk_neuer_ec_schluessel();
    $as_pub = cctk_ec_raw_public(openssl_pkey_get_details($as_key));
    $peer   = openssl_pkey_get_public(cctk_ec_public_pem($ua_pub));
    if (!$peer) {
        return null;
    }
    $ecdh = openssl_pkey_derive($peer, $as_key, 32);
    if ($ecdh === false) {
        return null;
    }
    $salt  = random_bytes(16);
    $ikm   = hash_hkdf('sha256', $ecdh, 32, "WebPush: info\0" . $ua_pub . $as_pub, $auth);
    $cek   = hash_hkdf('sha256', $ikm, 16, "Content-Encoding: aes128gcm\0", $salt);
    $nonce = hash_hkdf('sha256', $ikm, 12, "Content-Encoding: nonce\0", $salt);
    $tag   = '';
    $ct    = openssl_encrypt($nachricht . "\x02", 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag);
    if ($ct === false) {
        return null;
    }
    return $salt . pack('N', 4096) . chr(65) . $as_pub . $ct . $tag;
}

function cctk_push_host_ok($endpoint) {
    $t = wp_parse_url($endpoint);
    if (empty($t['scheme']) || $t['scheme'] !== 'https' || empty($t['host'])) {
        return false;
    }
    foreach (CCTK_PUSH_HOSTS as $h) {
        if ($t['host'] === $h || substr($t['host'], -strlen('.' . $h)) === '.' . $h) {
            return true;
        }
    }
    return false;
}

/** Schickt eine Mitteilung an die Karte. Rückgabe: 'gesendet' | 'kein_abo' | 'abgelaufen' | 'fehler'. */
function cctk_push($id, $titel, $text) {
    $sub = get_post_meta($id, '_cctk_sub', true);
    if (!is_array($sub) || empty($sub['endpoint']) || !cctk_push_host_ok($sub['endpoint'])) {
        return 'kein_abo';
    }
    $token = (string) get_post_meta($id, '_cctk_token', true);
    $body  = cctk_verschluesseln(
        wp_json_encode(array('title' => $titel, 'body' => $text, 'url' => cctk_karten_url($token))),
        $sub['p256dh'],
        $sub['auth']
    );
    if ($body === null) {
        return 'fehler';
    }
    $antwort = wp_remote_post($sub['endpoint'], array(
        'timeout' => 15,
        'headers' => array(
            'Authorization'    => cctk_vapid_header($sub['endpoint']),
            'TTL'              => '172800',
            'Urgency'          => 'normal',
            'Content-Type'     => 'application/octet-stream',
            'Content-Encoding' => 'aes128gcm',
        ),
        'body'    => $body,
    ));
    $code = (int) wp_remote_retrieve_response_code($antwort);
    if ($code === 404 || $code === 410) {
        delete_post_meta($id, '_cctk_sub');
        return 'abgelaufen';
    }
    if ($code >= 200 && $code < 300) {
        return 'gesendet';
    }
    update_post_meta($id, '_cctk_push_fehler', $code . ' ' . (is_wp_error($antwort) ? $antwort->get_error_message() : wp_remote_retrieve_body($antwort)));
    return 'fehler';
}

function cctk_text_stempel($n) {
    if ($n >= CCTK_ZIEL) {
        return array('Geschafft! ' . CCTK_PRAEMIE . ' € warten auf dich', 'Deine Treuekarte ist voll. Die ' . CCTK_PRAEMIE . ' € ziehen wir bei deinem nächsten Termin ab.');
    }
    $rest = CCTK_ZIEL - $n;
    return array('Stempel ' . $n . ' von ' . CCTK_ZIEL, 'Danke für deinen Besuch! Noch ' . $rest . ($rest === 1 ? ' Stempel' : ' Stempel') . ' bis zu ' . CCTK_PRAEMIE . ' € Gutschrift.');
}

function cctk_text_erinnerung($id) {
    $n = count(cctk_stempel($id));
    if ($n >= CCTK_ZIEL) {
        return array('Deine ' . CCTK_PRAEMIE . ' € warten noch', 'Sichere dir deinen nächsten Termin, die Gutschrift ziehen wir direkt ab.');
    }
    return array('Zeit für frischen Glanz', 'Dein letzter Termin ist ein paar Wochen her. Noch ' . (CCTK_ZIEL - $n) . ' Stempel bis zu ' . CCTK_PRAEMIE . ' €.');
}

/* ------------------------------------------------------------------ */
/* Tägliche Pflege-Erinnerung                                          */
/* ------------------------------------------------------------------ */

add_action('cctk_taeglich', function () {
    $ids = get_posts(array(
        'post_type'   => 'cc_treuekarte',
        'post_status' => 'private',
        'numberposts' => 500,
        'fields'      => 'ids',
        'meta_query'  => array(array('key' => '_cctk_sub', 'compare' => 'EXISTS')),
    ));
    $grenze = time() - CCTK_ERINNERUNG_TAGE * DAY_IN_SECONDS;
    foreach ($ids as $id) {
        $stempel = cctk_stempel($id);
        $letzte  = $stempel ? cctk_zeit(end($stempel)) : get_post_time('U', true, $id);
        $erinnert = (int) get_post_meta($id, '_cctk_erinnert', true);
        if ($letzte > $grenze || $erinnert > $grenze) {
            continue;
        }
        list($t, $x) = cctk_text_erinnerung($id);
        cctk_push($id, $t, $x);
        update_post_meta($id, '_cctk_erinnert', time());
    }

    // Datensparsamkeit: Karten ohne Stempel seit 24 Monaten löschen.
    $alt = time() - 730 * DAY_IN_SECONDS;
    foreach (get_posts(array('post_type' => 'cc_treuekarte', 'post_status' => 'private', 'numberposts' => 1000, 'fields' => 'ids')) as $id) {
        $stempel = cctk_stempel($id);
        $letzte  = $stempel ? cctk_zeit(end($stempel)) : get_post_time('U', true, $id);
        if ($letzte < $alt) {
            wp_delete_post($id, true);
        }
    }
});

/* ------------------------------------------------------------------ */
/* REST-Schnittstelle                                                  */
/* ------------------------------------------------------------------ */

function cctk_fehler($code, $text, $status) {
    return new WP_Error($code, $text, array('status' => $status));
}

add_action('rest_api_init', function () {
    $tok    = '(?P<t>[a-f0-9]{32})';
    $offen  = '__return_true';
    $team   = 'cctk_ist_team';
    $admin  = function () {
        return current_user_can('manage_options');
    };

    register_rest_route(CCTK_NS, '/karte', array(
        'methods'             => 'POST',
        'permission_callback' => $offen,
        'callback'            => function (WP_REST_Request $r) {
            $name = trim(sanitize_text_field((string) $r->get_param('name')));
            if ($name === '' || mb_strlen($name) > 40) {
                return cctk_fehler('name', 'Bitte gib deinen Vornamen an (höchstens 40 Zeichen).', 400);
            }
            if (!cctk_limit('neu', 15, HOUR_IN_SECONDS)) {
                return cctk_fehler('limit', 'Zu viele neue Karten von diesem Anschluss. Bitte später erneut versuchen.', 429);
            }
            $token = bin2hex(random_bytes(16));
            $id    = wp_insert_post(array('post_type' => 'cc_treuekarte', 'post_status' => 'private', 'post_title' => $name), true);
            if (is_wp_error($id)) {
                return cctk_fehler('speichern', 'Karte konnte nicht angelegt werden.', 500);
            }
            update_post_meta($id, '_cctk_token', $token);
            $aktion  = cctk_aktion($r->get_param('aktion'));
            $stempel = array();
            for ($i = 0; $aktion && $i < $aktion['stempel']; $i++) {
                $stempel[] = 'G' . gmdate('c');
            }
            update_post_meta($id, '_cctk_stempel', $stempel);
            if ($aktion) {
                update_post_meta($id, '_cctk_aktion', sanitize_key((string) $r->get_param('aktion')));
            }
            return array('token' => $token, 'karte' => cctk_daten($id));
        },
    ));

    register_rest_route(CCTK_NS, '/karte/' . $tok, array(
        'methods'             => 'GET',
        'permission_callback' => $offen,
        'callback'            => function (WP_REST_Request $r) {
            $id = cctk_karte_id($r['t']);
            return $id ? cctk_daten($id) : cctk_fehler('unbekannt', 'Karte nicht gefunden.', 404);
        },
    ));

    register_rest_route(CCTK_NS, '/karte/' . $tok . '/push', array(
        'methods'             => 'POST',
        'permission_callback' => $offen,
        'callback'            => function (WP_REST_Request $r) {
            $id  = cctk_karte_id($r['t']);
            $sub = $r->get_param('sub');
            if (!$id) {
                return cctk_fehler('unbekannt', 'Karte nicht gefunden.', 404);
            }
            if (!is_array($sub) || empty($sub['endpoint']) || empty($sub['keys']['p256dh']) || empty($sub['keys']['auth'])
                || !cctk_push_host_ok((string) $sub['endpoint'])) {
                return cctk_fehler('abo', 'Ungültiges Mitteilungs-Abo.', 400);
            }
            update_post_meta($id, '_cctk_sub', array(
                'endpoint' => esc_url_raw((string) $sub['endpoint'], array('https')),
                'p256dh'   => preg_replace('/[^A-Za-z0-9_\-]/', '', (string) $sub['keys']['p256dh']),
                'auth'     => preg_replace('/[^A-Za-z0-9_\-]/', '', (string) $sub['keys']['auth']),
            ));
            update_post_meta($id, '_cctk_einwilligung', array('zeit' => current_time('mysql'), 'text' => CCTK_EINWILLIGUNG));
            $erg = cctk_push($id, 'Erinnerungen sind aktiv', 'So sieht es aus, wenn Carcura sich meldet. Danke, ' . get_post_field('post_title', $id) . '!');
            return array('ok' => true, 'test' => $erg, 'karte' => cctk_daten($id));
        },
    ));

    register_rest_route(CCTK_NS, '/karte/' . $tok . '/push-aus', array(
        'methods'             => 'POST',
        'permission_callback' => $offen,
        'callback'            => function (WP_REST_Request $r) {
            $id = cctk_karte_id($r['t']);
            if (!$id) {
                return cctk_fehler('unbekannt', 'Karte nicht gefunden.', 404);
            }
            delete_post_meta($id, '_cctk_sub');
            update_post_meta($id, '_cctk_widerruf', current_time('mysql'));
            return array('ok' => true, 'karte' => cctk_daten($id));
        },
    ));

    register_rest_route(CCTK_NS, '/karte/' . $tok . '/loeschen', array(
        'methods'             => 'POST',
        'permission_callback' => $offen,
        'callback'            => function (WP_REST_Request $r) {
            $id = cctk_karte_id($r['t']);
            if ($id) {
                wp_delete_post($id, true);
            }
            return array('ok' => true);
        },
    ));

    register_rest_route(CCTK_NS, '/team/login', array(
        'methods'             => 'POST',
        'permission_callback' => $offen,
        'callback'            => function (WP_REST_Request $r) {
            $hash = (string) get_option('cctk_pin_hash', '');
            if ($hash === '') {
                return cctk_fehler('kein_pin', 'Es ist noch keine Team-PIN festgelegt.', 403);
            }
            if (!cctk_limit('pin', 6, 15 * MINUTE_IN_SECONDS)) {
                return cctk_fehler('limit', 'Zu viele Versuche. Bitte 15 Minuten warten.', 429);
            }
            if (!wp_check_password((string) $r->get_param('pin'), $hash)) {
                return cctk_fehler('pin', 'PIN falsch.', 403);
            }
            return array('team' => cctk_team_zeichen());
        },
    ));

    register_rest_route(CCTK_NS, '/team/karten', array(
        'methods'             => 'GET',
        'permission_callback' => $team,
        'callback'            => function () {
            $liste = array();
            $ids   = get_posts(array('post_type' => 'cc_treuekarte', 'post_status' => 'private', 'numberposts' => 300, 'fields' => 'ids'));
            foreach ($ids as $id) {
                $d          = cctk_daten($id);
                $d['token'] = (string) get_post_meta($id, '_cctk_token', true);
                unset($d['daten']);
                $liste[] = $d;
            }
            return $liste;
        },
    ));

    register_rest_route(CCTK_NS, '/team/stempel', array(
        'methods'             => 'POST',
        'permission_callback' => $team,
        'callback'            => function (WP_REST_Request $r) {
            $id = cctk_karte_id((string) $r->get_param('t'));
            if (!$id) {
                return cctk_fehler('unbekannt', 'Karte nicht gefunden.', 404);
            }
            $stempel = cctk_stempel($id);
            if (count($stempel) >= CCTK_ZIEL) {
                return cctk_fehler('voll', 'Karte ist voll. Erst die Prämie einlösen.', 409);
            }
            $echte  = array_values(array_filter($stempel, function ($e) {
                return strpos((string) $e, 'G') !== 0;
            }));
            $letzte = $echte ? cctk_zeit(end($echte)) : 0;
            if ($letzte > time() - 20 * HOUR_IN_SECONDS && !$r->get_param('force')) {
                return cctk_fehler('heute', 'Heute wurde schon gestempelt.', 409);
            }
            $stempel[] = gmdate('c');
            update_post_meta($id, '_cctk_stempel', $stempel);
            delete_post_meta($id, '_cctk_erinnert');
            list($t, $x) = cctk_text_stempel(count($stempel));
            return array('push' => cctk_push($id, $t, $x), 'karte' => cctk_daten($id));
        },
    ));

    register_rest_route(CCTK_NS, '/team/einloesen', array(
        'methods'             => 'POST',
        'permission_callback' => $team,
        'callback'            => function (WP_REST_Request $r) {
            $id = cctk_karte_id((string) $r->get_param('t'));
            if (!$id) {
                return cctk_fehler('unbekannt', 'Karte nicht gefunden.', 404);
            }
            if (count(cctk_stempel($id)) < CCTK_ZIEL) {
                return cctk_fehler('nicht_voll', 'Die Karte ist noch nicht voll.', 409);
            }
            $log   = (array) get_post_meta($id, '_cctk_einloesungen', true);
            $log[] = gmdate('c');
            update_post_meta($id, '_cctk_einloesungen', array_values(array_filter($log)));
            update_post_meta($id, '_cctk_runden', (int) get_post_meta($id, '_cctk_runden', true) + 1);
            update_post_meta($id, '_cctk_stempel', array());
            $push = cctk_push($id, CCTK_PRAEMIE . ' € eingelöst', 'Viel Freude mit deinem Auto! Deine neue Karte läuft, der nächste Stempel kommt beim nächsten Termin.');
            return array('push' => $push, 'karte' => cctk_daten($id));
        },
    ));

    register_rest_route(CCTK_NS, '/team/test', array(
        'methods'             => 'POST',
        'permission_callback' => $team,
        'callback'            => function (WP_REST_Request $r) {
            $id = cctk_karte_id((string) $r->get_param('t'));
            if (!$id) {
                return cctk_fehler('unbekannt', 'Karte nicht gefunden.', 404);
            }
            if ($r->get_param('art') === 'erinnerung') {
                list($t, $x) = cctk_text_erinnerung($id);
            } else {
                $t = 'Test von Carcura';
                $x = 'Wenn du das auf dem Sperrbildschirm siehst, funktionieren die Mitteilungen.';
            }
            return array('push' => cctk_push($id, $t, $x), 'fehler' => (string) get_post_meta($id, '_cctk_push_fehler', true));
        },
    ));

    register_rest_route(CCTK_NS, '/admin/pin', array(
        'methods'             => 'POST',
        'permission_callback' => $admin,
        'callback'            => function (WP_REST_Request $r) {
            $pin = (string) $r->get_param('pin');
            if (!preg_match('/^\d{6,10}$/', $pin)) {
                return cctk_fehler('pin', 'PIN: 6 bis 10 Ziffern.', 400);
            }
            update_option('cctk_pin_hash', wp_hash_password($pin), false);
            return array('ok' => true);
        },
    ));

    register_rest_route(CCTK_NS, '/admin/status', array(
        'methods'             => 'GET',
        'permission_callback' => $admin,
        'callback'            => function () {
            $n = wp_count_posts('cc_treuekarte');
            return array(
                'version'  => CCTK_VERSION,
                'karten'   => isset($n->private) ? (int) $n->private : 0,
                'pin'      => (bool) get_option('cctk_pin_hash'),
                'vapid'    => cctk_vapid()['pub'],
                'cron'     => wp_next_scheduled('cctk_taeglich') ? wp_date('d.m.Y H:i', wp_next_scheduled('cctk_taeglich')) : null,
                'openssl'  => function_exists('openssl_pkey_derive'),
                'aktionen' => CCTK_AKTIONEN,
            );
        },
    ));
});

/* ------------------------------------------------------------------ */
/* Ausgabe: App-Seite, Service Worker, Manifest                        */
/* ------------------------------------------------------------------ */

add_action('parse_request', function () {
    $pfad = trim((string) wp_parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH), '/');
    $k    = isset($_GET['k']) && preg_match('/^[a-f0-9]{32}$/', (string) $_GET['k']) ? (string) $_GET['k'] : '';

    if ($pfad === 'treuekarte-sw.js') {
        nocache_headers();
        header('Content-Type: application/javascript; charset=utf-8');
        header('Service-Worker-Allowed: /treuekarte/');
        $icon = wp_json_encode(plugins_url('assets/icon-192.png', __FILE__));
        echo "const ICON={$icon};\n" . file_get_contents(__DIR__ . '/assets/sw.js');
        exit;
    }

    if ($pfad === 'treuekarte-manifest.webmanifest') {
        nocache_headers();
        header('Content-Type: application/manifest+json; charset=utf-8');
        echo wp_json_encode(array(
            'name'             => 'Carcura Treuekarte',
            'short_name'       => 'Carcura',
            'id'               => '/treuekarte/',
            'start_url'        => '/treuekarte/' . ($k ? '?k=' . $k . '&app=1' : '?app=1'),
            'scope'            => '/treuekarte/',
            'display'          => 'standalone',
            'background_color' => '#09090a',
            'theme_color'      => '#09090a',
            'icons'            => array(
                array('src' => plugins_url('assets/icon-192.png', __FILE__), 'sizes' => '192x192', 'type' => 'image/png'),
                array('src' => plugins_url('assets/icon-512.png', __FILE__), 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any maskable'),
            ),
        ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($pfad === 'treuekarte') {
        nocache_headers();
        header('Content-Type: text/html; charset=utf-8');
        header('X-Robots-Tag: noindex, nofollow');
        header('Referrer-Policy: no-referrer');
        $cfg = array(
            'api'     => esc_url_raw(rest_url(CCTK_NS . '/')),
            'vapid'   => cctk_vapid()['pub'],
            'ziel'    => CCTK_ZIEL,
            'praemie' => CCTK_PRAEMIE,
            'basis'   => home_url('/treuekarte/'),
            'datenschutz' => home_url('/datenschutz/'),
            'impressum'   => home_url('/impressum/'),
            'aktion'      => (isset($_GET['aktion']) && cctk_aktion(sanitize_key((string) $_GET['aktion']))) ? array('code' => sanitize_key((string) $_GET['aktion']), 'stempel' => cctk_aktion(sanitize_key((string) $_GET['aktion']))['stempel']) : null,
        );
        $manifest = home_url('/treuekarte-manifest.webmanifest' . ($k ? '?k=' . $k : ''));
        $v        = CCTK_VERSION;
        include __DIR__ . '/app.php';
        exit;
    }
}, 1);
