// Récepteur Chromecast StackHouse : Web Receiver (CAF v3).
// Reçoit les messages texte du téléphone sur le canal StackHouse et les transmet au jeu (imaginegame.js).

(function () {
    var NAMESPACE = 'urn:x-cast:fr.BuibuiNicho';

    // Ajouter ?debug=1 à l'URL (ou passer window.debug à true) pour afficher le journal à l'écran.
    // Ajouter ?debug=1 à l'URL déclarée dans la console Cast pour afficher le journal à l'écran.
    window.debug = /[?&]debug=1\b/.test(window.location.search);

    window.addEventListener('error', function (e) {
        log('ERREUR JS : ' + e.message + ' (' + e.filename + ':' + e.lineno + ')');
    });

    window.receiverLog = log;

    function log(msg) {
        if (!window.debug) {
            return;
        }
        var debug = document.getElementById('debug');
        if (debug) {
            debug.style.display = 'block';
            debug.textContent = msg + '\n' + debug.textContent.slice(0, 5000);
        }
        console.log(msg);
    }

    var context = cast.framework.CastReceiverContext.getInstance();
    var options = new cast.framework.CastReceiverOptions();

    // Les messages sont du texte brut (« I|… », « T|… »), pas du JSON.
    options.customNamespaces = {};
    options.customNamespaces[NAMESPACE] = cast.framework.system.MessageType.STRING;
    // Pas de lecture média : sans ça, le Chromecast ferme l'application au bout de quelques minutes d'inactivité.
    options.disableIdleTimeout = true;
    options.statusText = 'StackHouse';

    context.addEventListener(cast.framework.system.EventType.SENDER_CONNECTED, function (event) {
        log('Téléphone connecté : ' + event.senderId);
    });

    context.addEventListener(cast.framework.system.EventType.SENDER_DISCONNECTED, function (event) {
        log('Téléphone déconnecté : ' + event.senderId);
        // Plus aucun téléphone connecté : on ferme l'application sur la TV.
        if (context.getSenders().length === 0) {
            context.stop();
        }
    });

    // Anti-veille : la petite vidéo muette en boucle (index.html) doit vraiment jouer ; on la relance
    // si le système la met en pause. Sans lecture en cours, l'Android TV (Shield) passe en veille.
    var videoCut = false; // vidéo coupée depuis la page de test (« X|video »), pour savoir si un défaut d'affichage vient d'elle
    function toggleVideo() {
        var v = document.getElementById('eveil');
        videoCut = !videoCut;
        v.style.display = videoCut ? 'none' : '';
        if (videoCut) { v.pause(); } else { keepAwake(); }
        log('Vidéo anti-veille ' + (videoCut ? 'coupée' : 'remise'));
    }
    function keepAwake() {
        var v = document.getElementById('eveil');
        if (v && v.paused && !videoCut) {
            var p = v.play();
            if (p && p.catch) { p.catch(function (e) { log('Vidéo anti-veille refusée : ' + (e && e.message)); }); }
        }
    }
    // Verrou d'écran (Screen Wake Lock) : demande directe au système de garder l'écran allumé.
    // La vidéo seule ne suffisait pas sur la Shield (veille au bout de quelques minutes). Le verrou
    // tombe quand la page est masquée : on le redemande à chaque retour et toutes les 30 s.
    var wakeLock = null;
    function requestWakeLock() {
        if (wakeLock || !navigator.wakeLock || !navigator.wakeLock.request) {
            return;
        }
        navigator.wakeLock.request('screen').then(function (lock) {
            wakeLock = lock;
            log('Verrou anti-veille obtenu');
            lock.addEventListener('release', function () {
                wakeLock = null;
                log('Verrou anti-veille relâché');
            });
        }).catch(function (e) {
            log('Verrou anti-veille refusé : ' + (e && e.message));
        });
    }
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') {
            requestWakeLock();
            keepAwake();
        }
    });
    setInterval(function () { keepAwake(); requestWakeLock(); }, 30000);
    document.addEventListener('DOMContentLoaded', keepAwake);
    // Journal : la vidéo de la page joue-t-elle vraiment ? (l'ancienne, en 16×16 px, était refusée par
    // certaines TV : « no supported sources », donc aucune protection contre la veille).
    (function () {
        var v = document.getElementById('eveil');
        if (!v) { return; }
        v.addEventListener('playing', function () { log('Vidéo anti-veille de la page : lecture OK (' + v.videoWidth + 'x' + v.videoHeight + ')'); });
        v.addEventListener('error', function () { log('Vidéo anti-veille de la page : ERREUR ' + (v.error && v.error.code)); });
    })();
    keepAwake();
    requestWakeLock();
    log('Wake Lock ' + (navigator.wakeLock ? 'disponible' : 'absent sur cet appareil'));

    log('cast.js chargé, SDK CAF ' + cast.framework.VERSION + ', UA ' + navigator.userAgent);
    try {
        context.start(options);
        log('Récepteur démarré, canal ' + NAMESPACE);
    } catch (error) {
        log('ÉCHEC start() : ' + (error && error.message) + ' | ' + (error && error.stack ? error.stack.slice(0, 600) : ''));
    }

    // ---- Essai : anti-veille par le lecteur Cast (désactivé pour les joueurs) ----
    // Sur Android TV, l'écran de veille ne se lance pas pendant une lecture Cast (état PLAYING).
    // Activée d'office le 19/12, cette lecture a fait disparaître les dessins de la TV : on la teste
    // donc seulement depuis la page de test (« X|eveil-video » ou « X|eveil-audio »), journal affiché,
    // pour voir ce qui se passe avant de la rendre automatique.
    var playerManager = context.getPlayerManager();
    var castKeepAwake = null; // 'video' ou 'audio' une fois lancé
    ['ERROR', 'PLAYER_LOAD_COMPLETE', 'PLAYING', 'PAUSE', 'ENDED', 'MEDIA_FINISHED', 'EMPTIED', 'ABORT'].forEach(function (name) {
        var type = cast.framework.events.EventType[name];
        if (!type) { return; }
        playerManager.addEventListener(type, function (e) {
            log('Lecteur Cast : ' + name + (e && e.detailedErrorCode ? ' (code ' + e.detailedErrorCode + ')' : ''));
            if (name === 'MEDIA_FINISHED' && castKeepAwake) {
                setTimeout(function () { startCastKeepAwake(castKeepAwake); }, 1000);
            }
        });
    });
    function startCastKeepAwake(kind) {
        castKeepAwake = kind;
        var el = document.getElementById(kind === 'audio' ? 'eveilAudio' : 'eveil');
        var file = kind === 'audio' ? 'img/eveil.m4a' : 'img/eveil-360p.mp4';
        try {
            playerManager.setMediaElement(el);
            var req = new cast.framework.messages.LoadRequestData();
            req.autoplay = true;
            var media = new cast.framework.messages.MediaInformation();
            media.contentId = new URL(file, window.location.href).href;
            media.contentUrl = media.contentId;
            media.contentType = kind === 'audio' ? 'audio/mp4' : 'video/mp4';
            media.streamType = cast.framework.messages.StreamType.BUFFERED;
            var meta = new cast.framework.messages.GenericMediaMetadata();
            meta.title = 'StackHouse';
            media.metadata = meta;
            req.media = media;
            log('Anti-veille Cast (' + kind + ') : chargement de ' + file);
            var p = playerManager.load(req);
            if (p && p.then) {
                p.then(function () { log('Anti-veille Cast (' + kind + ') : lecture lancée'); }, function (e) {
                    log('Anti-veille Cast refusée : ' + (e && (e.message || e.reason || e.type || JSON.stringify(e))));
                });
            }
        } catch (error) {
            log('Anti-veille Cast : ERREUR ' + (error && error.message));
        }
    }
    function stopCastKeepAwake() {
        castKeepAwake = null;
        try { playerManager.stop(); log('Anti-veille Cast arrêtée'); } catch (error) { log('Arrêt : ' + (error && error.message)); }
        keepAwake(); // relance la vidéo de la page
    }

    // Écoute ajoutée APRÈS start() : le canal est déclaré en STRING dans options.customNamespaces.
    // Ajoutée avant, elle crée le canal avec le type par défaut (JSON) et start() échoue sur
    // certains appareils (« Invalid messageType for the namespace », vu sur NVIDIA Shield).
    try {
        context.addCustomMessageListener(NAMESPACE, function (event) {
            // « X|debug » (envoyé par la page de test) affiche ou masque le journal à l'écran.
            if (event.data === 'X|debug') {
                window.debug = !window.debug;
                document.getElementById('debug').style.display = window.debug ? 'block' : 'none';
                log('Journal activé');
                return;
            }
            if (event.data === 'X|video') {
                toggleVideo();
                return;
            }
            if (event.data === 'X|eveil-video' || event.data === 'X|eveil-audio') {
                startCastKeepAwake(event.data.slice(8));
                return;
            }
            if (event.data === 'X|eveil-stop') {
                stopCastKeepAwake();
                return;
            }
            log('Message : ' + (event.data.length > 80 ? event.data.slice(0, 80) + '…' : event.data));
            try {
                handleMessage(event.data, event.senderId);
            } catch (error) {
                log('Erreur : ' + error);
            }
        });
        log('Écoute du canal active');
    } catch (error) {
        log('ÉCHEC écoute : ' + (error && error.message));
    }
})();
