// Textes de l'écran TV. Le français est écrit dans index.html et stackui.js et sert de clé ;
// les autres langues sont ici. Le téléphone annonce sa langue avec le message L (L|en).
// Un téléphone resté sur une version sans ce message est en français.
var TEXTES_TV = {
    'Tour': { en: 'Round', es: 'Ronda', de: 'Runde', it: 'Giro' },
    'Points<br>en jeu': { en: 'Points<br>at stake', es: 'Puntos<br>en juego', de: 'Punkte<br>im Spiel', it: 'Punti<br>in palio' },
    'é': { en: 'é', es: 'é', de: 'ö', it: 'è' },
    'Thème': { en: 'Category', es: 'Tema', de: 'Thema', it: 'Tema' },
    'Thème secret': { en: 'Secret category', es: 'Tema secreto', de: 'Geheimes Thema', it: 'Tema segreto' },
    'Scores': { en: 'Scores', es: 'Puntos', de: 'Punkte', it: 'Punteggi' },
    'Rejoins la partie !': { en: 'Join the game!', es: '¡Únete a la partida!', de: 'Spiel mit!', it: 'Unisciti alla partita!' },
    'Scanne le QR code avec ton téléphone<br>ou tape le code dans StackHouse.': {
        en: 'Scan the QR code with your phone<br>or type the code in StackHouse.',
        es: 'Escanea el código QR con tu teléfono<br>o escribe el código en StackHouse.',
        de: 'Scanne den QR-Code mit deinem Handy<br>oder gib den Code in StackHouse ein.',
        it: 'Scansiona il codice QR con il telefono<br>o scrivi il codice in StackHouse.'
    },
    'Inscriptions fermées : ça va commencer !': {
        en: 'Game locked: we’re about to start!', es: 'Inscripciones cerradas: ¡vamos a empezar!',
        de: 'Anmeldung geschlossen: Gleich geht’s los!', it: 'Iscrizioni chiuse: si sta per iniziare!'
    },
    'Temps écoulé !': { en: 'Time’s up!', es: '¡Se acabó el tiempo!', de: 'Zeit abgelaufen!', it: 'Tempo scaduto!' },
    'Trouvé !': { en: 'Got it!', es: '¡Acertada!', de: 'Erraten!', it: 'Trovata!' },
    'On rejoue ? Tout se passe sur le téléphone.<br>La TV reste connectée.': {
        en: 'Play again? It all happens on the phone.<br>The TV stays connected.',
        es: '¿Otra partida? Todo se hace en el teléfono.<br>La TV sigue conectada.',
        de: 'Noch ein Spiel? Weiter geht’s am Handy.<br>Der TV bleibt verbunden.',
        it: 'Si rigioca? Tutto avviene sul telefono.<br>La TV resta connessa.'
    },
    'Le joueur': { en: 'The player', es: 'El jugador', de: 'Der Spieler', it: 'Il giocatore' },
    'Le dessinateur': { en: 'The artist', es: 'El dibujante', de: 'Der Zeichner', it: 'Il disegnatore' },
    '{name} découvre<br>son mot': {
        en: '{name} is looking<br>at their word', es: '{name} está viendo<br>su palabra',
        de: '{name} sieht sich<br>das Wort an', it: '{name} sta scoprendo<br>la sua parola'
    },
    'Tour {tour} / {tours}': { en: 'Round {tour} / {tours}', es: 'Ronda {tour} / {tours}', de: 'Runde {tour} / {tours}', it: 'Giro {tour} / {tours}' },
    'À toi, {name} !': { en: 'Your turn, {name}!', es: '¡Te toca, {name}!', de: 'Du bist dran, {name}!', it: 'Tocca a te, {name}!' },
    'Tout le monde sur son téléphone !': { en: 'Everyone on your phones!', es: '¡Todos a sus teléfonos!', de: 'Alle ans Handy!', it: 'Tutti al telefono!' },
    '{name} prend le téléphone': { en: '{name} takes the phone', es: '{name} coge el teléfono', de: '{name} nimmt das Handy', it: '{name} prende il telefono' },
    '{name} choisit : continuer pour 0 point ou passer son tour': {
        en: '{name} is choosing: keep going for 0 points or skip', es: '{name} elige: seguir por 0 puntos o pasar',
        de: '{name} entscheidet: für 0 Punkte weitermachen oder passen', it: '{name} sceglie: continuare per 0 punti o passare'
    },
    'On continue pour 0 point ou on passe au mot suivant ?': {
        en: 'Keep going for 0 points or move on to the next word?', es: '¿Seguimos por 0 puntos o pasamos a la siguiente palabra?',
        de: 'Für 0 Punkte weitermachen oder zum nächsten Wort?', it: 'Si continua per 0 punti o si passa alla prossima parola?'
    },
    '{name} choisit qui a trouvé': {
        en: '{name} is choosing who got it', es: '{name} elige quién ha acertado',
        de: '{name} wählt aus, wer es erraten hat', it: '{name} sceglie chi ha indovinato'
    },
    '{name} a trouvé !': { en: '{name} got it!', es: '¡{name} ha acertado!', de: '{name} hat’s erraten!', it: '{name} ha indovinato!' },
    '+{pts} pour {finder} et pour {drawer}': {
        en: '+{pts} for {finder} and for {drawer}', es: '+{pts} para {finder} y para {drawer}',
        de: '+{pts} für {finder} und für {drawer}', it: '+{pts} per {finder} e per {drawer}'
    },
    'Fin des {n} tours': { en: 'End of the {n} rounds', es: 'Fin de las {n} rondas', de: 'Ende nach {n} Runden', it: 'Fine dei {n} giri' },
    'Fin de la partie': { en: 'Game over', es: 'Fin de la partida', de: 'Spielende', it: 'Fine della partita' },
    'Égalité !': { en: 'It’s a tie!', es: '¡Empate!', de: 'Unentschieden!', it: 'Pareggio!' },
    '{name} gagne !': { en: '{name} wins!', es: '¡Gana {name}!', de: '{name} gewinnt!', it: 'Vince {name}!' },
    'Bravo !': { en: 'Well done!', es: '¡Bravo!', de: 'Bravo!', it: 'Bravi!' },
    '{n} pts': { en: '{n} pts', es: '{n} pts', de: '{n} Pkt.', it: '{n} pt' },
    'a trouvé !': { en: 'got it!', es: '¡ha acertado!', de: 'hat’s erraten!', it: 'ha indovinato!' },
    'Tout près !': { en: 'So close!', es: '¡Casi!', de: 'Ganz knapp!', it: 'Ci sei quasi!' }
};

var langueTV = 'fr';

/** Traduit un texte français : tr('{name} gagne !', { name: 'Léa' }). */
function tr(text, params) {
    var entry = TEXTES_TV[text];
    var out = (entry && entry[langueTV]) || text;
    return params ? out.replace(/\{(\w+)\}/g, function (all, key) { return key in params ? String(params[key]) : all; }) : out;
}

/** Message L|code : traduit les textes fixes de la page (éléments marqués data-tr). */
function handleLangue(myData) {
    var code = (myData.split('|')[1] || 'fr').toLowerCase();
    if (code === langueTV) { return; }
    langueTV = code;
    document.documentElement.lang = code;
    var els = document.querySelectorAll('[data-tr]');
    for (var i = 0; i < els.length; i++) {
        // le texte français d'origine reste dans data-tr, pour pouvoir changer de langue plusieurs fois
        if (!els[i].getAttribute('data-tr')) { els[i].setAttribute('data-tr', els[i].innerHTML); }
        els[i].innerHTML = tr(els[i].getAttribute('data-tr'));
    }
}
