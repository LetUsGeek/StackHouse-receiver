// Habillage de l'écran TV (maquette du 13/12/2026) : colonne de gauche (logo, tour, chrono, thème),
// zone de jeu au centre, scores à droite (toque à gauche du rond de celui qui dessine),
// bandeaux « À toi, X ! », « X a trouvé ! » et écran de victoire.
// Messages gérés ici : S (scores), T (chrono), C (thème), P (étape du tour), F (mot trouvé), V (victoire),
// et pour la partie en réseau : G (propositions et discussion), K (règles : accents, « Tout près ! »).

var ui = {
    phase: 'none',     // none (téléphone ancien) | next | reveal | draw | timeup | found
    drawer: '',
    theme: '',
    lastF: '',
    scores: {},        // nom -> dernier score affiché (pour « +N »)
    rows: {},          // nom -> élément de ligne (gardé pour animer les changements de place)
    foundTimer: null,
    net: false,        // partie en réseau (P|…|net)
    chat: []           // lignes affichées : { el, at }
};

function $(id) { return document.getElementById(id); }

function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function initial(name) { return esc(String(name || '?').charAt(0).toUpperCase()); }

var DEFAULT_COLORS = ['#350B56', '#6E67B4', '#8A3D7A', '#2F5D8A', '#B04A7E', '#4B3A9E',
    '#2E7D7A', '#C0603F', '#7B52B8', '#D08A2E', '#4F7A3A', '#9E4F5C'];

function colorOr(c, i) { return /^#[0-9a-fA-F]{3,8}$/.test(c || '') ? c : DEFAULT_COLORS[i % 12]; }

// Largeur des colonnes autour de la zone de jeu (appelée quand la zone change de taille)
function layoutColumns(boardWidth) {
    var side = Math.max(160, (window.innerWidth - boardWidth) / 2 - window.innerHeight * 0.06);
    $('leftCol').style.width = side + 'px';
    $('divers_droite').style.width = side + 'px';
}

// Nuage barré : joueur hors ligne (partie en réseau)
var OFFLINE_SVG = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#6E67B4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M7 18h10a4 4 0 0 0 .8-7.9A6 6 0 0 0 6.3 9.6 4.2 4.2 0 0 0 7 18z"/><path d="M3 3l18 18"/></svg>';

// ---------- Scores ----------
function updateScorePlayer(myData) {
    var box = $('display_player');
    if (mode_jeu == 1) { // Buffet : pas de scores
        $('divers_droite').style.display = 'none';
        return;
    }
    $('divers_droite').style.display = '';
    var parts = myData.split('|').slice(1);
    var players = [];
    for (var i = 0; i < parts.length; i++) {
        var f = parts[i].split(':');
        if (!f[0]) { continue; }
        players.push({ name: f[0], score: 1 * f[1] || 0, color: colorOr(f[2], i), drawer: i === 0, off: f[3] === 'off' });
    }
    if (players.length < 3 && mode_jeu > 1) {
        // À deux, le score n'a pas d'intérêt (toujours à égalité) : on montre juste qui dessine
    }
    var ranked = players.slice().sort(function (a, b) { return b.score - a.score || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
    var n = ranked.length;
    var maxH = window.innerHeight * 0.8;
    var rowH = Math.min(window.innerHeight * 0.085, (maxH - 16) / Math.max(1, n));
    var font = rowH * 0.5;
    box.style.height = (n * rowH + rowH * 0.25) + 'px';
    var seen = {};
    ranked.forEach(function (p, idx) {
        seen[p.name] = true;
        var row = ui.rows[p.name];
        if (!row) {
            row = document.createElement('div');
            row.className = 'prow';
            row.style.top = (idx * rowH + rowH * 0.12) + 'px';
            box.appendChild(row);
            ui.rows[p.name] = row;
        }
        var prev = ui.scores[p.name];
        var gain = (prev !== undefined && p.score > prev) ? p.score - prev : 0;
        var sz = rowH * 0.72;
        row.className = 'prow' + (p.drawer ? ' drawer' : '') + (p.off ? ' off' : '');
        row.style.height = (rowH * 0.94) + 'px';
        row.style.fontSize = font + 'px';
        row.innerHTML =
            '<span class="phat" style="width:' + sz + 'px;height:' + sz + 'px">' + (p.off ? OFFLINE_SVG : p.drawer ? '<img src="img/toque.png" alt="dessine">' : '') + '</span>' +
            '<span class="pbadge" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + (sz * 0.55) + 'px;background:' + p.color + '">' + initial(p.name) + '</span>' +
            '<span class="pname">' + esc(p.name) + '</span>' +
            '<span class="pscore titan">' + p.score + (gain ? '<span class="pplus titan">+' + gain + '</span>' : '') + '</span>';
        if (gain) {
            row.classList.remove('bump'); void row.offsetWidth; row.classList.add('bump');
        }
        // nouvelle place : glisse (transition CSS sur top), légèrement après le « +N »
        var top = (idx * rowH + rowH * 0.12) + 'px';
        if (gain) { setTimeout(function () { row.style.top = top; }, 450); } else { row.style.top = top; }
        ui.scores[p.name] = p.score;
    });
    Object.keys(ui.rows).forEach(function (name) {
        if (!seen[name]) { ui.rows[name].remove(); delete ui.rows[name]; delete ui.scores[name]; }
    });
}

// ---------- Chrono : T|mm:ss|couleur|points du chef|restant/total ----------
function displayTimer(myData) {
    var t = myData.split('|');
    var el = $('div_timer');
    var red = /^#?f{2}0{4}$/i.test(t[2] || '') || /^#?ff0000$/i.test(t[2] || '');
    el.textContent = t[1] || '';
    el.style.color = red ? '#E0221B' : '#350B56';
    el.className = 'titan' + (red ? ' hurry' : '');
    var arc = $('timerArc');
    arc.setAttribute('stroke', red ? '#E0221B' : '#350B56');
    if (t[4] && t[4].indexOf('/') > 0) {
        var rt = t[4].split('/');
        var frac = Math.max(0, Math.min(1, (1 * rt[0]) / (1 * rt[1] || 1)));
        arc.setAttribute('stroke-dashoffset', String(314.16 * (1 - frac)));
    } else {
        arc.setAttribute('stroke-dashoffset', '0');
    }
    var pts = $('remaining_points');
    if (mode_jeu == 3 || (ui.net && mode_jeu == 2)) {
        pts.style.display = 'flex';
        $('ptsValue').textContent = t[3] || 0;
    } else {
        pts.style.display = 'none';
    }
    pts.classList.toggle('zero', t[5] === 'zero');
}

// ---------- Thème ----------
function displayClue(myData) {
    ui.theme = myData.split('|')[1] || '';
    renderTheme();
}

function renderTheme() {
    var showTheme = (ui.phase === 'draw' || ui.phase === 'timeup' || ui.phase === 'found' || ui.phase === 'none') && ui.theme;
    var revealing = ui.phase === 'reveal';
    var shown = $('themeShown');
    var wasHidden = shown.style.display === 'none';
    shown.style.display = showTheme ? 'block' : 'none';
    $('themeReveal').style.display = revealing ? 'flex' : 'none';
    $('themeWait').style.display = (!showTheme && !revealing) ? 'block' : 'none';
    if (showTheme) {
        if ($('div_indice').textContent !== ui.theme || wasHidden) {
            $('div_indice').textContent = ui.theme;
            shown.classList.remove('reveal'); void shown.offsetWidth; shown.classList.add('reveal');
        }
    }
    if (revealing) {
        $('themeRevealText').innerHTML = tr('{name} découvre<br>son mot', { name: esc(ui.drawer || tr('Le joueur')) }) + '<span class="d1">.</span><span class="d2">.</span><span class="d3">.</span>';
    }
}

// ---------- Étape du tour : P|phase|dessinateur|tour|tours ----------
// Salon de la partie réseau : J|code|lien|fermé. Le code et le QR code restent affichés jusqu'au
// début de la partie (message P d'une autre étape) ; les joueurs inscrits sont dans la colonne de droite.
function handleLobby(myData) {
    var j = myData.split('|');
    var code = j[1] || '', url = j[2] || '';
    if (!code) { $('overlayLobby').style.display = 'none'; return; }
    if (ui.lobbyKey !== code + url) {
        ui.lobbyKey = code + url;
        $('lobbyCode').innerHTML = code.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
        try {
            var qr = qrcode(0, 'M');
            qr.addData(url);
            qr.make();
            $('lobbyQr').innerHTML = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
        } catch (e) {
            $('lobbyQr').innerHTML = '';
        }
    }
    $('lobbyLocked').style.display = j[3] === '1' ? 'block' : 'none';
    var ov = $('overlayLobby');
    if (ov.style.display !== 'block') {
        ov.style.display = 'block';
        var card = $('lobbyCard');
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    }
}

function handlePhase(myData) {
    var p = myData.split('|');
    if (p[1] && p[1] !== 'none') { $('overlayLobby').style.display = 'none'; }
    ui.phase = p[1] || 'none';
    ui.drawer = p[2] || '';
    var tour = 1 * p[3] || 0, tours = 1 * p[4] || 0;
    ui.net = p[5] === 'net';
    document.body.classList.toggle('net', ui.net);
    $('victory').style.display = 'none';
    $('tourBox').style.visibility = tours > 0 ? 'visible' : 'hidden';
    if (tours > 0) {
        $('tourValue').innerHTML = tour + '<small> / ' + tours + '</small>';
    }
    if (ui.phase === 'next' && ui.drawer) {
        $('nextTour').textContent = tours > 0 ? tr('Tour {tour} / {tours}', { tour: tour, tours: tours }) : '';
        $('nextName').textContent = tr('À toi, {name} !', { name: ui.drawer });
        $('nextHint').textContent = ui.net ? tr('Tout le monde sur son téléphone !') : tr('{name} prend le téléphone', { name: ui.drawer });
        var ov = $('overlayNext');
        if (ov.style.display !== 'block') {
            ov.style.display = 'block';
            var card = $('nextCard');
            card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
        }
    } else {
        $('overlayNext').style.display = 'none';
    }
    var tu = $('overlayTimeUp');
    if (ui.phase === 'timeup') {
        $('timeUpHint').textContent = ui.drawer
            ? tr('{name} choisit : continuer pour 0 point ou passer son tour', { name: ui.drawer })
            : tr('On continue pour 0 point ou on passe au mot suivant ?');
        if (tu.style.display !== 'block') {
            tu.style.display = 'block';
            var tc = $('timeUpCard');
            tc.classList.remove('pop'); void tc.offsetWidth; tc.classList.add('pop');
        }
    } else {
        tu.style.display = 'none';
    }
    // found : mot trouvé, le dessinateur choisit qui l'a trouvé sur le téléphone (3 joueurs ou plus)
    var fw = $('overlayFoundWait');
    if (ui.phase === 'found') {
        $('foundWaitHint').innerHTML = tr('{name} choisit qui a trouvé', { name: esc(ui.drawer || tr('Le dessinateur')) }) + '<span class="d1">.</span><span class="d2">.</span><span class="d3">.</span>';
        if (fw.style.display !== 'block') {
            fw.style.display = 'block';
            var fc = $('foundWaitCard');
            fc.classList.remove('pop'); void fc.offsetWidth; fc.classList.add('pop');
        }
    } else {
        fw.style.display = 'none';
    }
    renderTheme();
}

// ---------- Mot trouvé : F|qui a trouvé|dessinateur|mot|points|horodatage ----------
function handleFound(myData) {
    if (myData === ui.lastF) { return; }
    ui.lastF = myData;
    $('overlayFoundWait').style.display = 'none';
    var f = myData.split('|');
    var finder = f[1], drawer = f[2], word = f[3] || '', pts = 1 * f[4] || 0;
    $('foundWho').textContent = finder ? tr('{name} a trouvé !', { name: finder }) : tr('Trouvé !');
    $('foundWord').textContent = String(word).toUpperCase();
    $('foundPts').textContent = (pts > 0 && finder && drawer) ? tr('+{pts} pour {finder} et pour {drawer}', { pts: pts, finder: finder, drawer: drawer }) : '';
    var b = $('foundBanner');
    b.style.display = 'block';
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    clearTimeout(ui.foundTimer);
    ui.foundTimer = setTimeout(function () { b.style.display = 'none'; }, 2600);
}

// ---------- Victoire : V|tours|nom:score:couleur|... ----------
function handleVictory(myData) {
    if (myData === ui.lastV && $('victory').style.display === 'block') { return; } // renvoi périodique : rien ne change
    ui.lastV = myData;
    $('overlayLobby').style.display = 'none';
    $('overlayTimeUp').style.display = 'none';
    $('overlayFoundWait').style.display = 'none';
    $('overlayNext').style.display = 'none';
    var v = myData.split('|');
    var tours = 1 * v[1] || 0;
    var list = [];
    for (var i = 2; i < v.length; i++) {
        var f = v[i].split(':');
        if (f[0]) { list.push({ name: f[0], score: 1 * f[1] || 0, color: colorOr(f[2], i - 2) }); }
    }
    list.sort(function (a, b) { return b.score - a.score || (a.name < b.name ? -1 : 1); });
    var rank = 0;
    list.forEach(function (p, i) { if (i === 0 || p.score !== list[i - 1].score) { rank = i + 1; } p.rank = rank; });
    var tie = list.length > 1 && list[1].score === list[0].score;
    $('vKicker').textContent = tours > 1 ? tr('Fin des {n} tours', { n: tours }) : tr('Fin de la partie');
    $('vTitle').textContent = list.length ? (tie ? tr('Égalité !') : tr('{name} gagne !', { name: list[0].name })) : tr('Bravo !');
    var HEIGHT_OF_RANK = { 1: 30, 2: 21, 3: 15 }; // en vh, selon la place : les ex aequo sont à la même hauteur
    var order = [list[1], list[0], list[2]].filter(Boolean); // 2 joueurs : podium centré, sans marche vide
    $('vPodium').innerHTML = order.map(function (p, k) {
        if (!p) { return '<div class="step"></div>'; }
        var first = p.rank === 1;
        var s = first ? 13 : 11;
        return '<div class="step">' + (first ? '<img class="crown" src="img/toque.png" alt="">' : '') +
            '<span class="av" style="width:' + s + 'vh;height:' + s + 'vh;font-size:' + (s * 0.48) + 'vh;background:' + p.color + '">' + initial(p.name) + '</span>' +
            '<span class="nm">' + esc(p.name) + '</span><span class="pt">' + tr('{n} pts', { n: p.score }) + '</span>' +
            '<div class="blk titan" style="height:' + (HEIGHT_OF_RANK[p.rank] || 15) + 'vh;animation-delay:' + [0.4, 0.1, 0.6][k] + 's">' + p.rank + '</div></div>';
    }).join('');
    var rest = list.slice(3);
    $('vRest').style.display = rest.length ? 'block' : 'none';
    $('vRest').innerHTML = rest.map(function (p) {
        return '<div class="vrow"><span class="rk titan">' + p.rank + '</span><span class="av" style="background:' + p.color + '">' + initial(p.name) + '</span>' +
            '<span class="nm">' + esc(p.name) + '</span><span class="titan">' + tr('{n} pts', { n: p.score }) + '</span></div>';
    }).join('');
    var colors = ['#350B56', '#6E67B4', '#C0603F', '#D08A2E', '#FFFFFF', '#B04A7E'];
    var conf = '';
    for (var c = 0; c < 60; c++) {
        conf += '<i class="confetti" style="left:' + (Math.random() * 100) + 'vw;width:' + (0.8 + Math.random() * 0.8) + 'vh;height:' + (1.2 + Math.random() * 1) + 'vh;background:' +
            colors[c % colors.length] + ';animation-duration:' + (3 + Math.random() * 3) + 's;animation-delay:' + (Math.random() * 4) + 's"></i>';
    }
    $('confetti').innerHTML = tie ? '' : conf; // pas de confettis en cas d'égalité
    $('overlayNext').style.display = 'none';
    $('foundBanner').style.display = 'none';
    $('victory').style.display = 'block';
}

// ---------- Partie en réseau : règles K|accents|toutPres (1 = actif) ----------
function handleRules(myData) {
    var k = myData.split('|');
    $('ruleAccents').classList.toggle('off', k[1] !== '1'); // é barré : accents ignorés
    $('ruleNear').classList.toggle('off', k[2] !== '1');    // ≈ barré : pas de « Tout près ! »
    // Durée d'affichage des messages choisie par l'hôte (en s, 0 = toujours : les 6 derniers restent)
    if (k[3] !== undefined && k[3] !== '') { CHAT_SHOW_MS = k[3] === '0' ? Infinity : 1000 * k[3]; layoutChat(); }
}

// ---------- Partie en réseau : G|genre|couleur|n°|nom|texte ----------
// Sans fond, en bas à gauche. La plus récente en bas ; l'avant-dernière ligne visible à 75 %,
// celle d'avant à 40 %, rien au-dessus. Chaque ligne s'efface au bout de 7 s.
var CHAT_SHOW_MS = 7000;
var CHAT_OPACITY = [1, 1, 1, 1, 0.75, 0.4];

function handleChat(myData) {
    var g = myData.split('|');
    if (g.length < 6) { return; }
    var kind = g[1], color = colorOr(g[2], 0), name = g[4], text = g.slice(5).join('|');
    var el = document.createElement('div');
    el.className = 'cline new';
    var body = kind === 'found' ? '<span class="found">' + tr('a trouvé !') + '</span>' : esc(text);
    if (kind === 'near') { body += ' <span class="near">' + tr('Tout près !') + '</span>'; }
    el.innerHTML = '<b style="color:' + color + '">' + esc(name) + '</b> ' + body;
    $('chatFeed').appendChild(el);
    ui.chat.push({ el: el, at: Date.now() });
    layoutChat();
}

function layoutChat() {
    var now = Date.now();
    ui.chat = ui.chat.filter(function (c) {
        if (now - c.at > CHAT_SHOW_MS + 700) { c.el.remove(); return false; }
        if (ui.chat.length - ui.chat.indexOf(c) > 12) { c.el.remove(); return false; } // « toujours » : pas d'accumulation
        return true;
    });
    var n = ui.chat.length;
    ui.chat.forEach(function (c, i) {
        var fromBottom = n - 1 - i;
        var o = CHAT_OPACITY[fromBottom];
        if (o === undefined) { o = 0; }
        if (now - c.at > CHAT_SHOW_MS) { o = 0; }
        c.el.style.opacity = o;
        if (fromBottom >= CHAT_OPACITY.length + 2) { c.el.remove(); }
    });
}
setInterval(layoutChat, 500);
