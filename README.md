# Leermonsters

Leerspel voor kinderen van groep 3 t/m 8: vang monsters met rekenen, klokkijken en lezen, en verdien speelminuten. Werkt offline, zonder account; alles blijft op het eigen toestel.

**Open de app:** https://samvijverberg-sudo.github.io/rekenmonsters/

- Gemaakt voor iOS 12 en nieuwer, dus ook voor oude iPads.
- Zet hem op elke iPad op het beginscherm en maak daar de speler aan. De speler kiest zijn groep; onder Voortgang stel je het niveau per vak bij.
- Rekenen en klok: 24 levels per niveau in 4 werelden. Lezen: 12 levels in 2 werelden, van losse woorden tot teksten begrijpen. Bij 70% meteen goed vang je het monster. Fouten krijgen uitleg en komen vaker terug.
- Elk nieuw level en elk arenagevecht geeft minuten, tot het dagmaximum. Een level overdoen geeft geen minuten.
- Iedere speler ontwerpt een eigen monster; bijzondere onderdelen komen vrij door monsters te vangen, kostuums door punten te verdienen.
- Goede antwoorden geven punten. In de Speelhal kost een potje 50 punten: vliegen (vanaf 1 monster), bowlen (3) en achtbaan (6).
- 15 minuten = een bon. Een ouder geeft de tijd via Schermtijd; de app blokkeert zelf niets.
- Voorlezen gebruikt de Nederlandse stem van het toestel. Is die er niet, dan flitst het woord kort in beeld.
- Voortgang (startscherm, geen pincode): per vak wat goed gaat en wat lastig is, de laatst gespeelde levels, niveau en back-up.
- Bestanden: `vragen.js` (rekenen en klok), `lezen.js` (lezen), `monsters.js` (tekeningen), `spelletjes.js` (Speelhal), `spel.js` (spel en voortgang).

## Meekijken op de telefoon van een ouder

`meekijken/` laat op een andere telefoon zien wat er geoefend is. Het staat uit tot een iPad gekoppeld wordt.

1. Open `meekijken/` op je telefoon en tik op **Beginnen**. Er ontstaat een geheime link; zet die op je beginscherm.
2. Vul de koppelcode op elke iPad in bij **Voortgang**. De code werkt 24 uur.

Na elk level stuurt de iPad voornaam, niveau en resultaten naar een Cloudflare Worker (`server/worker.js`, naam `leermonsters-meekijk`, KV-binding `GEZIN`, rate limits `RL` en `RLNIEUW`). Een iPad kan alleen insturen, niet meelezen. Gegevens verdwijnen met **Alles online wissen**, of vanzelf na 400 dagen zonder gebruik.
