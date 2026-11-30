const L_LIVELLO = 30720; // il deserto è largo 21 schermi
const ANTICIPO_CAMERA = 280;

// il terreno
//const TERRA = "0xB96E54"; 
//const A_TERRENO = 96;
const Y_TERRENO = 624;

const X_TERRENO = [0, 1150, 1900, 3000, 3700, 4300, 4450,
  4800, 4950, 5100];
const L_TERRENO = [900, 400, 700, 300, 600, 150, 150,
  150, 150, 660];
const ALZATE = [0, 100, 0, 200, 0, 100, 200, 200, 100, 0];

// MC
const X_MC = 200;
const L_MC = 81;
const A_MC = 84;
let ss_MC;

//gli ostacoli da saltare
const ROSSO = "0xE44A4A";
const L_OSTACOLO = 80;
const A_OSTACOLO = 80;
const X_OSTACOLI = [900, 1500, 2200]; // Punti in cui appariranno 

// definire i tasti e le velocità
const VEL_CORSA = 600;
const VEL_SALTO = 900;
const TASTO_SX = PP.key_codes.A;
const TASTO_DX = PP.key_codes.D;
const TASTO_SALTO = PP.key_codes.SPACE; //forse va cambiato con la freccia in alto?

//definire l'attrito
const ATTRITO_SABBIA = 6000;

let MC;
let terreni;
let animazione = "";
let img_sabbia;

function preload(s) {
ss_MC = PP.assets.sprite.load_spritesheet(s, "assets/images/gino_spritesheet.png", L_MC, A_MC);
img_sabbia = PP.assets.image.load(s,"assets/images/sand.png");
}

function create(s) {
    animazione = "";
    crea_terreno(s, img_sabbia, X_TERRENO, L_TERRENO, ALZATE);
    crea_MC(s);
    crea_ostacoli(s)
    crea_camera(s);
}

//function crea_terreno(s) {
//   terreno = PP.shapes.rectangle_add(s, L_LIVELLO / 2, Y_TERRENO + A_TERRENO / 2, L_LIVELLO, A_TERRENO, TERRA, 1);
//    PP.physics.add(s, terreno, PP.physics.type.STATIC);
//}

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


function crea_ostacoli(s) {
    for (let i = 0; i < X_OSTACOLI.length; i++) {
        let ostacolo = PP.shapes.rectangle_add(s, X_OSTACOLI[i], Y_TERRENO - A_OSTACOLO / 2, L_OSTACOLO, A_OSTACOLO, ROSSO, 1);
        PP.physics.add(s, ostacolo, PP.physics.type.STATIC);
        PP.physics.add_collider(s, MC, ostacolo); // Genera la collisione tra il giocatore e questo ostacolo
    }
}

function crea_camera(s) {
    PP.physics.set_world_bounds(s, 0, 0, L_LIVELLO, ALTEZZA);
    PP.camera.set_bounds(s, 0, 0, L_LIVELLO, ALTEZZA); // Espande i confini fisici e visivi al nuovo L_LIVELLO
    PP.camera.start_follow(s, MC, -ANTICIPO_CAMERA, 0); // Fa seguire il viaggiatore tenendolo decentrato di 280px
}

function update(s) { //per ricalcolare la velocità a ogni frame
    cammina(s);
    salta(s);
    anima_MC();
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


function destroy(s) {

}

PP.scenes.add("deserto", preload, create, update, destroy);