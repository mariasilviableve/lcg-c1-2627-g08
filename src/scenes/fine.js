// schermata di fine partita: mostra il messaggio e con SPAZIO si ricomincia

function preload(s) {
}

function create(s) {
  let messaggio = PP.game_state.get_variable("messaggio");
  PP.shapes.text_styled_add(s, LARGHEZZA / 2, ALTEZZA / 2 - 200,
    messaggio, 64, "Arial", "bold", "0x5A2A1A", null, 0.5, 0.5);
  PP.shapes.text_styled_add(s, LARGHEZZA / 2, ALTEZZA / 2 - 150,
    "premi SPAZIO per ricominciare", 24, "Arial", "normal", "0x5A2A1A", null, 0.5, 0.5);
}

function update(s) {
  if (PP.interactive.kb.is_key_just_down(s, PP.key_codes.SPACE)) {
    PP.scenes.start("deserto");
  }
}

function destroy(s) {
}

PP.scenes.add("fine", preload, create, update, destroy);
