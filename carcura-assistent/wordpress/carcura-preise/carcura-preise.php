<?php
/**
 * Plugin Name: Carcura Preise 2027
 * Description: Stellt am Stichtag (05.01.2027, 00:00 Uhr) alle vorbereiteten Seiten automatisch auf die neuen Preise um: Seiteninhalt, SEO-Titel und SEO-Beschreibung. Vorher nur als Vorschau mit geheimem Link sichtbar. Dazu die Fahrzeuggrößen-Auswahl für Politur- und Keramikpreise.
 * Version: 1.2.0
 * Author: Carcura GbR
 * Requires PHP: 7.4
 *
 * Ablauf:
 *  1. Je Seite entweder
 *     a) ganzer neuer Inhalt: .txt in die Mediathek, POST /wp-json/carcura-preise/v1/entwurf {id, media} (Meta _ccp_neu), oder
 *     b) Ersetzungen: POST /entwurf {id, regeln: [[alt, neu, anzahl], …]} (Meta _ccp_regeln). Werden am Stichtag auf den
 *        DANN aktuellen Inhalt angewendet, Änderungen bis dahin bleiben also erhalten. anzahl = wie oft „alt“ vorkommen muss
 *        (Standard 1, 0 = beliebig oft, mindestens einmal); 4. Feld 1 = „alt“ ist ein PCRE-Muster ohne Begrenzer (Ersatz mit $1).
 *        Passt die Zahl nicht, wird die Regel übersprungen und im Protokoll vermerkt.
 *  2. Vorschau: https://carcura.info/leistungen/?ccp_vorschau=TOKEN (Token: GET /status). Gilt 3 Stunden im Browser, nicht für Google.
 *  3. Stichtag: Das Plugin schreibt die Entwürfe in die Seiten (mit Revision, also rückgängig machbar) – per WP-Cron und
 *     zusätzlich beim ersten Seitenaufruf nach dem Stichtag, falls der Cron nicht lief.
 *
 * Preise nach Größe im Seiteninhalt:  <span class="ccp-p" data-k="990" data-g="1190" data-w="1790" data-ab="1"></span>
 *   data-w leer = Wohnmobil „nach Fotos“.  Auswahl-Leiste: <div class="ccp-wahl"></div>
 */

if (!defined('ABSPATH')) {
    exit;
}

const CCP_VERSION  = '1.2.0';
const CCP_STICHTAG = '2027-01-05 00:00:00'; // Europe/Berlin
const CCP_NS       = 'carcura-preise/v1';

function ccp_stichtag_ts() {
    $d = new DateTime(CCP_STICHTAG, new DateTimeZone('Europe/Berlin'));
    return $d->getTimestamp();
}

function ccp_token() {
    $t = get_option('ccp_token');
    if (!$t) {
        $t = bin2hex(random_bytes(12));
        update_option('ccp_token', $t, false);
    }
    return $t;
}

/* ------------------------------------------------------------------ */
/* Aktivierung und Cron                                                */
/* ------------------------------------------------------------------ */

register_activation_hook(__FILE__, function () {
    ccp_token();
    if (!wp_next_scheduled('ccp_umstellen') && time() < ccp_stichtag_ts()) {
        wp_schedule_single_event(ccp_stichtag_ts() + 60, 'ccp_umstellen');
    }
});
register_deactivation_hook(__FILE__, function () {
    wp_clear_scheduled_hook('ccp_umstellen');
});

add_action('ccp_umstellen', 'ccp_umstellen');

// Sicherheitsnetz: läuft der Cron nicht, stellt der erste Aufruf nach dem Stichtag um.
add_action('init', function () {
    if (time() >= ccp_stichtag_ts() && !get_option('ccp_umgestellt') && ccp_entwuerfe()) {
        if (get_transient('ccp_lock')) {
            return;
        }
        set_transient('ccp_lock', 1, 120);
        ccp_umstellen();
        delete_transient('ccp_lock');
    }
}, 20);

// Seiten, wiederverwendbare Blöcke und Vorlagen-Teile (Startseite = Teil 28 kubio//front-header)
function ccp_typen() {
    return array('page', 'wp_block', 'wp_template_part');
}

function ccp_entwuerfe() {
    $q = new WP_Query(array(
        'post_type'      => ccp_typen(),
        'post_status'    => 'any',
        'posts_per_page' => 100,
        'fields'         => 'ids',
        'meta_query'     => array('relation' => 'OR', array('key' => '_ccp_neu', 'compare' => 'EXISTS'), array('key' => '_ccp_regeln', 'compare' => 'EXISTS'), array('key' => '_ccp_neu_seo', 'compare' => 'EXISTS')),
        'no_found_rows'  => true,
    ));
    return $q->posts;
}

/**
 * Neuer Inhalt einer Seite aus Entwurf oder Ersetzungsregeln.
 * @return array [inhalt|null, fehler[]]
 */
function ccp_neuer_inhalt($id, $roh, $locker = false) {
    $neu = get_post_meta($id, '_ccp_neu', true);
    if (is_string($neu) && $neu !== '') {
        return array($neu, array());
    }
    $regeln = json_decode((string) get_post_meta($id, '_ccp_regeln', true), true);
    if (!is_array($regeln) || !$regeln) {
        return array(null, array());
    }
    $fehler = array();
    foreach ($regeln as $i => $g) {
        $alt  = (string) ($g[0] ?? '');
        $soll = $locker ? 0 : (isset($g[2]) ? (int) $g[2] : 1);
        $re   = !empty($g[3]); // Muster (PCRE, ohne Begrenzer) statt fester Text
        if ($re) {
            $ist = @preg_match_all('~' . $alt . '~u', $roh);
            $ist = $ist === false ? -1 : $ist;
        } else {
            $ist = $alt === '' ? 0 : substr_count($roh, $alt);
        }
        if ($ist <= 0 || ($soll > 0 && $ist !== $soll)) {
            $fehler[] = array('regel' => $i, 'soll' => $soll, 'ist' => $ist, 'alt' => mb_substr($alt, 0, 80));
            continue;
        }
        $roh = $re ? preg_replace('~' . $alt . '~u', (string) $g[1], $roh) : str_replace($alt, (string) $g[1], $roh);
    }
    return array($roh, $fehler);
}

function ccp_seo_felder() {
    return array('titel' => 'rank_math_title', 'beschreibung' => 'rank_math_description',
                 'fb_titel' => 'rank_math_facebook_title', 'fb_beschreibung' => 'rank_math_facebook_description',
                 'tw_titel' => 'rank_math_twitter_title', 'tw_beschreibung' => 'rank_math_twitter_description');
}

function ccp_umstellen() {
    if (get_option('ccp_umgestellt')) {
        return array();
    }
    // Ohne angemeldeten Nutzer würde wp_update_post <style>, <script> und data-Attribute entfernen.
    kses_remove_filters();
    $log = array();
    foreach (ccp_entwuerfe() as $id) {
        list($neu, $fehler) = ccp_neuer_inhalt($id, (string) get_post_field('post_content', $id, 'raw'));
        if (is_string($neu) && $neu !== '') {
            $r = wp_update_post(wp_slash(array('ID' => $id, 'post_content' => $neu)), true);
            if (is_wp_error($r)) {
                $log[$id] = 'Fehler: ' . $r->get_error_message();
                continue;
            }
        }
        $seo = json_decode((string) get_post_meta($id, '_ccp_neu_seo', true), true);
        if (is_array($seo)) {
            $alt = array();
            foreach (ccp_seo_felder() as $m) {
                $alt[$m] = get_post_meta($id, $m, true);
            }
            update_post_meta($id, '_ccp_alt_seo', wp_slash(wp_json_encode($alt, JSON_UNESCAPED_UNICODE))); // zum Zurückholen
            foreach (ccp_seo_felder() as $k => $m) {
                if (!empty($seo[$k])) {
                    update_post_meta($id, $m, $seo[$k]);
                }
            }
        }
        update_post_meta($id, '_ccp_alt_gesichert', 1); // alte Fassung liegt in den Revisionen
        delete_post_meta($id, '_ccp_neu');
        delete_post_meta($id, '_ccp_neu_seo');
        delete_post_meta($id, '_ccp_regeln');
        $log[$id] = $fehler ? array('ok_mit_luecken' => $fehler) : 'ok';
    }
    kses_init_filters();
    update_option('ccp_umgestellt', array('zeit' => current_time('mysql'), 'seiten' => $log), false);
    wp_cache_flush();
    do_action('ccp_nach_umstellung', $log);
    return $log;
}

/* ------------------------------------------------------------------ */
/* Vorschau                                                            */
/* ------------------------------------------------------------------ */

function ccp_vorschau_aktiv() {
    static $an = null;
    if ($an !== null) {
        return $an;
    }
    $t = ccp_token();
    if (isset($_GET['ccp_vorschau']) && hash_equals($t, (string) $_GET['ccp_vorschau'])) {
        if (!headers_sent()) {
            setcookie('ccp_vorschau', $t, time() + 3 * HOUR_IN_SECONDS, COOKIEPATH ?: '/', '', is_ssl(), true);
        }
        return $an = true;
    }
    if (isset($_GET['ccp_vorschau']) && $_GET['ccp_vorschau'] === 'aus') {
        if (!headers_sent()) {
            setcookie('ccp_vorschau', '', time() - 3600, COOKIEPATH ?: '/');
        }
        return $an = false;
    }
    return $an = (isset($_COOKIE['ccp_vorschau']) && hash_equals($t, (string) $_COOKIE['ccp_vorschau']));
}

function ccp_vorschau_inhalt($id) {
    if (!ccp_vorschau_aktiv() || get_option('ccp_umgestellt')) {
        return null;
    }
    $roh = (string) get_post_field('post_content', $id, 'raw');
    list($neu) = ccp_neuer_inhalt($id, $roh);
    return $neu;
}

add_action('template_redirect', function () {
    if (ccp_vorschau_aktiv()) {
        nocache_headers();
        header('X-Robots-Tag: noindex, nofollow', true);
        if (!get_option('ccp_umgestellt')) {
            // Regeln für Vorlagen-Teile und Blöcke auf die fertige Ausgabe anwenden (deren HTML wird unverändert ausgegeben).
            ob_start(function ($html) {
                foreach (ccp_entwuerfe() as $id) {
                    $typ = get_post_type($id);
                    // Vorlagen-Teile (z. B. Startseiten-Kopf) nur auf der Startseite anwenden, sonst greifen ihre Regeln fremde Seiten an.
                    if ($typ === 'wp_template_part' && !is_front_page()) {
                        continue;
                    }
                    if ($typ !== 'page') {
                        list($neu) = ccp_neuer_inhalt($id, $html, true);
                        if (is_string($neu) && $neu !== '' && !get_post_meta($id, '_ccp_neu', true)) {
                            $html = $neu;
                        }
                    }
                }
                return $html;
            });
        }
    }
});

// Vor do_blocks (Priorität 9) den Rohinhalt tauschen.
add_filter('the_content', function ($c) {
    $id = get_the_ID();
    if ($id && in_the_loop() && is_main_query()) {
        $neu = ccp_vorschau_inhalt($id);
        if ($neu !== null) {
            return $neu;
        }
    }
    return $c;
}, 1);

add_filter('rank_math/frontend/title', function ($t) {
    return ccp_seo_vorschau('titel', $t);
});
add_filter('rank_math/frontend/description', function ($t) {
    return ccp_seo_vorschau('beschreibung', $t);
});
function ccp_seo_vorschau($k, $wert) {
    if (!is_singular('page') || !ccp_vorschau_aktiv() || get_option('ccp_umgestellt')) {
        return $wert;
    }
    $seo = json_decode((string) get_post_meta(get_queried_object_id(), '_ccp_neu_seo', true), true);
    if (!is_array($seo) || empty($seo[$k])) {
        return $wert;
    }
    return $seo[$k]; // fertiger Text ohne Rank-Math-Variablen
}

add_action('wp_footer', function () {
    if (!ccp_vorschau_aktiv() || get_option('ccp_umgestellt')) {
        return;
    }
    echo '<div style="position:fixed;left:12px;bottom:12px;z-index:99999;background:#e8f320;color:#09090a;font:700 13px/1.3 system-ui,sans-serif;padding:9px 13px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.35)">Vorschau: Preise ab 05.01.2027 · <a href="?ccp_vorschau=aus" style="color:#09090a">beenden</a></div>';
});

/* ------------------------------------------------------------------ */
/* Größenauswahl (Politur, Keramik)                                    */
/* ------------------------------------------------------------------ */

add_action('wp_enqueue_scripts', function () {
    $u = plugin_dir_url(__FILE__) . 'assets/';
    wp_enqueue_style('ccp', $u . 'ccp.css', array(), CCP_VERSION);
    wp_enqueue_script('ccp', $u . 'ccp.js', array(), CCP_VERSION, true);
});

/* ------------------------------------------------------------------ */
/* REST (nur Administratoren)                                          */
/* ------------------------------------------------------------------ */

function ccp_pruefen($id) {
    $roh = (string) get_post_field('post_content', $id, 'raw');
    list($neu, $fehler) = ccp_neuer_inhalt($id, $roh);
    $regeln = json_decode((string) get_post_meta($id, '_ccp_regeln', true), true);
    return array(
        'id'      => $id,
        'seite'   => get_the_title($id),
        'art'     => get_post_meta($id, '_ccp_neu', true) ? 'voll' : 'regeln',
        'regeln'  => is_array($regeln) ? count($regeln) : 0,
        'fehler'  => $fehler,
        'bytes'   => is_string($neu) ? strlen($neu) : 0,
        'sha256'  => is_string($neu) ? hash('sha256', $neu) : null,
        'seo'     => json_decode((string) get_post_meta($id, '_ccp_neu_seo', true), true),
    );
}

add_action('rest_api_init', function () {
    $admin = function () {
        return current_user_can('manage_options');
    };
    register_rest_route(CCP_NS, '/entwurf', array(
        'methods'             => 'POST',
        'permission_callback' => $admin,
        'callback'            => function (WP_REST_Request $r) {
            $id = (int) $r['id'];
            $m  = (int) $r['media'];
            if (!$id || !in_array(get_post_type($id), ccp_typen(), true)) {
                return new WP_Error('ccp_seite', 'Seite nicht gefunden', array('status' => 404));
            }
            if ($m) {
                $f = get_attached_file($m);
                if (!$f || !is_readable($f) || strtolower(pathinfo($f, PATHINFO_EXTENSION)) !== 'txt') {
                    return new WP_Error('ccp_datei', 'Datei nicht lesbar', array('status' => 400));
                }
                $inhalt = file_get_contents($f);
                if (!is_string($inhalt) || strlen($inhalt) < 100) {
                    return new WP_Error('ccp_leer', 'Inhalt zu kurz', array('status' => 400));
                }
                update_post_meta($id, '_ccp_neu', wp_slash($inhalt));
                wp_delete_attachment($m, true);
            }
            if (is_array($r['regeln'])) {
                $regeln = array();
                foreach ($r['regeln'] as $g) {
                    if (is_array($g) && isset($g[0], $g[1]) && is_string($g[0]) && is_string($g[1]) && $g[0] !== '') {
                        $regeln[] = array($g[0], $g[1], isset($g[2]) ? (int) $g[2] : 1, !empty($g[3]) ? 1 : 0);
                    }
                }
                update_post_meta($id, '_ccp_regeln', wp_slash(wp_json_encode($regeln, JSON_UNESCAPED_UNICODE)));
            }
            $seo = array();
            foreach (array_keys(ccp_seo_felder()) as $k) {
                if (isset($r[$k]) && $r[$k] !== '') {
                    $seo[$k] = sanitize_text_field($r[$k]);
                }
            }
            if ($seo) {
                $alt = json_decode((string) get_post_meta($id, '_ccp_neu_seo', true), true);
                update_post_meta($id, '_ccp_neu_seo', wp_slash(wp_json_encode(array_merge(is_array($alt) ? $alt : array(), $seo))));
            }
            return ccp_pruefen($id);
        },
    ));
    register_rest_route(CCP_NS, '/entwurf-loeschen', array(
        'methods'             => 'POST',
        'permission_callback' => $admin,
        'callback'            => function (WP_REST_Request $r) {
            $id = (int) $r['id'];
            delete_post_meta($id, '_ccp_neu');
            delete_post_meta($id, '_ccp_neu_seo');
            delete_post_meta($id, '_ccp_regeln');
            return array('id' => $id, 'geloescht' => true);
        },
    ));
    register_rest_route(CCP_NS, '/status', array(
        'methods'             => 'GET',
        'permission_callback' => $admin,
        'callback'            => function () {
            $s = array();
            foreach (ccp_entwuerfe() as $id) {
                $s[] = ccp_pruefen($id);
            }
            $n = wp_next_scheduled('ccp_umstellen');
            return array(
                'version'    => CCP_VERSION,
                'stichtag'   => CCP_STICHTAG,
                'cron'       => $n ? wp_date('d.m.Y H:i', $n) : null,
                'umgestellt' => get_option('ccp_umgestellt') ?: false,
                'token'      => ccp_token(),
                'entwuerfe'  => $s,
            );
        },
    ));
    register_rest_route(CCP_NS, '/jetzt-umstellen', array(
        'methods'             => 'POST',
        'permission_callback' => $admin,
        'callback'            => function (WP_REST_Request $r) {
            if ($r['bestaetigen'] !== 'JA') {
                return new WP_Error('ccp_bestaetigen', 'bestaetigen=JA fehlt', array('status' => 400));
            }
            return ccp_umstellen();
        },
    ));
});
