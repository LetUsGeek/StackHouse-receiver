var mycontainer;
var mycanvas;
var mycontext;
var mycanvas2;
var mycontext2;
var myImages = {};
var modeOmbreChinoise = 0;
var mode_jeu=0;
var phone_gameAreaSize = [1024,760];
var cast_gameAreaSize = [1024,760];
var cast_divers_droiteAreaSize = [1024,760];
var img_phoneSize = 100;
var ratio_img = img_phoneSize/512;
const numImages = 50;
var timerTest = Date.now();
var dateTemp = Date.now();
var i_display = 1;
var intervalSend = undefined;

var datestart= Date.now();


var buibuiGlobal =0 ;
// var origin = 0 ; // origine en haut à gauche du canevas pour les translations
// ---- Diagnostic des formes (affiché sur la TV pendant 40 s après le premier dessin) ----
var shapeDiag = { msgs: {}, svgOk: 0, svgErr: 0, svgNoDraw: 0, pngOk: 0, pngErr: 0, drawErr: 0, lastErr: '', board: '' };
var shapeDiagUntil = 0;
// Version déployée (le déploiement met ?v=<commit> sur les scripts) : montre si la TV a bien la dernière.
(function () {
    var sc = document.querySelector('script[src*="imaginegame.js"]');
    var mv = sc && sc.src.match(/[?&]v=([^&]+)/);
    window.RECEIVER_VERSION = mv ? 'v' + mv[1] : '';
})();
// Taille du plateau et test d'écriture/relecture d'un pixel (savoir si getImageData marche ici)
function canvasInfo() {
    try {
        var c = mycanvas;
        if (!c) { return ' · plateau absent'; }
        var r = c.getBoundingClientRect();
        var t = document.createElement('canvas'); t.width = 4; t.height = 4;
        var tc = t.getContext('2d'); tc.fillStyle = '#f00'; tc.fillRect(0, 0, 4, 4);
        var ok = tc.getImageData(1, 1, 1, 1).data[3] > 0;
        return ' · canvas ' + c.width + 'x' + c.height + ' affiché ' + Math.round(r.width) + 'x' + Math.round(r.height) +
            ' à (' + Math.round(r.left) + ',' + Math.round(r.top) + ') · relecture pixel ' + (ok ? 'OK' : 'KO');
    } catch (e) {
        return ' · canvas ? (' + ((e && e.name) || e) + ')';
    }
}
function chromeVersion() {
    var m = navigator.userAgent.match(/Chrome\/(\d+)/);
    return m ? 'Chrome ' + m[1] : navigator.userAgent.slice(0, 40);
}
function showShapeDiag() {
    var m = shapeDiag.msgs, msgText = Object.keys(m).map(function (k) { return k + '×' + m[k]; }).join(' ') || 'aucun';
    var text = 'Diagnostic ' + (window.RECEIVER_VERSION || '') + ' · messages reçus : ' + msgText + ' · ' + chromeVersion() +
        ' · SVG chargés ' + shapeDiag.svgOk + '/' + numImages +
        ' (erreurs ' + shapeDiag.svgErr + ', non dessinables ' + shapeDiag.svgNoDraw + ')' +
        ' · PNG de secours ' + shapeDiag.pngOk + (shapeDiag.pngErr ? ' (erreurs ' + shapeDiag.pngErr + ')' : '') +
        ' · erreurs de dessin ' + shapeDiag.drawErr + (shapeDiag.lastErr ? ' : ' + shapeDiag.lastErr : '') +
        (shapeDiag.board ? ' · plateau : ' + shapeDiag.board : '') +
        (shapeDiag.lastD ? ' · dernier D : ' + shapeDiag.lastD : '') +
        (shapeDiag.lastI ? ' · dernier I : ' + shapeDiag.lastI : '') +
        canvasInfo();
    if (window.receiverLog) { window.receiverLog(text); }
    console.log('[diag] ' + text);
    if (Date.now() > shapeDiagUntil) { return; }
    var el = document.getElementById('shape-diag');
    if (!el) {
        el = document.createElement('div');
        el.id = 'shape-diag';
        el.style.cssText = 'position:fixed;left:8px;bottom:8px;max-width:70%;z-index:9999;padding:6px 10px;border-radius:8px;background:rgba(53,11,86,.85);color:#fff;font:16px sans-serif;pointer-events:none';
        document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.display = 'block';
    clearTimeout(showShapeDiag.timer);
    showShapeDiag.timer = setTimeout(function () { el.style.display = 'none'; }, Math.max(0, shapeDiagUntil - Date.now()));
}

var origin = 1 ; // origine au centre du canevas pour les translations


// Bandeau de diagnostic visible 60 s dès l'ouverture du récepteur sur la TV
shapeDiagUntil = Date.now() + 180000;
setTimeout(function () { try { showShapeDiag(); } catch (e) {} }, 500);
setInterval(function () { if (Date.now() < shapeDiagUntil) { showShapeDiag(); } }, 3000);

function newImagineBoard() {
    // window.location.reload(true);
    
    if (document.body)
        {
        var larg = window.innerWidth;
        console.log("larg",larg);
        var haut = window.innerHeight;
        console.log("haut",haut);
        cast_gameAreaSize = [haut, Math.round(phone_gameAreaSize[1]*haut/phone_gameAreaSize[0])];
        cast_divers_droiteAreaSize = [haut, Math.round(window.innerWidth-cast_gameAreaSize[1])];

        var temps9 = window.devicePixelRatio; 
        var temps1 = window.innerHeight; 
        var temps2 = window.innerWidth;
        var temps3 = window.availHeight;
        var temps4 = window.availWidth;  
        var temps5 = screen.height; 
        var temps6 = screen.width;
        var temps7 = screen.availHeight;
        var temps8 = screen.availWidth;

        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' screen.width = ' + screen.width;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' screen.height = ' + screen.height;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' document.querySelector(html).clientWidth = ' + document.querySelector('html').clientWidth;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' document.querySelector(html).clientHeight = ' + document.querySelector('html').clientHeight;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' window.innerWidth = ' + window.innerWidth;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' window.innerHeight = ' + window.innerHeight;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' screen.availWidth = ' + screen.availWidth;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' screen.availHeight = ' + screen.availHeight;
        // document.getElementById('display_score').innerHTML = document.getElementById('display_score').innerHTML + '<br>' + ' window.devicePixelRatio = ' + window.devicePixelRatio;

        

        }
    console.log("cast_gameAreaSize = ",cast_gameAreaSize);
    console.log("cast_divers_droiteAreaSize = ",cast_divers_droiteAreaSize);

    document.getElementById('imagineBoard').remove();
    document.getElementById('imagineBoard-container').style.width = cast_gameAreaSize[1]+"px";
    document.getElementById('imagineBoard-container').style.height = cast_gameAreaSize[0]+"px";
    document.getElementById('divers_droite').style.width = cast_divers_droiteAreaSize[1]+"px";
    document.getElementById('divers_droite').style.height = cast_divers_droiteAreaSize[0]+"px";
    
    document.getElementById('imagineBoard-container').innerHTML = "<canvas id='imagineBoard' style='width:100%;height: 100%;'></canvas>";
    mycanvas = document.getElementById('imagineBoard');
    console.log('Mise à jour de la taille de l ecran')
    mycanvas.width=phone_gameAreaSize[1];
    mycanvas.height=phone_gameAreaSize[0];
    mycontext = mycanvas.getContext('2d');
    if (window.receiverLog) {
        window.receiverLog('Plateau : fenêtre ' + window.innerWidth + 'x' + window.innerHeight + ', zone ' + cast_gameAreaSize[1] + 'x' + cast_gameAreaSize[0] + ', canvas ' + mycanvas.width + 'x' + mycanvas.height);
    }
    if(modeOmbreChinoise ==1){
        mycontext.filter="brightness(0%)";
    }
    mycontext.font = "bold 20px sans-serif";
    
    //Chargement du tableau de toutes les images
    // Vrai si l'image se dessine vraiment dans un canvas (au moins un pixel non transparent).
    function canDrawImage(img) {
        try {
            var c = document.createElement('canvas');
            c.width = 32; c.height = 32;
            var ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, 32, 32);
            var d = ctx.getImageData(0, 0, 32, 32).data;
            for (var k = 3; k < d.length; k += 4) { if (d[k] > 0) { return true; } }
            return false;
        } catch (e) {
            return false; // canvas « sali » par le SVG sur un vieux moteur : on prend le PNG
        }
    }
    var loadedImages = 0;
    
    for (var i=0; i<numImages; i++) { 
        myImages[i] = new Image();
        myImages[i].src = 'img/'+i+'.svg'; // formes vectorielles : nettes quelle que soit la taille sur la TV
        // myImages[current_image_id].style="filter: brightness(0.4);"
        // myImages[i].width = '50px';
        // myImages[i].height = '50px';
        myImages[i].id = i;
        // Les images se chargent après le premier message « I » : on redessine dès que l'une arrive.
        // Certains appareils Cast chargent le SVG mais ne savent pas le dessiner dans un canvas
        // (rien ne s'affiche) : on vérifie sur un petit canvas et on passe alors au PNG de secours.
        myImages[i].onload = function() {
            if (/\.svg$/.test(this.src)) {
                shapeDiag.svgOk++;
                if (!canDrawImage(this)) {
                    shapeDiag.svgNoDraw++;
                    this.src = 'img/' + this.id + '.png';
                    showShapeDiag();
                    return;
                }
            } else {
                shapeDiag.pngOk++;
            }
            showShapeDiag();
            if (lastImagesMessage) {
                displayImages(lastImagesMessage);
            }
        };
        myImages[i].onerror = function() {
            if (/\.svg$/.test(this.src)) {
                shapeDiag.svgErr++;
                this.src = 'img/' + this.id + '.png';
            } else {
                shapeDiag.pngErr++;
            }
            showShapeDiag();
        };
        // myImages[i].onload = function() {
        //     if(++loadedImages >= numImages) {
        //         displayImages(myData, mySenderId);
        //     }
        // }
    }   

       
}




function log_test(msg) {
    if (true) {
        var debug = document.getElementById('debug');
        var tmpHTML = debug.innerHTML;
        debug.innerHTML = '';
        debug.innerHTML = msg + '<br/>' + tmpHTML;
    }
}

function generateMessageNicho(data){
    switch (data) {
        // Protocole:
        // 1er champ = type de message (I_full = image, I_delta = move, S = score, C = chat, T = timer)
        // Pour les images I    
        // Séparateur d'images: "|"
            // Sous-séparateur de champs: ":"
            // 0ème champ: Instance de la carte de 0 à n
            // 1er champ: Numéro d'image (lié au nom du fichier .png)
            // 2nd champ: Coordonnées X du centre de l'image par rapport à l'origine du canvas (en haut à gauche / ou au milieu de l'image en fonction du paramètre origin)
            // 3ème champ: Coordonnées Y du centre de l'image par rapport à l'origine du canvas (en haut à gauche / ou au milieu de l'image en fonction du paramètre origin)
            // 4ème champ: Scale X - nombre entier en pourcentage
            // 5ème champ: Scale Y - nombre entier en pourcentage
            // 6ème champ: Rotation - en degré dans le sens horaire
            
            // 7ème champ : xRotate - flip horizontal (1= no flip, -1 = flip)
            // 8ème champ : yRotate - flip vertical (1= no flip, -1 = flip)
            // Nota : pas de zindex car les images sont envoyées dans l'ordre i.e. la 1ère image est celle affichée au premier plan

        // Pour le Display D  
            // 1er champ: résolution du téléphone hauteur:largeur en nombre de pixels x10
            // 2ème champ : 1 pour mode "Ombre chinoise", 0 sinon 
            // 3ème champ : Type de menu
                    // 1 = Menu à volonté
                    // 2 = Menu Classique
                    // 3 = Menu du Chef

        case 'left':
          console.log('Direction = gauche');
        //   var intervalID = window.setInterval(handleMessage, 20, 'I|16:0:0:100:100:0:1:1|25:375:375:20:20:45:1:1|13:375:175:50:50:75:-1:1', 'Nicho_Id');

        //   var timerintervalID = window.setInterval(handleMessage, 100, 'T|05:49', 'Nicho_Id');
        handleMessage('D|5300:3600|0|2', 'Nicho_Id');
        // handleMessage('S|nicho:2|buibui:7|tonio:-2|guigui:11|nicho2:11|buibui2buibui2buibui2buibui2buibui2buibui2:7|tonio2:0|guigui2:110|buibui:7|tonio:-2|guigui:11|nicho2:11|buibui2:7|tonio2:0|guigui2:110');
        // handleMessage('S|nicho:2|buibui:7|tonio:-2|guigui:11|nicho2:11|buibui2buibui2buibui2buibui2buibui2buibui2:7|tonio2:0|guigui2:110|buibui:7|tonio:-2|guigui:11|nicho2:11');
        handleMessage('S|nicho:20000|buibuibuibuibuibuibuibuibuibui:7|nicho:20000|buibuibuibuibuibuibuibuibuibui:7');
        
        handleMessage('T|04:32|#FF0000|5', 'Nicho_Id');
        //Pour le Timer T
            // 1er champ : mm:ss
            // 2ème champ : couleur à afficher en hexa #xxxxxx
            // 3ème champ : score restant pour le menu du chef (entre 0 et 5)


        handleMessage('C|expression', 'Nicho_Id');
        
        
        
        // await delay(1000);
        // handleMessage('T|05:49', 'Nicho_Id');
        // handleMessage('P|Nicho&Tonio', 'Nicho_Id');
        
        // setTimeout(() => {
        //     handleMessage('I|1:0:0:200:200:0:1:1|2:90:132:100:100:60:1:1|3:-90:-100:50:50:-75:-1:1', 'Nicho_Id');
        // }, 200); 

        let i = 1;
        let refreshPeriod = 100;
        intervalSend = setTimeout(function run() {
          let messageTest = 'I|1:0:0:200:200:0:1:1|2:90:132:100:100:60:1:1|3:-90:-100:50:50:-75:-1:1';
            // if(i%1==0){
            //     // console.log('timerTest Avant',timerTest);
            //     timerTest = Date.now()-dateTemp;
            //     dateTemp=Date.now();
            //     // console.log('timerTest Après',timerTest);
            //     console.log("i = ",i," messageTest = ",messageTest, "timerTest =", timerTest);
            // }
            i++;
            messageTest = 'I|45:'+Math.round(-0.2*i)+':'+Math.round(-0.1*i)+':200:200:0:1:1|2:90:132:'+(100+i)+':'+(100+i)+':60:1:1|3:-90:-100:50:50:'+i+':-1:1';
            // console.log("i = ",i," messageTest = ",messageTest, "timerTest =", timerTest);
          handleMessage(messageTest,'Nicho_Id');
            // handleMessage('I|1:0:0:200:200:0:1:1|2:90:132:100:100:60:1:1', 'Nicho_Id');
            // handleMessage('I', 'Nicho_Id');

          intervalSend = setTimeout(run, refreshPeriod);
        }, refreshPeriod);
        
        //   handleMessage('I|18:275:375:100:100:-30:1:1|24:375:375:100:100:45:1:1','Nicho_Id')
        //   if (leftGlobal<300)
          {
            // window.requestAnimationFrame(handleMessage(leftGlobal));
          }

          break;
        case 'right':
            console.log('Direction = droite');
            if(intervalSend!=undefined){
                console.log("Arret de l'envoi périodique des castMessage");
                clearInterval(intervalSend);	//Permet de supprimer la commande régulière de createCastMessage
              }
            break;
        case 'up':
            console.log('Direction = haut');
            break;
        case 'down' :
            console.log('Direction = bas');
            break;
        default:
          console.log(`Sorry, we are out of ${data}.`);
      }
}


function handleMessage(myData, mySenderId) {


    // var tableau_parametres_images = myData.split("|");
    // console.log("myData[0]",myData[0]);
    // document.getElementById('log_nicho').innerHTML += Date.now()+'\n';
    
    var timeElapsed = Date.now();
    var today = new Date(timeElapsed);
    // document.getElementById('div_timer').innerHTML = document.getElementById('div_timer').innerHTML+'<br/>'+today.toISOString();
    
    shapeDiag.msgs[myData[0]] = (shapeDiag.msgs[myData[0]] || 0) + 1;
    if (myData[0] === 'D') { shapeDiag.lastD = myData.slice(0, 40); }
    if (myData[0] === 'I') { shapeDiag.lastI = myData.slice(0, 70); }
    if (Date.now() < shapeDiagUntil) { showShapeDiag(); }
    switch (myData[0]) {
        case 'I' :
            // console.log('myData = ',myData);
            displayImages(myData, mySenderId);
            // //Affichage des logs à la place du timer
            // i_display++;
            // let modulo=2;
            // console.log("i_display=",i_display);
            // if(i_display%modulo==0){
            //     timerTest = Date.now()-dateTemp;
            //     dateTemp=Date.now();
            //     let dateTemp2 = new Date;
            //     let dateTempFormated = String(dateTemp2.getHours()).padStart(2,'0') + ":" + String(dateTemp2.getMinutes()).padStart(2,'0') + ":" + String(dateTemp2.getSeconds()).padStart(2,'0');
            //     document.getElementById('div_timer').innerHTML = 'last I message date : '+ dateTempFormated + '<br>' +  'last I message raw date : '+ dateTemp +'<br>'+ 'delay between ' + modulo + ' I messages = ' + timerTest +'<br>'+ 'last I message received = ' + myData.substring(0,50) + '...';
            // }
            break;
        case 'T' :
            displayTimer(myData, mySenderId);
            break;
        case 'C' :
            displayClue(myData, mySenderId);
            break;
        case 'D' :
            updateGameAreaSize(myData, mySenderId);
            break;
        case 'S' :
            updateScorePlayer(myData, mySenderId);
            break;
        default :
            console.log('Undefined message received '+myData);
    }
    // document.getElementById('log_nicho').innerHTML += Date.now()+'\n';
    
};

// Les noms viennent du téléphone : on les échappe avant de les insérer dans le HTML.
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function truncate(str, n){
    return (str.length > n) ? str.substr(0, n-1) + '&hellip;' : str;
  };

// Réduit la police du tableau des scores jusqu'à ce qu'il tienne dans son cadre (sans retour à la ligne).
function fitScoreTable(fontSize, fontSizeMin) {
    var box = document.getElementById('display_player');
    var tables = box.querySelectorAll('.tablescores');
    var outer = box.querySelector('.tabledecentrage');
    var size = fontSize;
    function overflows() {
        var w = outer ? outer.scrollWidth : box.scrollWidth;
        var h = 0; // le tableau extérieur fait 100 % de haut : on mesure les colonnes de scores
        for (var t = 0; t < tables.length; t++) { h = Math.max(h, tables[t].offsetHeight); }
        return w > box.clientWidth * 0.92 || h > box.clientHeight * 0.95;
    }
    while (size > fontSizeMin && overflows()) {
        size = Math.max(fontSizeMin, size - 2);
        for (var t = 0; t < tables.length; t++) { tables[t].style.fontSize = size + 'px'; }
        var imgs = box.querySelectorAll('.colstacker img');
        for (var k = 0; k < imgs.length; k++) { imgs[k].height = size; imgs[k].width = size; }
    }
}

function updateScorePlayer(myData, mySenderId){
    
    var tableau_player = [];
    var tableau_player_temp = myData.split("|");
    var max_number_of_player_to_display = 12;
    var fontSizeMin = 4;
    var fontSizeMax = 70;
    var maxCarNbInName = 16;
    var maxPlayerNbInCol = 4;
    // mycontext.fontSize = fontSizeMax;
    // while(document.getElementById("display_player").clientWidth<1.25*2*16*mycontext.measureText('W').width)
    // {
    //     fontSizeMax--;
    //     mycontext.fontSize=fontSizeMax;
    // }
    // var temp1 = document.getElementById("display_player");
    // var temp2 = document.getElementById("display_player").style.height;
    // var temp3 = document.getElementById("display_player").clientHeight;
    var fontSizeMax1Col = Math.min(fontSizeMax,document.getElementById("display_player").clientWidth/((maxCarNbInName+4)*1*0.5));
    var fontSizeMax2Col = Math.min(fontSizeMax,document.getElementById("display_player").clientWidth/((maxCarNbInName+4)*2*0.5));

    var fontSizeOfTableScore = Math.min(fontSizeMax,Math.max(fontSizeMin,1*0.9*(document.getElementById("display_player").clientHeight-16)/(Math.min(tableau_player_temp.length,max_number_of_player_to_display+2))-16));
    fontSizeOfTableScore = Math.min(fontSizeOfTableScore,fontSizeMax1Col);
    if(tableau_player_temp.length>=maxPlayerNbInCol){
        fontSizeOfTableScore=2*fontSizeOfTableScore;
        fontSizeOfTableScore = Math.min(fontSizeOfTableScore,fontSizeMax2Col);
    }    
    
    
    
    if(mode_jeu==1){
        var obj = document.getElementById('divers_droite');
        var old = document.getElementById('display_player');
        obj.removeChild(old);
    } else {
        
        
        var tableauHTMLplayer = "<table class=tabledecentrage><tr><td><table class=tablescores style='font-size:"+ fontSizeOfTableScore +"px;'>";
        //tableau_player est un tableau d'objets "player", chaque objet a trois propriétés : name, score, isStacker

        for (var i=1; i<tableau_player_temp.length; i++) { 
            var current_player_parameters = tableau_player_temp[i].split(":");
            tableau_player.push({name:current_player_parameters[0],score:current_player_parameters[1],isStacker:(i==1)});
        }

        tableau_player.sort(function compare(a, b) {
            if (1*a.score < 1*b.score)
            return 1;
            if (1*a.score > 1*b.score)
            return -1;
            if (1*a.score == 1*b.score)
            {
                if (a.name < b.name)
                return -1;
                if (a.name > b.name)
                return 1;
            }
            return 0;
        })
        
        var number_of_player_to_display = Math.min(max_number_of_player_to_display,tableau_player.length); 
        for (var i=0; i<number_of_player_to_display; i++) { 
            if (tableau_player[i].isStacker)
            {
                    tableauHTMLplayer = tableauHTMLplayer + "<tr class=rowstacker><td class=colstacker><img src=./img/toque.png height="+ fontSizeOfTableScore+"width="+fontSizeOfTableScore+"></img></td>";
            }
            else {
                tableauHTMLplayer = tableauHTMLplayer + "<tr class=rowpasstacker><td class=colstacker>&nbsp;</td>";
            }
                    
            tableauHTMLplayer = tableauHTMLplayer + "<td class=colnames>"+ escapeHtml(truncate(tableau_player[i].name,maxCarNbInName)) + "</td><td class=columnscore>"+ tableau_player[i].score + "</td></tr>";
            if((number_of_player_to_display>maxPlayerNbInCol) && (i==Math.trunc((number_of_player_to_display+1)/2)-1))
            {
                tableauHTMLplayer = tableauHTMLplayer + "</table></td><td><table class=tablescores style='font-size:"+ fontSizeOfTableScore +"px;'>";
            }
            
        }
        
        if (max_number_of_player_to_display<tableau_player.length)
        {
            tableauHTMLplayer = tableauHTMLplayer + "<tr class=rowpasstacker><td></td><td class=colnames>&hellip;</td></tr>";
        }
        
        tableauHTMLplayer = tableauHTMLplayer+"</table></td></tr></table>";
        
        document.getElementById('display_player').innerHTML = tableauHTMLplayer;
        fitScoreTable(fontSizeOfTableScore, fontSizeMin);

    }
}

function updateGameAreaSize(myData, mySenderId) {
    var tableau_gameAreaSize = myData.split("|");
    var temp_phone_gameAreaSize;
    console.log('traitement nouveau message D=Display du téléphone :',myData)
    temp_phone_gameAreaSize = tableau_gameAreaSize[1].split(":");
    console.log("phone_gameAreaSize",phone_gameAreaSize);
 
  
    if((0.1*temp_phone_gameAreaSize[0]!=phone_gameAreaSize[0])||(0.1*temp_phone_gameAreaSize[1]!=phone_gameAreaSize[1])) {
        console.log('mie à jour variable phone_gameAreaSize');
        phone_gameAreaSize[0] = 0.1*temp_phone_gameAreaSize[0];
        phone_gameAreaSize[1] = 0.1*temp_phone_gameAreaSize[1];
        console.log("phone_gameAreaSize = ",phone_gameAreaSize);
        if((tableau_gameAreaSize[2]==1)||(tableau_gameAreaSize[2]=="1")||(tableau_gameAreaSize[2]=="true")){
            modeOmbreChinoise = 1;
        }
        newImagineBoard();
    }


    switch(tableau_gameAreaSize[3]){
                // 3ème champ : Type de menu
                    // 1 = Menu à volonté
                    // 2 = Menu Classique
                    // 3 = Menu du Chef
        case '1':
            console.log('1 = Menu à volonté');
            mode_jeu=1;
            break;
        case '2':
            console.log('2 = Menu Classique');
            mode_jeu=2;
            break;
        case '3':
            console.log('3 = Menu du Chef');
            mode_jeu=3;
            break;
        default :
            console.log('Menu inconnu');
            mode_jeu=0;
    }
}

function displayTimer(myData, mySenderId) {
    var tableau_timer = myData.split("|");

    // var d = new Date();
    // var hours = String(d.getHours()).padStart(2,'0') + ":" + String(d.getMinutes()).padStart(2,'0') + ":" + String(d.getSeconds()).padStart(2,'0');
    // console.log(hours);
    // document.getElementById('div_timer').innerHTML = 'Update heure du receiver = ' + hours + '<br>' + document.getElementById('div_timer').innerHTML;

    document.getElementById('div_timer').innerHTML = "<font style='font-size:100%; color:"+tableau_timer[2]+";'>" + tableau_timer[1]+"</font>";
    
    var remainingPoints = document.getElementById('remaining_points');
    if(mode_jeu==3){
        remainingPoints.style.display = '';
        var fontSizeMin = 8;
        var fontSizeMax = 70;
        var fontSizeOfDisplayRemPoints = Math.min(fontSizeMax,Math.max(fontSizeMin,0.9*(document.getElementById("remaining_points").clientHeight-16)));
        document.getElementById('remaining_points').style.fontSize=fontSizeOfDisplayRemPoints.toString()+"px";
        document.getElementById('remaining_points').innerHTML = "Points en jeu : "+tableau_timer[3];
    } else {
        // « Points en jeu » ne sert qu'au Menu du Chef : on masque le bloc (le retirer du DOM
        // faisait planter le message T suivant).
        remainingPoints.style.display = 'none';
    }
    
}

function displayClue(myData, mySenderId) {
    var tableau_clue = myData.split("|");
    var fontSizeMin = 8;
    var fontSizeMax = 70;
    var fontSizeOfDisplayClue = Math.min(fontSizeMax,Math.max(fontSizeMin,0.9*(document.getElementById("div_indice").clientHeight-16)));
     
    document.getElementById('div_indice').style.fontSize=fontSizeOfDisplayClue.toString()+"px";
    document.getElementById('div_indice').textContent = tableau_clue[1];
    
}

var lastImagesMessage = null; // dernier message « I », pour redessiner quand les images finissent de charger

function displayImages(myData, mySenderId) {
    lastImagesMessage = myData;
    
    // Dessin direct sur le canvas visible : tout est fait dans la même tâche JS, le navigateur
    // n'affiche que le résultat final (le canvas tampon hors écran ne s'affichait pas sur Android TV).
    var mycontext2 = mycontext;
    mycontext.clearRect(0, 0, mycanvas.width, mycanvas.height);

    var tableau_parametres_images = myData.split("|");
    
    buibuiGlobal = buibuiGlobal + 1;
    buibuiGlobal = 0;

    if (tableau_parametres_images.length==1){
        mycontext.clearRect(0,0, mycanvas.width,mycanvas.height);
    }
    


    for (var i=1; i<tableau_parametres_images.length; i++) { 
        var current_image_parameters = tableau_parametres_images[i].split(":");
        var current_image_id = current_image_parameters[0];
            mycontext2.save();
            // console.log('origin',origin);
            // console.log('current_image_parameters',current_image_parameters)
            // console.log('mycanvas.width',mycanvas.width)
            // console.log('mycanvas.height',mycanvas.height)
            
           if (origin==0)
            {
                // mycontext.translate((1*current_image_parameters[1]+1*buibuiGlobal)%mycanvas.width, current_image_parameters[2]); 
                mycontext2.translate((1*current_image_parameters[1]), (1*current_image_parameters[2])); 
            }
            else if (origin==1) 
            {
                // mycontext.translate((1*current_image_parameters[1]+1*buibuiGlobal)%mycanvas.width + 1*mycanvas.width/2, 1*current_image_parameters[2] + 1*mycanvas.height/2);
                // console.log("translate canvas",(1*current_image_parameters[1]) + 1*mycanvas.width/2, (1*current_image_parameters[2]) + 1*mycanvas.height/2);
                mycontext2.translate((1*current_image_parameters[1]) + 1*mycanvas.width/2, (1*current_image_parameters[2]) + 1*mycanvas.height/2);
            }
            // mycontext.rotate(((buibuiGlobal)*1+(current_image_parameters[5])*1)*(2*Math.PI)/360);
            mycontext2.rotate(((current_image_parameters[5])*1)*(2*Math.PI)/360);
            mycontext2.scale(current_image_parameters[6]*current_image_parameters[3]/100,current_image_parameters[7]*current_image_parameters[4]/100);
            try {
                mycontext2.drawImage(myImages[current_image_id], -myImages[current_image_id].width*ratio_img/2, -myImages[current_image_id].height*ratio_img/2, img_phoneSize,img_phoneSize);
            } catch (e) {
                shapeDiag.drawErr++;
                shapeDiag.lastErr = (e && e.name) || String(e);
            }
            // mycontext.drawImage(myImages[current_image_id], -myImages[current_image_id].width/2, -myImages[current_image_id].height/2);
            mycontext2.restore(); 

    }   
    // Premier dessin avec des formes : on mesure ce qui apparaît vraiment sur le plateau
    if (!shapeDiag.measured && tableau_parametres_images.length > 1) {
        shapeDiag.measured = true;
        shapeDiagUntil = Math.max(shapeDiagUntil, Date.now() + 60000);
        setTimeout(function () {
            try {
                var c2 = mycontext2.canvas, d2 = mycontext2.getImageData(0, 0, c2.width, c2.height).data, n2 = 0;
                for (var k2 = 3; k2 < d2.length; k2 += 4) { if (d2[k2]) { n2++; } }
                shapeDiag.board = n2 ? n2 + ' pixels dessinés' : 'rien de dessiné';
            } catch (e) {
                shapeDiag.board = 'lecture impossible (' + ((e && e.name) || e) + ')';
            }
            showShapeDiag();
        }, 1500);
    }
    if (window.debug && window.receiverLog) {
        var ids = tableau_parametres_images.slice(1).map(function (p) { var id = p.split(':')[0]; return id + (myImages[id] && myImages[id].complete && myImages[id].naturalWidth ? '✓' : '✗'); });
        var r = mycanvas.getBoundingClientRect();
        var px = mycontext.getImageData(0, 0, mycanvas.width, mycanvas.height).data, painted = 0;
        for (var k = 3; k < px.length; k += 4) { if (px[k]) { painted++; } }
        ids.push('pixels=' + painted);
        window.receiverLog('Images ' + ids.join(' ') + ' sur canvas ' + mycanvas.width + 'x' + mycanvas.height + ' affiché ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' à x=' + Math.round(r.left));
    }

};

// newImagineBoard();
// generateMessageNicho('left');