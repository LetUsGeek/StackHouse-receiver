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
    function keepAwake() {
        var v = document.getElementById('eveil');
        if (v && v.paused) {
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
    keepAwake();
    requestWakeLock();
    log('Wake Lock ' + (navigator.wakeLock ? 'disponible' : 'absent sur cet appareil'));

    // Lecture « officielle » de la vidéo anti-veille par le lecteur Cast. Sur Android TV, c'est l'état
    // de lecture Cast (PLAYING) que le système regarde avant de lancer l'écran de veille : une vidéo
    // jouée en douce dans la page ne suffit pas. Le téléphone affiche alors « StackHouse · Partie en
    // cours » dans ses notifications, comme pour une vidéo castée.
    var playerManager = context.getPlayerManager();
    var eveil = document.getElementById('eveil');
    if (eveil) {
        playerManager.setMediaElement(eveil);
    }
    function playKeepAwakeMedia() {
        var req = new cast.framework.messages.LoadRequestData();
        req.autoplay = true;
        var media = new cast.framework.messages.MediaInformation();
        media.contentId = new URL('img/eveil.mp4', window.location.href).href;
        media.contentUrl = media.contentId;
        media.contentType = 'video/mp4';
        media.streamType = cast.framework.messages.StreamType.BUFFERED;
        var meta = new cast.framework.messages.GenericMediaMetadata();
        meta.title = 'StackHouse';
        meta.subtitle = 'Partie en cours';
        media.metadata = meta;
        req.media = media;
        var p = playerManager.load(req);
        if (p && p.then) {
            p.then(function () { log('Lecture Cast anti-veille lancée'); }, function (e) {
                log('Lecture Cast anti-veille refusée : ' + (e && (e.message || e.reason || e.type)));
            });
        }
    }
    // Un appui sur pause (notification du téléphone) arrêterait la protection : on l'ignore.
    playerManager.setMessageInterceptor(cast.framework.messages.MessageType.PAUSE, function () {
        return null;
    });
    // La vidéo est en boucle, mais si le lecteur la termine ou l'arrête, on la relance.
    playerManager.addEventListener(cast.framework.events.EventType.MEDIA_FINISHED, function () {
        setTimeout(playKeepAwakeMedia, 1000);
    });
    context.addEventListener(cast.framework.system.EventType.READY, function () {
        playKeepAwakeMedia();
    });

    log('cast.js chargé, SDK CAF ' + cast.framework.VERSION + ', UA ' + navigator.userAgent);
    try {
        context.start(options);
        log('Récepteur démarré, canal ' + NAMESPACE);
    } catch (error) {
        log('ÉCHEC start() : ' + (error && error.message) + ' | ' + (error && error.stack ? error.stack.slice(0, 600) : ''));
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
