<?php
/* App-Seite der Treuekarte. Variablen kommen aus carcura-treuekarte.php: $cfg, $manifest, $v. */
if (!defined('ABSPATH')) {
    exit;
}
?><!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#09090a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Carcura">
<title>Carcura Treuekarte</title>
<link rel="manifest" href="<?php echo esc_url($manifest); ?>">
<link rel="apple-touch-icon" href="<?php echo esc_url(plugins_url('assets/icon-180.png', __FILE__)); ?>">
<link rel="icon" href="<?php echo esc_url(plugins_url('assets/icon-192.png', __FILE__)); ?>">
<style>
*,*::before,*::after{box-sizing:border-box}
:root{--y:#e8f320;--ink:#09090a;--card:#151518;--line:rgba(255,255,255,.12);--muted:#a9abb2;--ease:cubic-bezier(.16,1,.3,1)}
html,body{margin:0;background:var(--ink);color:#fff;font:16px/1.55 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Inter,sans-serif;-webkit-font-smoothing:antialiased}
body{min-height:100vh;padding:max(18px,env(safe-area-inset-top)) 18px max(28px,env(safe-area-inset-bottom));background:radial-gradient(120% 60% at 85% -10%,rgba(232,243,32,.13),transparent 60%),var(--ink)}
main{max-width:460px;margin:0 auto}
h1,h2,p{margin:0}
button,input{font:inherit}
.top{display:flex;align-items:center;justify-content:space-between;margin:4px 0 22px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.14em;font-size:13px}
.brand img{width:34px;height:34px;border-radius:9px}
.chip{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);background:var(--y);border-radius:99px;padding:5px 10px}
h1{font-size:34px;line-height:1.05;letter-spacing:-.035em;font-weight:800}
h1 span{color:var(--y)}
.lead{margin-top:12px;color:#cfd0d4}
.box{margin-top:16px;padding:18px;border:1px solid var(--line);border-radius:20px;background:rgba(255,255,255,.035)}
.box h2{font-size:17px;letter-spacing:-.01em;margin-bottom:6px}
.box p{color:var(--muted);font-size:14.5px}
label{display:block;font-size:13px;font-weight:700;color:#d9dade;margin:0 0 7px}
input[type=text],input[type=tel],input[type=password]{width:100%;min-height:52px;padding:12px 15px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:#111114;color:#fff;font-size:17px;outline:none}
input:focus{border-color:var(--y)}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:54px;margin-top:12px;padding:14px 18px;border:0;border-radius:99px;background:var(--y);color:var(--ink);font-weight:800;font-size:16px;cursor:pointer;transition:transform .15s,opacity .2s}
.btn:active{transform:scale(.98)}
.btn[disabled]{opacity:.4}
.btn.ghost{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.3)}
.btn.dark{background:#1d1d21;color:#fff;border:1px solid var(--line)}
.small{font-size:12.5px;color:#8e9097;line-height:1.5;margin-top:10px}
.small a,.links a{color:#d9dade}
.steps{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:10px;counter-reset:s}
.steps li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;font-size:14.5px;color:#dcdde1}
.steps li::before{content:counter(s);flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--y);color:var(--ink);font-weight:800;font-size:13px}
.ios-share{display:inline-block;vertical-align:-3px;width:17px;height:17px}

/* Karte */
.card{position:relative;overflow:hidden;padding:22px 20px 20px;border-radius:26px;border:1px solid rgba(232,243,32,.35);background:radial-gradient(90% 70% at 100% 0%,rgba(232,243,32,.2),transparent 60%),linear-gradient(155deg,#1c1c20,#0c0c0d 70%);box-shadow:0 30px 70px rgba(0,0,0,.6);animation:rein .9s var(--ease) both}
.card::after{content:"";position:absolute;inset:-40% auto -40% -60%;width:40%;transform:rotate(18deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.08),transparent);animation:glanz 6s 1.2s ease-in-out infinite}
@keyframes rein{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
@keyframes glanz{0%,70%{left:-60%}100%{left:130%}}
.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.card small{display:block;font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--y)}
.card b.name{display:block;margin-top:4px;font-size:26px;letter-spacing:-.03em;line-height:1.1;word-break:break-word}
.card .seit{font-size:12px;color:#8e9097;text-align:right;white-space:nowrap}
.stamps{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:22px 0 16px}
.st{position:relative;aspect-ratio:1;border-radius:50%;border:1.5px dashed rgba(255,255,255,.25);display:grid;place-items:center;color:rgba(255,255,255,.28);font-weight:800;font-size:13px}
.st.on{border:0;background:var(--y);color:var(--ink);box-shadow:0 0 22px rgba(232,243,32,.35)}
.st.on svg{width:58%;height:58%}
.st.neu{animation:stempel .7s var(--ease) both}
@keyframes stempel{0%{transform:scale(2.2) rotate(-25deg);opacity:0}55%{transform:scale(.88) rotate(4deg);opacity:1}100%{transform:none}}
.st.ziel{border-color:rgba(232,243,32,.6);color:var(--y)}
.progress{font-size:15px;color:#e4e5e8}
.progress strong{color:var(--y)}
.reward{margin-top:14px;padding:14px 16px;border-radius:16px;background:var(--y);color:var(--ink);font-weight:800;font-size:16px;line-height:1.35;animation:rein .8s var(--ease) both}
.reward span{display:block;font-weight:600;font-size:13.5px;margin-top:2px}
.qr{display:grid;grid-template-columns:116px 1fr;gap:16px;align-items:center}
.qr canvas,.qr img{width:116px;height:116px;border-radius:12px;background:#fff;padding:7px;image-rendering:pixelated}
.ok{color:var(--y);font-weight:800}
.links{display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;margin-top:26px;font-size:12.5px;color:#8e9097}
.links button{background:none;border:0;color:#8e9097;text-decoration:underline;padding:0;font-size:12.5px;cursor:pointer}
.toast{position:fixed;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translate(-50%,160%);opacity:0;visibility:hidden;width:max-content;max-width:min(92vw,420px);padding:13px 18px;border-radius:16px;background:#f3f1e9;color:var(--ink);font-weight:700;font-size:14.5px;box-shadow:0 20px 50px rgba(0,0,0,.5);transition:transform .45s var(--ease),opacity .3s,visibility .3s;z-index:9}
.toast.on{transform:translate(-50%,0);opacity:1;visibility:visible}
.team-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 4px;border-bottom:1px solid var(--line);cursor:pointer}
.team-row b{font-size:16px}
.team-row span{color:var(--muted);font-size:13.5px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid2 .btn{margin-top:10px;font-size:14px;min-height:48px}
.hidden{display:none!important}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<main id="app" aria-live="polite"><p style="color:#8e9097;margin-top:40px;text-align:center">Lädt …</p></main>
<div class="toast" id="toast" role="status"></div>
<script>window.CCTK=<?php echo wp_json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); ?>;window.CCTK.logo=<?php echo wp_json_encode(plugins_url('assets/icon-192.png', __FILE__), JSON_UNESCAPED_SLASHES); ?>;</script>
<script src="<?php echo esc_url(plugins_url('assets/qrcode.js', __FILE__) . '?v=' . $v); ?>"></script>
<script src="<?php echo esc_url(plugins_url('assets/app.js', __FILE__) . '?v=' . $v); ?>"></script>
</body>
</html>
