const L_LIVELLO = 28160; // il deserto è largo 22 schermi (22 * 1280)
const ANTICIPO_CAMERA = 280;


//partita
const TEMPO_MAX = 120;
const VITE = 3;
const DURATA_INVULNERABILE = 2000;
const FONT = "Arial";
const BIANCO = "0xFFFFFF";


// il terreno
//const TERRA = "0xB96E54"; 
//const A_TERRENO = 96;
const Y_TERRENO = 624;
const ALTEZZA_EXTRA = 800;  // quanto il livello sale sopra lo schermo (per i pilastri alti)
const MARGINE_CADUTA = 300; // spazio sotto lo schermo in cui MC cade prima di morire

// blocchi presi dalla mappa (360x180 px): 1 px orizzontale = L_LIVELLO / 360, 1 px verticale = 8
// tutte le x e le larghezze sono scalate di 11/12 (da 24 a 22 schermi)
// buchi: 11577-12672 e 18069-19008
const X_TERRENO = [0, 5867, 8917, 12672, 14471, 19008, 19790, 21042];
const L_TERRENO = [5867, 3050, 2660, 1799, 3598, 782, 1252, 7118];
const ALZATE = [-50, 360, 0, 250, -10, 600, 392, 392];

// salto: sale al massimo 900² / (2 * 2000) ≈ 200 px, quindi ogni gradino sale di ~140 px
// e tra una piattaforma e l'altra ci sono ~150-180 px di vuoto (piattaforma 160x60, y = centro)
// scala 1: terreno 0 (674) -> terreno 1 (264)
// scala 2: terreno 2 (624) -> buco -> terreno 3 (374)
// scala 3: terreno 4 (634) -> buco -> terreno 5 (24)
const X_PIATTAFORME = [5300, 5580,  11800, 12130, 12450,  17800, 18140, 18480, 18820];
const Y_PIATTAFORME = [564,  424,   600,   510,   440,    520,   380,   240,   110];

// MC
const X_MC = 200;
const L_MC = 81;
const A_MC = 84;
let ss_MC;

// nemico1
const L_NEMICO = 96; // nemico1.png: 1344x80, 14 frame
const A_NEMICO = 80;
const X_NEMICO1 = [825];
const VEL_NEMICO = 200;      // velocità della pattuglia
const RAGGIO_NEMICO = 300;   // quanto si allontana dal punto di partenza, a dx e a sx
let ss_nemico1;

// nemico2: pattuglia come nemico1, ma ogni tanto salta
const L_NEMICO2 = 96; // nemico2.png: 1344x96, 14 frame
const A_NEMICO2 = 96;
const X_NEMICO2 = [2500];
const VEL_SALTO_NEMICO2 = 700;   // velocità verso l'alto del salto
const ATTESA_SALTO_MIN = 500;   // ms minimi tra un salto e l'altro
const ATTESA_SALTO_MAX = 2000;   // ms massimi tra un salto e l'altro
let ss_nemico2;

// definire i tasti e le velocità
const VEL_CORSA = 600; //600
const VEL_SALTO = 900; //900
const TASTO_SX = PP.key_codes.A;
const TASTO_DX = PP.key_codes.D;
const TASTO_SALTO = PP.key_codes.SPACE;
const TASTO_PAUSA = PP.key_codes.ESC;
const TASTO_GIU = PP.key_codes.S;
const VEL_CADUTA_VELOCE = 2500; // velocità verso il basso quando tieni premuto TASTO_GIU in aria

// schivata: un breve scatto in avanti durante il quale MC non può essere colpito
const TASTO_SCHIVATA = PP.key_codes.SHIFT;
const VEL_SCHIVATA = 2200;                 // velocità orizzontale dello scatto
const DURATA_SCHIVATA = 150;               // ms di scatto
const DURATA_INVULNERABILE_SCHIVATA = 400; // ms in cui MC non prende danni (dall'inizio dello scatto)
const RICARICA_SCHIVATA = 1000;             // ms prima di poter schivare di nuovo

//definire l'attrito
const ATTRITO_SABBIA = 6000;

let piattaforme;
let img_piattaforma;

let img_cuore;
let testo_tempo;
let cuori;
let img_dash;
let icona_dash;                // sotto i cuori: opaca = schivata pronta, trasparente = in ricarica
const ALPHA_DASH_SCARICO = 0.3;
let layer_hud;
let partita_finita;
let secondi;
let vite;
let invulnerabile;
let in_schivata;               // true mentre MC sta scattando
let invulnerabile_schivata;    // true mentre la schivata protegge MC
let schivata_pronta;           // false durante la ricarica
let direzione_schivata;        // 1 = destra, -1 = sinistra


let MC;
let nemico1;
let nemico2;
let terreni;
let animazione = "";
let img_sabbia;
let img_cielo1;
let img_dune2;
let img_dune1;

// parallasse: quanto si sposta ogni layer rispetto alla camera (0 = fermo, 1 = come il terreno)
const PARALLASSE_CIELO = 0.1;
const PARALLASSE_DUNE2 = 0.3;
const PARALLASSE_DUNE1 = 0.5;
let cielo1;
let dune2;
let dune1;

function preload(s) {
  ss_MC = PP.assets.sprite.load_spritesheet(s, "assets/images/gino_spritesheet.png", L_MC, A_MC);
  img_sabbia = PP.assets.image.load(s,"assets/images/sand.png");
  ss_nemico1 = PP.assets.sprite.load_spritesheet(s, "assets/images/nemico1.png", L_NEMICO, A_NEMICO);
  ss_nemico2 = PP.assets.sprite.load_spritesheet(s, "assets/images/nemico2.png", L_NEMICO2, A_NEMICO2);
  img_cuore = PP.assets.image.load(s, "assets/images/cuore.png");
  img_dash = PP.assets.image.load(s, "assets/images/arrow.dash.png");
  img_piattaforma = PP.assets.image.load(s, "assets/images/platform.png");
  img_cielo1 = PP.assets.image.load(s, "assets/images/cielo1.png");
  img_dune2 = PP.assets.image.load(s, "assets/images/dune2.png");
  img_dune1 = PP.assets.image.load(s, "assets/images/dune1.png");
}

function create(s) {
    animazione = "";
    crea_sfondo(s); // per primo, così resta dietro a tutto
    crea_terreno(s, img_sabbia, X_TERRENO, L_TERRENO, ALZATE);
    crea_MC(s);
    crea_nemico1(s);
    crea_nemico2(s);
    crea_piattaforme(s, X_PIATTAFORME, Y_PIATTAFORME);
    crea_camera(s);
    crea_partita(s); // crea già tempo, cuori e hud
    PP.physics.add_overlap_f(s, MC, nemico1, tocca_nemico);
    PP.physics.add_overlap_f(s, MC, nemico2, tocca_nemico);
}

function tocca_nemico(s, a, b) {
  colpito(s);
}


function crea_partita(s) {
  partita_finita = false;
  secondi = 0;
  vite = VITE;
  invulnerabile = false;
  in_schivata = false;
  invulnerabile_schivata = false;
  schivata_pronta = true;
  direzione_schivata = 1;
  cuori = [];
  crea_tempo(s);
  crea_cuori(s);
  crea_icona_dash(s);
  crea_hud(s);
  PP.timers.add_timer(s, 1000, conta_secondo, true);
  PP.timers.add_timer(s, 100, lampeggia, true);
}

function crea_tempo(s) {
  testo_tempo = PP.shapes.text_styled_add(s,
    30, 30, "", 24, FONT, "normal", BIANCO, null, 0, 0);
  testo_tempo.tile_geometry.scroll_factor_x = 0;
  testo_tempo.tile_geometry.scroll_factor_y = 0;
  aggiorna_tempo();
}

function crea_cuori(s) {
  for (let i = 0; i < VITE; i++) {
    let c = PP.assets.image.add(s, img_cuore,
      30 + i * 55, 80, 0, 0);
    c.tile_geometry.scroll_factor_x = 0;
    c.tile_geometry.scroll_factor_y = 0;
    cuori.push(c);
  }
}

function crea_icona_dash(s) {
  icona_dash = PP.assets.image.add(s, img_dash, 30, 135, 0, 0); // sotto i cuori
  icona_dash.tile_geometry.scroll_factor_x = 0;
  icona_dash.tile_geometry.scroll_factor_y = 0;
}

function crea_hud(s) {
  layer_hud = PP.layers.create(s);
  PP.layers.set_z_index(layer_hud, 2);
  PP.layers.add_to_layer(layer_hud, testo_tempo);
  PP.layers.add_to_layer(layer_hud, icona_dash);
  for (let i = 0; i < cuori.length; i++) {
    PP.layers.add_to_layer(layer_hud, cuori[i]);
  }
}

function aggiorna_partita(s) {
if (PP.interactive.kb.is_key_just_down(s, TASTO_PAUSA)) {
    PP.scenes.start_overlay("pausa");
  }
  if (MC.geometry.y - A_MC / 2 > ALTEZZA) { // MC è uscito del tutto dal fondo dello schermo
    termina("GAME OVER");
  }
}

function crea_sfondo(s) { // dal più lontano al più vicino
  cielo1 = crea_layer(s, img_cielo1);
  dune2 = crea_layer(s, img_dune2);
  dune1 = crea_layer(s, img_dune1);
}

function muovi_sfondo(s) { // i layer restano fermi sullo schermo, scorre solo la loro texture (che si ripete)
  let x = PP.camera.get_scroll_x(s);
  cielo1.tile_geometry.x = x * PARALLASSE_CIELO;
  dune2.tile_geometry.x = x * PARALLASSE_DUNE2;
  dune1.tile_geometry.x = x * PARALLASSE_DUNE1;
}

function crea_layer(s, img) {
  let layer = PP.assets.tilesprite.add(s, img,
    0, 0, LARGHEZZA, ALTEZZA, 0, 0);
  layer.tile_geometry.scroll_factor_x = 0;
  layer.tile_geometry.scroll_factor_y = 0;
  return layer;
}

function crea_terreno(s, img, x_terreno, l_terreno,
    alzate) {
  terreni = [];
  for (let i = 0; i < x_terreno.length; i++) {
    let y = Y_TERRENO - alzate[i];
    let t = PP.assets.tilesprite.add(s, img,
      x_terreno[i], y, l_terreno[i], ALTEZZA - y, 0, 0);
    PP.physics.add(s, t, PP.physics.type.STATIC);
    terreni.push(t);
  }
}

function crea_piattaforme(s, x_piattaforme,
    y_piattaforme) {
  piattaforme = [];
  for (let i = 0; i < x_piattaforme.length; i++) {
    let p = PP.assets.image.add(s, img_piattaforma,
      x_piattaforme[i], y_piattaforme[i], 0.5, 0.5);
    PP.physics.add(s, p, PP.physics.type.DYNAMIC);
    PP.physics.set_allow_gravity(p, false);
    PP.physics.set_immovable(p, true);
    PP.physics.add_collider_f(s, MC, p, frena_sabbia);
    piattaforme.push(p);
  }
}

function crea_MC(s) {
  MC = PP.assets.sprite.add(s, ss_MC,
    X_MC, Y_TERRENO - A_MC / 2, 0.5, 0.5);
  PP.physics.add(s, MC, PP.physics.type.DYNAMIC);
  PP.physics.set_collide_world_bounds(MC, true);
  for (let i = 0; i < terreni.length; i++) {
    PP.physics.add_collider_f(s, MC, terreni[i], frena_sabbia);
  }
  PP.physics.set_collision_rectangle(MC, 51, 72, 15, 12);
  PP.assets.sprite.animation_add(MC, "fermo",
    0, 0, 1, 0);
  PP.assets.sprite.animation_add(MC, "corsa",
    1, 12, 20, -1);
  PP.assets.sprite.animation_add(MC, "salto",
    13, 13, 1, 0);
}

function crea_nemico1(s) {
  nemico1 = PP.assets.sprite.add(s, ss_nemico1,
    X_NEMICO1[0], Y_TERRENO - A_NEMICO / 2, 0.5, 0.5);
  PP.physics.add(s, nemico1, PP.physics.type.DYNAMIC);
  PP.physics.set_collision_rectangle(nemico1, 60, 60, 18, 20); // hitbox ridotta, centrata e appoggiata in basso
  for (let i = 0; i < terreni.length; i++) {
    PP.physics.add_collider(s, nemico1, terreni[i]);
  }
  PP.assets.sprite.animation_add(nemico1, "cammina",
    0, 13, 20, -1);
  PP.assets.sprite.animation_play(nemico1, "cammina");
  PP.physics.set_velocity_x(nemico1, VEL_NEMICO); // parte verso destra
}

function muovi_nemico1() { // avanti e indietro attorno a X_NEMICO1[0]
  let x = nemico1.geometry.x;
  if (x >= X_NEMICO1[0] + RAGGIO_NEMICO) {
    PP.physics.set_velocity_x(nemico1, -VEL_NEMICO);
    nemico1.geometry.flip_x = true;
  } else if (x <= X_NEMICO1[0] - RAGGIO_NEMICO) {
    PP.physics.set_velocity_x(nemico1, VEL_NEMICO);
    nemico1.geometry.flip_x = false;
  }
}


function crea_nemico2(s) {
  nemico2 = PP.assets.sprite.add(s, ss_nemico2,
    X_NEMICO2[0], Y_TERRENO - A_NEMICO2 / 2, 0.5, 0.5);
  PP.physics.add(s, nemico2, PP.physics.type.DYNAMIC);
  PP.physics.set_collision_rectangle(nemico2, 60, 70, 18, 26); // hitbox ridotta, centrata e appoggiata in basso
  for (let i = 0; i < terreni.length; i++) {
    PP.physics.add_collider(s, nemico2, terreni[i]);
  }
  PP.assets.sprite.animation_add(nemico2, "cammina",
    0, 13, 20, -1);
  PP.assets.sprite.animation_play(nemico2, "cammina");
  PP.physics.set_velocity_x(nemico2, VEL_NEMICO); // parte verso destra
  programma_salto_nemico2(s);
}

function muovi_nemico2() { // avanti e indietro attorno a X_NEMICO2[0], come nemico1
  let x = nemico2.geometry.x;
  if (x >= X_NEMICO2[0] + RAGGIO_NEMICO) {
    PP.physics.set_velocity_x(nemico2, -VEL_NEMICO);
    nemico2.geometry.flip_x = true;
  } else if (x <= X_NEMICO2[0] - RAGGIO_NEMICO) {
    PP.physics.set_velocity_x(nemico2, VEL_NEMICO);
    nemico2.geometry.flip_x = false;
  }
}

function programma_salto_nemico2(s) { // il prossimo salto arriva dopo un tempo a caso
  let attesa = ATTESA_SALTO_MIN + Math.random() * (ATTESA_SALTO_MAX - ATTESA_SALTO_MIN);
  PP.timers.add_timer(s, attesa, salta_nemico2, false);
}

function salta_nemico2(s) {
  if (PP.physics.is_on_ground(nemico2)) { // salta solo se è a terra
    PP.physics.set_velocity_y(nemico2, -VEL_SALTO_NEMICO2);
  }
  programma_salto_nemico2(s);
}


function crea_camera(s) {
    // il mondo fisico scende sotto lo schermo, così MC può cadere nei buchi
    // il mondo va da -ALTEZZA_EXTRA (sopra lo schermo) fino a ALTEZZA + MARGINE_CADUTA (sotto)
    PP.physics.set_world_bounds(s, 0, -ALTEZZA_EXTRA, L_LIVELLO,
      ALTEZZA_EXTRA + ALTEZZA + MARGINE_CADUTA);
    // la camera può salire fino a -ALTEZZA_EXTRA ma non scende sotto ALTEZZA
    PP.camera.set_bounds(s, 0, -ALTEZZA_EXTRA, L_LIVELLO, ALTEZZA_EXTRA + ALTEZZA);
    PP.camera.start_follow(s, MC, -ANTICIPO_CAMERA, 0); // Fa seguire il viaggiatore tenendolo decentrato di 280px
}

function update(s) { //per ricalcolare la velocità a ogni frame
    schiva(s);
    if (!in_schivata) { // durante lo scatto i tasti di movimento non contano
      cammina(s);
    }
    salta(s);
    cadi_veloce(s);
    anima_MC();
    muovi_nemico1();
    muovi_nemico2();
    muovi_sfondo(s);
    aggiorna_partita(s);
}

function cammina(s) {
  if (PP.interactive.kb.is_key_down(s, TASTO_SX)) {
    PP.physics.set_velocity_x(MC, -VEL_CORSA);
    MC.geometry.flip_x = true;
  } else if (PP.interactive.kb.is_key_down(s, TASTO_DX)) {
    PP.physics.set_velocity_x(MC, VEL_CORSA);
    MC.geometry.flip_x = false;
  } else {
    PP.physics.set_velocity_x(MC, 0);
  }
}

function salta(s) {
  if (PP.interactive.kb.is_key_just_down(s, TASTO_SALTO)
      && PP.physics.is_on_ground(MC)) {
    PP.physics.set_velocity_y(MC, -VEL_SALTO);
  }
}

function cadi_veloce(s) { // in aria, tenendo premuto TASTO_GIU, MC scende subito e più veloce
  if (PP.interactive.kb.is_key_down(s, TASTO_GIU)
      && !PP.physics.is_on_ground(MC)
      && PP.physics.get_velocity_y(MC) < VEL_CADUTA_VELOCE) {
    PP.physics.set_velocity_y(MC, VEL_CADUTA_VELOCE);
  }
}

function schiva(s) {
  if (in_schivata) {
    // la velocità va reimpostata a ogni frame, altrimenti l'attrito della sabbia frena lo scatto
    PP.physics.set_velocity_x(MC, direzione_schivata * VEL_SCHIVATA);
    return;
  }
  if (PP.interactive.kb.is_key_just_down(s, TASTO_SCHIVATA) && schivata_pronta) {
    in_schivata = true;
    invulnerabile_schivata = true;
    schivata_pronta = false;
    icona_dash.visibility.alpha = ALPHA_DASH_SCARICO;
    direzione_schivata = MC.geometry.flip_x ? -1 : 1; // scatta dove guarda MC
    PP.physics.set_allow_gravity(MC, false);          // scatto dritto, anche in aria
    PP.physics.set_velocity_y(MC, 0);
    PP.physics.set_velocity_x(MC, direzione_schivata * VEL_SCHIVATA);
    PP.timers.add_timer(s, DURATA_SCHIVATA, fine_schivata, false);
    PP.timers.add_timer(s, DURATA_INVULNERABILE_SCHIVATA, fine_invulnerabile_schivata, false);
    PP.timers.add_timer(s, RICARICA_SCHIVATA, ricarica_schivata, false);
  }
}

function fine_schivata(s) {
  in_schivata = false;
  PP.physics.set_allow_gravity(MC, true);
  PP.physics.set_velocity_x(MC, 0);
}

function fine_invulnerabile_schivata(s) {
  invulnerabile_schivata = false;
}

function ricarica_schivata(s) {
  schivata_pronta = true;
  icona_dash.visibility.alpha = 1;
}

function frena_sabbia(s, a, b) { //a sta per il viaggiatore, b per il terreno
    PP.physics.set_drag_x(a, ATTRITO_SABBIA);
}

function anima_MC() {
  let nuova = "fermo";
  if (!PP.physics.is_on_ground(MC)) {
    nuova = "salto";
  } else if (PP.physics.get_velocity_x(MC) !== 0) {
    nuova = "corsa";
  }
  if (nuova !== animazione) {
    animazione = nuova;
    PP.assets.sprite.animation_play(MC, animazione);
  }
}

function colpito(s) {
  if (invulnerabile || invulnerabile_schivata) {
    return;
  }
  vite -= 1;
  cuori[vite].visibility.hidden = true;
  invulnerabile = true;
  PP.timers.add_timer(s, DURATA_INVULNERABILE,
    fine_invulnerabile, false);
  if (vite === 0) {
    termina("GAME OVER");
  }
}

function fine_invulnerabile(s) {
  invulnerabile = false;
}

function lampeggia(s) {
  if (invulnerabile_schivata) { // durante la schivata MC resta semitrasparente
    MC.visibility.alpha = 0.5;
  } else if (invulnerabile && MC.visibility.alpha === 1) {
    MC.visibility.alpha = 0.3;
  } else {
    MC.visibility.alpha = 1;
  }
}

function conta_secondo(s) {
  if (partita_finita) {
    return;
  }
  secondi += 1;
  aggiorna_tempo();
  if (secondi === TEMPO_MAX) {
    termina("TEMPO SCADUTO");
  }
}

function aggiorna_tempo() {
  PP.shapes.text_change(testo_tempo,
    "TEMPO " + (TEMPO_MAX - secondi));
}

function termina(messaggio) {
  if (partita_finita) {
    return;
  }
  partita_finita = true;
  PP.game_state.set_variable("messaggio", messaggio);
  PP.scenes.start("fine");
}

function destroy(s) {

}

PP.scenes.add("deserto", preload, create, update, destroy);