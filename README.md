# Leermonsters

Leerspel voor kinderen van groep 3 t/m 8: vang monsters met rekenen, klokkijken, taal en topografie, en verdien speeltijd in de Speelhal. Werkt offline, zonder account; alles blijft op het eigen toestel.

**Open de app:** https://samvijverberg-sudo.github.io/rekenmonsters/

- Gemaakt voor iOS 12 en nieuwer, dus ook voor oude iPads.
- Zet hem op elke iPad op het beginscherm en maak daar de speler aan. De speler kiest zijn groep; onder Voor ouders stel je het niveau per vak bij.
- Vakken: Rekenen (18 levels in 3 werelden), Klokkijken (12 levels in 2 werelden), Taal (12 levels in 2 werelden, van losse woorden tot teksten begrijpen) en Topografie (12 levels in 2 werelden: plattegrond, windrichtingen, provincies, Europa, de wereld). Een nieuw vak is een regel in `VAKKEN` (`voortgang.js`) plus werelden en monsters. Bij 70% meteen goed vang je het monster. Fouten krijgen uitleg en komen vaker terug.
- Elk verslagen monster geeft 1 minuut Speelhal (per kind in te stellen). Het kind kiest zelf een spel; tijd die over is blijft bewaard.
- Iedere speler ontwerpt een eigen monster; bijzondere onderdelen komen vrij door monsters te vangen, kostuums door punten te verdienen.
- Startopdracht (`schatting.js`): bij elk nieuw vak eerst tien vragen die makkelijker of moeilijker worden met elk antwoord. Daarmee kiest het spel de groep en de eerste wereld. Een ouder kan de vragen opnieuw klaarzetten bij Niveau.
- Negen leerspellen (`leerspel.js`) zijn onderdeel van de levels en gebruiken dezelfde opgaven: vliegen, gooien, zoeken, stuiteren, springen of water spuiten naar het goede antwoord. Er is geen los menu voor: de kaart kiest het spel (plaatje van een spelcomputer).
- Schat: het vijfde level van elke wereld mengt alles tot nu toe. Vijf schatten geven 100 punten extra.
- In elk gewoon level komen hoogstens twee opgaven terug die vandaag aan de beurt zijn.
- Elk spel in de Speelhal heeft losse levels met een vast parcours (vaste willekeur per level) en een echt einde: een finish of een doel. Een ronde begint met 3 levens; elke 1000 punten geeft er een bij. Levens op is terug naar level 1. Een ronde (`kid.ronde`) blijft bewaard als de speeltijd op is, het record staat in `kid.top`. De moeilijkheid (`w.n`, 1 tot 10) volgt uit level en groep; groep 3 klimt langzamer.
- Doel (`doelen.js`): een ouder kan iets kiezen om extra te oefenen, zoals de tafel van 12. Dan gaan 3 van de 10 opgaven in de levels van dat vak daarover. Het spel doet een voorstel op basis van wat het minst goed gaat.
- Niveau (`schatting.js`): start is de groep. Na elk antwoord schuift per vak een schatting; na een level stapt het spel zo nodig een groep omhoog of omlaag.
- Toets van school (`toets.js`): kies dag, vak en onderdelen (bij topografie losse plaatsen). Elke dag een klein stukje: fouten eerst, dan nieuwe stof verdeeld over de dagen. Twee dagen ervoor een proeftoets zonder hulp.
- Trappen: elk doel is een trap. Na 8 doelopgaven gaat het bij 7 of meer goed een stap omhoog, bij minder dan 4 een stap terug.
- Dit kan ik al: het kind ziet zelf wat het beheerst, met een tafelkaart. Een level met drie sterren stelt iets nieuws of "extra lastig" voor. Is alles gehaald, dan kun je naar de levels van de volgende groep.
- Spellen gaan open door monsters te vangen: vliegen (1), verstoppertje (2), bowlen (3), duikplank (4), snake (5), achtbaan (6), knikkerbaan (7), springavontuur (8), slangenstrijd (9), piloot (11). Punten geven kostuums. Een ouder kan per speler "Alles open" aanzetten om alles uit te proberen.
- iPad-tijd verdienen kan per kind aan; dan is 15 minuten een bon. Een ouder geeft de tijd via Schermtijd; de app blokkeert zelf niets.
- Voorlezen gebruikt de Nederlandse stem van het toestel. Is die er niet, dan flitst het woord kort in beeld.
- Voor ouders (startscherm, met een code van vier cijfers): per vak wat goed gaat en wat lastig is, vakken en Speelhalspellen aan- en uitzetten, een daggrens voor de Speelhal, een toets klaarzetten, niveau en back-up. Een ouder kiest de code voordat een kind kan spelen. Code vergeten: een nieuwe via de gekoppelde telefoon, of na een dag wachten. De telefoon laat zien wanneer de code veranderd is. De code houdt kinderen buiten; het is geen echte beveiliging.
- Bestanden: `vragen.js` (rekenen en klok), `lezen.js` (taal), `topo.js` (topografie), `kaarten.js` (kaarten, gemaakt van [Natural Earth](https://www.naturalearthdata.com), rechtenvrij), `monsters.js` (tekeningen), `spelletjes.js` en `spellen2.js` (Speelhal), `spel.js` (spel en voortgang).

## Adressen

De app staat op GitHub Pages en op https://leermonsters.nl. Dat tweede adres is een Cloudflare Worker (`server/site.js`, naam `leermonsters-site`) die de bestanden van GitHub Pages doorgeeft; een push naar `main` werkt dus op beide. Voortgang hoort bij het adres. Wie van adres wisselt, begint opnieuw of gebruikt de back-up bij Voor ouders.

### Testversie

`test.leermonsters.nl` toont de branch `test`. Nieuwe dingen gaan eerst daarheen; pas als ze goed bevallen, gaan ze naar `main` en dus naar iedereen. De testversie heeft eigen voortgang en raakt die van de echte app niet. Een push naar `test` is na enkele minuten zichtbaar.

## Meekijken op de telefoon van een ouder

`meekijken/` laat op een andere telefoon zien wat er geoefend is. Het staat uit tot een iPad gekoppeld wordt.

1. Tik op de iPad op **Voor ouders** en maak bij **Meekijken op je telefoon** een QR-code.
2. Scan die met je telefoon en zet de pagina op je beginscherm. Doe dit op elke iPad; alle kinderen komen bij elkaar.

Op de telefoon kun je ook speeltijd erbij geven of eraf halen, en kiezen welk vak extra tijd geeft. De iPad haalt dat elke halve minuut op zolang de app open staat, maar niet midden in een spel.

Na elk level stuurt de iPad voornaam, niveau en resultaten naar een Cloudflare Worker (`server/worker.js`, naam `leermonsters-meekijk`, KV-binding `GEZIN`, rate limits `RL` en `RLNIEUW`). Een iPad kan alleen insturen, niet meelezen. Gegevens verdwijnen met **Alles online wissen**, of vanzelf na 400 dagen zonder gebruik.

## Waarom het zo werkt

Keuzes en waar ze op steunen. Het zijn aanwijzingen uit onderzoek, geen bewijs dat deze app werkt.

- **Zelf ophalen en spreiden.** Opgaven komen na 1, 3, 7, 16 en 35 dagen terug; na een fout de volgende dag. Ze komen terug in gewone levels en in de schatlevels. Oefenen door jezelf te toetsen en gespreid oefenen kregen de hoogste waardering in [Dunlosky e.a. (2013)](https://www.aft.org/ae/fall2013/dunlosky); in groep 4 werkte [tafels ophalen beter dan opzeggen](https://research.ou.nl/en/publications/the-effect-of-retrieval-practice-on-fluently-retrieving-multiplic/) (48 kinderen). De precieze dagen zijn een eigen keuze.
- **Uitleg met een tekening na een fout.** De informatie in feedback doet ertoe: [Wisniewski, Zierer en Hattie (2020)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456). Tekeningen en de getallenlijn staan in de [WWC-praktijkgids rekenen](https://ies.ed.gov/ncee/wwc/PracticeGuide/26).
- **Getallenlijn (Parachute).** Goed schatten op de lijn hangt samen met rekenprestaties: [Schneider e.a. (2018)](https://www.uni-trier.de/fileadmin/fb1/prof/PSY/PAE/Team/Schneider/SchneiderEtAl2018.pdf). Dat is samenhang, geen bewezen oorzaak.
- **Woorden bouwen uit klanken (Woordtrein).** Klanken aan letters koppelen en woorden schrijven en lezen: [WWC-praktijkgids lezen](https://ies.ed.gov/ncee/wwc/PracticeGuide/21).
- **De opgave zit in het spel zelf.** In [Habgood en Ainsworth (2011)](https://nottingham-repository.worktribe.com/output/23577510) leerden kinderen meer van zo'n rekenspel en speelden ze het vrijwillig langer (kleine studies).

## De stem

Voorlezen gaat met vooraf gemaakte geluidsbestanden in `stem/` (computerstem, gemaakt met [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), stem F2). `stemspeler.js` zoekt de hele zin op in `stemlijst.js`; bestaat die niet, dan lijmt hij stukken tekst en getallen aan elkaar. Leeswoorden zonder goed geluid flitsen in beeld. Elk bestand is nagekeken met spraakherkenning.
