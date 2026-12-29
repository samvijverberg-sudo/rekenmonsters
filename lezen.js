"use strict";
// Leesopgaven, van losse woorden (groep 3) tot teksten begrijpen (groep 8).
// Extra velden bij een vraag: plaat (plaatje), groot (woord groot in beeld), hoor (wordt voorgelezen), flits (kort in beeld), lees (tekst), beeld (antwoorden zijn plaatjes)
const paren = s => s.trim().split(/\s+/).map(x => x.split("="));
const PLAAT = {
  a: paren("vis=🐟 kip=🐔 kat=🐱 maan=🌙 boom=🌳 boot=⛵ huis=🏠 roos=🌹 bus=🚌 bal=⚽ peer=🍐 kaas=🧀 muis=🐭 zon=☀️ oog=👁️ oor=👂 neus=👃 boek=📖 bed=🛏️ beer=🐻 koe=🐮 aap=🐒 uil=🦉 geit=🐐 bij=🐝 sok=🧦 hoed=🎩 tas=👜 jas=🧥 vuur=🔥 ijs=🍦 deur=🚪"),
  b: paren("klok=⏰ trein=🚂 fiets=🚲 ster=⭐ slang=🐍 brood=🍞 krab=🦀 hert=🦌 paard=🐴 schaap=🐑 spin=🕷️ wolk=☁️ schip=🚢 bloem=🌸 draak=🐉 kroon=👑 brug=🌉 spook=👻 broek=👖 schoen=👟 lamp=💡 bril=👓 taart=🎂 hond=🐶"),
  c: paren("banaan=🍌 olifant=🐘 konijn=🐰 aardbei=🍓 pinguïn=🐧 krokodil=🐊 vlinder=🦋 schildpad=🐢 regenboog=🌈 raket=🚀 vliegtuig=✈️ gitaar=🎸 ananas=🍍 tomaat=🍅 citroen=🍋 dolfijn=🐬 giraf=🦒 eekhoorn=🐿️ paddenstoel=🍄 cadeau=🎁 helikopter=🚁 ambulance=🚑 telefoon=📱 computer=💻 paraplu=☂️ lieveheersbeestje=🐞 kameel=🐪 sneeuwpop=⛄ brandweerauto=🚒 vrachtwagen=🚚 trompet=🎺 viool=🎻 eenhoorn=🦄 inktvis=🐙 zonnebloem=🌻 wortel=🥕 aardappel=🥔 hamburger=🍔 pannenkoeken=🥞 sleutel=🔑")
};
const rijen = s => s.trim().split(/\s*\|\s*/).map(x => x.split(" "));
const LIJKT = {
  a: rijen("man maan naam raam | bot boot boom boon | pen peen been ben | vis vies vos vaas | huis muis buis luis | dak tak zak bak | rok rook kook kok | zon zoon zoen zien | bal dal wal val | beer peer veer meer | haar jaar naar raar | kip kap kop kaap | deur duur door dier | vuur vier voer veer"),
  b: rijen("krans kans dans glans | slak slap stak vlak | brood bord boord broer | stoep stoel stoer snoep | kraan kraag traag graag | schaap schaar schaal schaak | trap stap klap knap | klok blok vlok stok | fluit fruit spruit fuut | storm stom stroom vorm | kerst kers kerk ster | plank blank klank plant | sprong stronk spons slang | groot groet groen grond | worst borst dorst korst | schrift schrik schijf schrijf"),
  c: rijen("lopen loper lappen lopend | bomen bommen bonnen bonen | manen mannen namen ramen | zakken zaken zagen zalen | vallen ballen vellen vullen | regen negen reden zegen | verhaal verhuizen verhaaltje vertaald | vriend vriendin vrienden vriendelijk | gelukkig ongelukkig geluk gelukt | schommel schimmel schotel schommelen | vergeten vergeven vergaten verkeken | straten staten starten straffen | winkel enkel wikkel winkels | beker bekken bakker bakken | koken koeken kokkin kokend | leren leeuwen leven lezen"),
  d: rijen("politie politiek positie polities | conducteur constructeur directeur conducteurs | garage bagage garages gage | experiment expeditie exemplaar expert | interessant internationaal interesse instrument | restaurant restauratie resultaat restant | verantwoordelijk verantwoording onverantwoord antwoorden | chauffeur chagrijnig chef chirurg | temperatuur temperament literatuur tempo | onmiddellijk onmogelijk middelmatig onmisbaar | bibliotheek apotheek discotheek bibliothecaris | machine magazine marine manier | trainer trainen training treinen | station stadion stations ratio")
};
const RIJM = rijen("maan baan kraan haan | sok klok rok blok | beer peer veer meer | huis muis buis kruis | tak dak zak bak | boom droom stroom room | trein klein plein fijn | boek hoek koek doek | kip lip schip knip | hand zand land strand | vuur muur duur stuur | hond mond rond grond | feest beest geest meest | nacht macht zacht lacht");
const GREEP = "kat maan dag klas strand herfst ba-naan ko-nijn vlin-der to-maat vrij-dag zwem-bad boe-ken win-kel ro-bot o-li-fant kro-ko-dil re-gen-boog pa-ra-plu te-le-foon va-kan-tie ver-jaar-dag com-pu-ter boer-de-rij he-li-kop-ter si-naas-ap-pel cho-co-la-de di-no-sau-rus bi-bli-o-theek lie-ve-heers-beest-je".split(" ");
const TEG = {
  a: paren("groot=klein warm=koud dag=nacht oud=jong hoog=laag open=dicht nat=droog vol=leeg snel=langzaam lief=stout blij=verdrietig licht=donker hard=zacht begin=einde vraag=antwoord winter=zomer binnen=buiten kopen=verkopen lachen=huilen winnen=verliezen"),
  b: paren("moedig=laf gierig=gul toename=afname aankomst=vertrek optimistisch=pessimistisch voordeel=nadeel vijand=bondgenoot schaarste=overvloed verleden=toekomst slordig=netjes arrogant=bescheiden tijdelijk=blijvend natuurlijk=kunstmatig toestaan=verbieden maximaal=minimaal actief=passief ontkennen=bekennen")
};
const uitleg = s => s.trim().split("\n").map(x => x.split(": "));
const BET = {
  a: uitleg(`haastig: snel, omdat je weinig tijd hebt
mopperen: klagen omdat je iets niet leuk vindt
fluisteren: heel zacht praten
nieuwsgierig: als je iets heel graag wilt weten
verlegen: als je niet goed durft te praten met anderen
verzamelen: dingen bij elkaar zoeken en bewaren
bibberen: trillen van de kou of van angst
reusachtig: heel erg groot
dapper: als je iets doet dat eng is
smullen: met veel plezier eten
piekeren: steeds nadenken over iets wat je dwarszit
beloven: zeggen dat je iets zeker zult doen
ontdekken: iets vinden wat je nog niet kende
uitgeput: heel erg moe`),
  b: uitleg(`voorkomen: zorgen dat iets niet gebeurt
conclusie: wat je besluit als je alles op een rij zet
oorzaak: waardoor iets gebeurt
gevolg: wat er gebeurt door iets anders
aarzelen: twijfelen voordat je iets doet
bewijs: iets wat laat zien dat het waar is
tevergeefs: zonder dat het iets oplevert
zeldzaam: als iets bijna nergens te vinden is
betrouwbaar: als je op iemand kunt rekenen
overdrijven: iets groter of erger maken dan het is
discussie: een gesprek waarin mensen hun mening geven
kritiek: zeggen wat je er niet goed aan vindt
efficiënt: zonder tijd of moeite te verspillen
onthullen: iets geheims bekendmaken
samenvatting: het belangrijkste kort verteld`),
  c: uitleg(`de kat uit de boom kijken: eerst afwachten wat er gebeurt
met de deur in huis vallen: meteen zeggen waarvoor je komt
een oogje dichtknijpen: iets voor één keer toestaan
op eieren lopen: heel voorzichtig doen
de draad kwijt zijn: niet meer weten waar je was gebleven
de knoop doorhakken: eindelijk een beslissing nemen
het ijs breken: het gesprek makkelijker op gang brengen
water bij de wijn doen: een beetje toegeven
door de mand vallen: betrapt worden
er geen gras over laten groeien: iets snel aanpakken
een koekje van eigen deeg: zelf krijgen wat je een ander aandeed
een blok aan het been: iets waar je steeds last van hebt`)
};
const gaten = s => s.trim().split("\n").map(x => { const [z, o] = x.split(" | "); return [z, ...o.split(", ")]; });
const ZIN = { // eerste antwoord is goed
  a: gaten(`De vis zwemt in het … | water, boek, huis, vuur
Ik slaap in mijn … | bed, pan, sok, boom
De koe eet … | gras, soep, ijs, zand
Ik lees een … | boek, stoel, kip, bal
De zon is heel … | heet, nat, klein, koud
Mama rijdt in de … | auto, kast, beker, vis
De hond zegt … | waf, miauw, boe, tok
Een vogel kan … | vliegen, lezen, fietsen, typen
Ik schop tegen de … | bal, soep, wolk, maan
Met een pen kun je … | schrijven, eten, slapen, vliegen
Ik trek mijn … aan. | jas, bed, raam, brood
Het regent, dus ik word … | nat, rood, droog, oud
Ik heb dorst. Ik wil … | drinken, slapen, lopen, lezen
Papa bakt een … | taart, fiets, muur, wolk`),
  b: gaten(`Omdat het glad was, reed de bus heel … | langzaam, vrolijk, hongerig, vierkant
Lotte zocht overal, maar ze kon haar sleutel niet … | vinden, eten, zingen, horen
De bakker staat vroeg op om … te bakken. | brood, stenen, brieven, banden
Toen de film eng werd, kroop Sem weg onder zijn … | deken, bord, fiets, sok
In de bibliotheek moet je … praten. | zacht, hard, snel, boos
De dokter luisterde naar het … van mijn hart. | kloppen, zwemmen, ruiken, schrijven
Na de wedstrijd kreeg de winnaar een gouden … | medaille, regenbui, banaan, stoep
Als je de plant geen water geeft, gaat hij … | dood, lachen, fietsen, slapen
De trein had … en kwam een half uur later aan. | vertraging, vakantie, honger, zin
De boer brengt de koeien naar de … | wei, zolder, bioscoop, lift
We stoppen het afval in de … | container, koelkast, piano, brievenbus
Voor je oversteekt, kijk je eerst naar links en … | rechts, boven, gisteren, buiten`),
  c: gaten(`We gingen niet zwemmen, … het onweerde. | want, maar, dus, of
Hij was moe, … hij ging vroeg naar bed. | dus, want, hoewel, maar
… het regende, gingen we toch naar het strand. | Hoewel, Omdat, Zodat, Totdat
Ze oefende elke dag, … ze de beste van het team werd. | zodat, hoewel, tenzij, omdat
Je mag naar buiten … je je kamer hebt opgeruimd. | zodra, hoewel, zodat, voordat
We wachten … de bus komt. | totdat, omdat, zodat, hoewel
Ik ga mee, … ik ziek ben. | tenzij, zodat, omdat, dus
… ik wilde slapen, poetste ik mijn tanden. | Voordat, Zodat, Tenzij, Hoewel
De winkel was dicht, … kon ik geen brood kopen. | daardoor, want, hoewel, omdat
Eerst doe je de bloem in de kom, … voeg je de melk toe. | daarna, want, hoewel, tenzij
Hij wilde helpen, … hij wist niet hoe. | maar, dus, want, zodat
Er zijn veel soorten vogels, … de merel en de mus. | zoals, omdat, hoewel, zodat`)
};
const RAAD = [["Ik heb een slurf en grote oren.", "🐘"], ["Ik geef melk en zeg boe.", "🐮"], ["Ik schijn overdag en ben heel heet.", "☀️"], ["Ik rijd over rails.", "🚂"], ["Ik leef in de zee en heb acht armen.", "🐙"], ["Met mij maak je een slot open.", "🔑"], ["Ik ben geel en krom. Je kunt mij pellen.", "🍌"], ["Ik draag mijn huis op mijn rug.", "🐢"], ["Ik ben een vogel op het ijs. Ik kan niet vliegen.", "🐧"], ["Ik vlieg naar de ruimte.", "🚀"], ["Ik zoem en maak honing.", "🐝"], ["Ik heb veel kleuren. Je ziet mij als het regent en de zon schijnt.", "🌈"], ["Ik heb een heel lange nek.", "🦒"], ["Kinderen maken mij van sneeuw.", "⛄"], ["Ik ben 's nachts wakker en roep oehoe.", "🦉"], ["Ik heb twee wielen en een bel.", "🚲"]];
// teksten: [tekst, [vraag, goed, fout, fout, fout, zin waarin het staat], ...]
const TEKST = {
  4: [
    ["Pim heeft een hond. De hond heet Bas. Bas is bruin met een witte staart. Elke dag gaan ze naar het park. Daar gooit Pim een stok. Bas rent hard, maar hij brengt de stok nooit terug!", ["Welke kleur heeft de staart van Bas?", "wit", "bruin", "zwart", "grijs", "Bas is bruin met een witte staart."], ["Waar gaan Pim en Bas heen?", "naar het park", "naar school", "naar het strand", "naar de winkel", "Elke dag gaan ze naar het park."], ["Wat doet Bas niet?", "de stok terugbrengen", "hard rennen", "mee naar het park gaan", "achter de stok aan gaan", "hij brengt de stok nooit terug!"]],
    ["Het is zaterdag. Noor bakt koekjes met oma. Eerst doen ze boter en suiker in een kom. Dan komt er meel bij. De koekjes gaan in de oven. Na tien minuten ruikt het heerlijk. Noor eet er drie. Oma lacht.", ["Met wie bakt Noor?", "met oma", "met mama", "met opa", "met haar broer", "Noor bakt koekjes met oma."], ["Wat gaat het eerst in de kom?", "boter en suiker", "meel", "melk", "eieren", "Eerst doen ze boter en suiker in een kom."], ["Hoeveel koekjes eet Noor?", "drie", "twee", "tien", "één", "Noor eet er drie."]],
    ["In de tuin woont een egel. Overdag slaapt hij onder de bladeren. Als het donker is, zoekt hij eten. Hij houdt van slakken en wormen. Als hij schrikt, rolt hij zich op tot een bal met stekels.", ["Wanneer zoekt de egel eten?", "als het donker is", "in de ochtend", "in de middag", "als het regent", "Als het donker is, zoekt hij eten."], ["Waar slaapt de egel?", "onder de bladeren", "in een boom", "in de schuur", "in het water", "Overdag slaapt hij onder de bladeren."], ["Waarom rolt hij zich op?", "omdat hij schrikt", "omdat hij slaap heeft", "omdat hij speelt", "omdat hij honger heeft", "Als hij schrikt, rolt hij zich op tot een bal met stekels."]],
    ["Finn is jarig. Hij wordt acht jaar. In de klas deelt hij appels uit. Thuis staat een groot pak. Er zit een rode fiets in! Finn wil meteen fietsen, maar het regent. Hij doet zijn regenjas aan en gaat toch.", ["Hoe oud wordt Finn?", "acht jaar", "zeven jaar", "negen jaar", "tien jaar", "Hij wordt acht jaar."], ["Wat zit er in het pak?", "een fiets", "een regenjas", "appels", "een bal", "Er zit een rode fiets in!"], ["Wat doet Finn als het regent?", "Hij gaat toch fietsen.", "Hij blijft binnen.", "Hij gaat slapen.", "Hij wordt boos.", "Hij doet zijn regenjas aan en gaat toch."]]
  ],
  5: [
    ["Mila vond in het bos een klein vogeltje. Het lag onder een boom en kon nog niet vliegen. Ze wilde het meenemen, maar haar vader hield haar tegen. \"De moeder is vast in de buurt,\" zei hij. Ze gingen achter een struik zitten en wachtten. Na een kwartier kwam er een merel met een worm. Mila hield haar adem in van blijdschap.", ["Waarom nam Mila het vogeltje niet mee?", "Haar vader dacht dat de moeder dichtbij was.", "Het vogeltje vloog weg.", "Ze vond het vogeltje eng.", "Het was te zwaar.", "\"De moeder is vast in de buurt,\" zei hij."], ["Hoe lang wachtten ze?", "een kwartier", "een half uur", "een uur", "vijf minuten", "Na een kwartier kwam er een merel met een worm."], ["Hoe voelde Mila zich aan het eind?", "blij", "boos", "verdrietig", "bang", "Mila hield haar adem in van blijdschap."]],
    ["Een kameel kan lang zonder water. Veel mensen denken dat er water in zijn bult zit. Dat klopt niet: in de bult zit vet. Dat vet gebruikt hij als er weinig te eten is. Vindt een kameel water, dan kan hij in een kwartier wel honderd liter drinken. Zijn lange wimpers beschermen zijn ogen tegen het zand.", ["Wat zit er in de bult van een kameel?", "vet", "water", "zand", "melk", "in de bult zit vet."], ["Waarvoor dienen de lange wimpers?", "tegen het zand", "tegen de regen", "om mooi te zijn", "om beter te horen", "Zijn lange wimpers beschermen zijn ogen tegen het zand."], ["Wanneer gebruikt de kameel het vet?", "als er weinig eten is", "als hij slaapt", "als hij veel gedronken heeft", "als het koud is", "Dat vet gebruikt hij als er weinig te eten is."]],
    ["Op school is een sportdag. Yara doet mee met hardlopen. Vlak voor de finish ligt ze eerste. Dan ziet ze dat haar vriend Daan is gevallen. Ze stopt, draait om en helpt hem overeind. Samen lopen ze over de streep. Ze worden laatste, maar iedereen klapt het hardst voor hen.", ["Waarom stopt Yara?", "Daan is gevallen.", "Ze is moe.", "Ze is er al.", "Haar veter zit los.", "Dan ziet ze dat haar vriend Daan is gevallen."], ["Op welke plaats eindigen ze?", "als laatste", "als eerste", "als tweede", "als derde", "Ze worden laatste, maar iedereen klapt het hardst voor hen."], ["Waarom klapt iedereen zo hard?", "Omdat Yara haar vriend hielp.", "Omdat Yara won.", "Omdat de sportdag klaar is.", "Omdat Daan snel was.", "Ze stopt, draait om en helpt hem overeind."]],
    ["Jesse kan zijn schoenen niet vinden. Hij kijkt onder zijn bed en in de kast. Niets. In de gang ziet hij natte pootafdrukken. Hij volgt ze naar de tuin. Daar ligt puppy Saar, met een schoen tussen haar tanden. De andere schoen steekt half uit de grond. \"Saar!\" roept Jesse, maar hij moet ook lachen.", ["Wie heeft de schoenen gepakt?", "de puppy", "Jesse zelf", "zijn moeder", "de buurman", "Daar ligt puppy Saar, met een schoen tussen haar tanden."], ["Hoe weet Jesse waar hij moet zoeken?", "Hij volgt de pootafdrukken.", "Hij hoort geblaf.", "Zijn zus vertelt het.", "Hij raadt het.", "In de gang ziet hij natte pootafdrukken."], ["Waar is de andere schoen?", "half in de grond", "onder het bed", "in de kast", "in de gang", "De andere schoen steekt half uit de grond."]]
  ],
  6: [
    ["Bijen zijn klein, maar heel belangrijk. Als een bij nectar uit een bloem haalt, blijft er stuifmeel aan haar pootjes plakken. Dat neemt ze mee naar de volgende bloem. Zo kunnen planten vruchten maken, zoals appels en aardbeien. De laatste jaren gaat het slecht met de bijen. Er zijn minder bloemen en sommige boeren gebruiken gif. Je kunt helpen door bloemen te zaaien.", ["Wat gebeurt er dankzij de bijen?", "Planten kunnen vruchten maken.", "Bloemen krijgen water.", "Gif verdwijnt uit de grond.", "Boeren krijgen meer land.", "Zo kunnen planten vruchten maken, zoals appels en aardbeien."], ["Waardoor gaat het slecht met de bijen?", "minder bloemen en gif", "te veel regen", "te veel appels", "te veel andere bijen", "Er zijn minder bloemen en sommige boeren gebruiken gif."], ["Wat kun je zelf doen?", "bloemen zaaien", "bijen vangen", "gif spuiten", "appels eten", "Je kunt helpen door bloemen te zaaien."]],
    ["Amir was nieuw in de klas. In de pauze stond hij alleen bij het hek en deed alsof hij zijn veters strikte. Dat deed hij nu al voor de vierde keer. Tess had het gezien. Ze pakte een krijtje en tekende een groot hinkelveld, precies tot aan zijn voeten. \"Jij bent,\" zei ze. Amir keek op en grijnsde.", ["Waarom strikte Amir steeds zijn veters?", "Hij wilde niet laten merken dat hij alleen was.", "Zijn veters waren kapot.", "Hij ging hardlopen.", "Hij had nieuwe schoenen.", "In de pauze stond hij alleen bij het hek en deed alsof hij zijn veters strikte."], ["Waarom tekende Tess tot aan zijn voeten?", "Zo hoorde hij er vanzelf bij.", "Er was geen plek meer.", "Ze zag hem niet staan.", "Ze wilde hem plagen.", "\"Jij bent,\" zei ze."], ["Hoe voelde Amir zich aan het eind?", "opgelucht en blij", "boos", "verveeld", "bang", "Amir keek op en grijnsde."]],
    ["Vroeger was er geen koelkast. Mensen moesten hun eten op een andere manier bewaren. Vlees en vis legden ze in zout of hingen ze in de rook. Groente ging in potten met azijn. Rijke mensen hadden soms een ijskelder. In de winter hakten knechten ijs uit de sloot en brachten het daarheen. Onder de grond bleef het maandenlang koud.", ["Hoe bewaarden mensen groente?", "in azijn", "in de rook", "in zout", "in de zon", "Groente ging in potten met azijn."], ["Waar kwam het ijs vandaan?", "uit de sloot", "uit de fabriek", "uit de zee", "uit de bergen", "In de winter hakten knechten ijs uit de sloot en brachten het daarheen."], ["Waarom was de ijskelder onder de grond?", "Daar bleef het lang koud.", "Daar was meer licht.", "Zo kon niemand hem zien.", "Daar was het droog.", "Onder de grond bleef het maandenlang koud."]],
    ["\"Vandaag vinden we de schat,\" zei Lars. Hij hield de oude kaart omhoog. Volgens de kaart moesten ze bij de grote eik twintig stappen naar het noorden lopen. Isa pakte haar kompas. Precies op de plek stond nu een bushokje. Ze keken elkaar aan. \"Die kaart is wel érg oud,\" zuchtte Isa.", ["Waar begint de route op de kaart?", "bij de grote eik", "bij het bushokje", "bij het huis van Lars", "bij de rivier", "Volgens de kaart moesten ze bij de grote eik twintig stappen naar het noorden lopen."], ["Waarvoor gebruikt Isa het kompas?", "om het noorden te vinden", "om te graven", "om te zien hoe laat het is", "om de bus te vinden", "Isa pakte haar kompas."], ["Wat is het probleem?", "De plek is nu bebouwd.", "De kaart is gescheurd.", "Het kompas is stuk.", "Ze zijn de weg kwijt.", "Precies op de plek stond nu een bushokje."]]
  ],
  7: [
    ["Elk jaar belandt er veel plastic in zee. Een deel ervan valt uiteen in piepkleine stukjes: microplastics. Vissen zien die aan voor voedsel. Via de vis kan het plastic ook op ons bord terechtkomen. Opruimen helpt, maar volgens onderzoekers is dat niet genoeg. Het is beter om te voorkomen dat plastic in het water komt, bijvoorbeeld door minder wegwerpspullen te gebruiken.", ["Wat zijn microplastics?", "piepkleine stukjes plastic", "vissen die plastic eten", "plastic flessen", "machines die opruimen", "Een deel ervan valt uiteen in piepkleine stukjes: microplastics."], ["Wat vinden onderzoekers de beste aanpak?", "voorkomen dat plastic in zee komt", "alleen opruimen", "geen vis meer vangen", "plastic verbranden", "Het is beter om te voorkomen dat plastic in het water komt"], ["Hoe kan plastic op ons bord komen?", "doordat we vis eten", "doordat borden van plastic zijn", "door de regen", "doordat we water koken", "Via de vis kan het plastic ook op ons bord terechtkomen."]],
    ["Roos had haar spreekbeurt tien keer geoefend. Toch voelden haar benen als pudding toen ze voor de klas stond. Ze begon te snel en haar papiertjes vielen op de grond. Er werd gegiecheld. Roos haalde diep adem, liet de papiertjes liggen en vertelde gewoon wat ze over wolven wist. Toen de bel ging, wilde niemand opstaan.", ["Wat betekent 'haar benen voelden als pudding'?", "Ze was zenuwachtig.", "Ze had pudding gegeten.", "Ze was gevallen.", "Ze was moe van het rennen.", "Toch voelden haar benen als pudding toen ze voor de klas stond."], ["Wat bracht de omslag?", "Ze vertelde zonder papiertjes.", "De bel ging.", "De meester hielp haar.", "Ze begon opnieuw te lezen.", "Roos haalde diep adem, liet de papiertjes liggen en vertelde gewoon wat ze over wolven wist."], ["Waaruit blijkt dat het goed ging?", "Niemand wilde opstaan.", "Er werd gegiecheld.", "Ze kreeg een tien.", "Ze was snel klaar.", "Toen de bel ging, wilde niemand opstaan."]],
    ["De wolf is terug in Nederland. Sommige mensen zijn daar blij mee, want wolven horen bij de natuur en houden het aantal herten in evenwicht. Schapenboeren maken zich juist zorgen. Een wolf kan in één nacht meerdere schapen doden. Een hoog hek met stroom helpt, maar dat kost geld en tijd. Daarom krijgen boeren in veel gebieden subsidie voor zo'n hek.", ["Waarom maken boeren zich zorgen?", "Wolven kunnen schapen doden.", "Er zijn te veel herten.", "Hekken zijn lelijk.", "Wolven maken lawaai.", "Een wolf kan in één nacht meerdere schapen doden."], ["Wat is een nadeel van het hek?", "Het kost geld en tijd.", "Het werkt niet.", "Schapen springen eroverheen.", "Het is verboden.", "Een hoog hek met stroom helpt, maar dat kost geld en tijd."], ["Wat is het doel van deze tekst?", "informeren over voor- en nadelen", "je bang maken", "een hek verkopen", "een spannend verhaal vertellen", "Sommige mensen zijn daar blij mee"]],
    ["Opa's werkplaats was al jaren op slot. Toen Bram de sleutel vond, rook hij het meteen: hout, lijm en een beetje tabak. Op de werkbank lag een half bootje. Ernaast lag een briefje: 'Voor Bram, als hij groot genoeg is.' Bram slikte. Hij pakte het schuurpapier en ging zitten op de kruk die nu precies de goede hoogte had.", ["Voor wie was het bootje bedoeld?", "voor Bram", "voor opa", "voor de buurman", "voor een winkel", "Ernaast lag een briefje: 'Voor Bram, als hij groot genoeg is.'"], ["Wat laat de laatste zin zien?", "Bram is nu groot genoeg.", "De kruk is kapot.", "Bram is moe.", "Opa komt zo terug.", "ging zitten op de kruk die nu precies de goede hoogte had."], ["Wat gaat Bram doen?", "het bootje afmaken", "de werkplaats verkopen", "het briefje weggooien", "een nieuwe kruk maken", "Hij pakte het schuurpapier"]]
  ],
  8: [
    ["Slaap lijkt tijdverspilling, maar je hersenen werken 's nachts hard door. Ze ordenen wat je overdag hebt geleerd en ruimen afvalstoffen op. Kinderen van jouw leeftijd hebben ongeveer tien uur slaap nodig. Het blauwe licht van schermen remt de aanmaak van melatonine, het stofje dat je slaperig maakt. Wie vlak voor het slapengaan nog op een scherm kijkt, valt daardoor vaak later in slaap.", ["Wat doet melatonine?", "Het maakt je slaperig.", "Het houdt je wakker.", "Het ruimt afvalstoffen op.", "Het geeft blauw licht.", "het stofje dat je slaperig maakt."], ["Waarom val je na schermgebruik later in slaap?", "Je maakt minder melatonine aan.", "Je ogen doen pijn.", "Je hersenen stoppen met werken.", "Je hebt minder geleerd.", "Het blauwe licht van schermen remt de aanmaak van melatonine"], ["Wat is de hoofdgedachte?", "Slaap is nuttig en belangrijk.", "Schermen zijn altijd slecht.", "Leren doe je alleen 's nachts.", "Slaap is tijdverspilling.", "Slaap lijkt tijdverspilling, maar je hersenen werken 's nachts hard door."]],
    ["\"Natuurlijk vind ik het prima,\" zei Eva, en ze zette de borden iets te hard in de kast. Haar broer had haar plek in de auto gekregen, haar kamer voor het logeerpartijtje en nu ook nog het laatste stuk taart. Haar moeder legde de theedoek neer. \"Kom eens zitten,\" zei ze. \"Vertel me nu eens wat je echt vindt.\"", ["Hoe voelt Eva zich echt?", "boos en achtergesteld", "tevreden", "slaperig", "trots", "ze zette de borden iets te hard in de kast."], ["Waaraan merk je dat Eva niet meent wat ze zegt?", "aan hoe ze de borden neerzet", "aan haar kleren", "aan haar broer", "aan de taart", "ze zette de borden iets te hard in de kast."], ["Wat heeft haar moeder door?", "dat Eva haar gevoel verbergt", "dat er borden stuk zijn", "dat de taart op is", "dat haar broer jarig is", "\"Vertel me nu eens wat je echt vindt.\""]],
    ["Veel mensen denken dat reclame op hen geen invloed heeft. Onderzoek laat iets anders zien. Hoe vaker we een merk zien, hoe betrouwbaarder we het vinden, ook als we de reclame al lang vergeten zijn. Fabrikanten betalen daarom graag voor een plek in films of filmpjes van bekende vloggers. Zulke filmpjes moeten vermelden dat er betaald is, maar die melding staat er vaak heel klein bij.", ["Wat blijkt uit het onderzoek?", "Een merk vaak zien wekt vertrouwen.", "Reclame werkt niet.", "Mensen onthouden elke reclame.", "Vloggers zijn altijd eerlijk.", "Hoe vaker we een merk zien, hoe betrouwbaarder we het vinden"], ["Wat moeten betaalde filmpjes vermelden?", "dat er betaald is", "hoe duur het product is", "wie er kijkt", "waar de film is gemaakt", "Zulke filmpjes moeten vermelden dat er betaald is"], ["Welke kritiek geeft de schrijver?", "De melding valt vaak nauwelijks op.", "Er zijn te weinig vloggers.", "Films duren te lang.", "Reclame is te duur.", "die melding staat er vaak heel klein bij."]],
    ["In 1953 brak in de nacht van 31 januari op 1 februari een zware storm los. Samen met springtij zorgde die ervoor dat de dijken in Zeeland het begaven. Ruim 1800 mensen kwamen om. Na de ramp besloot de regering dat dit nooit meer mocht gebeuren. Er kwam een groot plan met dammen en sluizen: de Deltawerken. De bouw duurde tientallen jaren.", ["Waardoor braken de dijken?", "door storm samen met springtij", "door een aardbeving", "doordat ze te nieuw waren", "door de Deltawerken", "Samen met springtij zorgde die ervoor dat de dijken in Zeeland het begaven."], ["Waarom kwamen de Deltawerken er?", "om een nieuwe ramp te voorkomen", "om meer schepen te laten varen", "om stroom op te wekken", "om land te verkopen", "Na de ramp besloot de regering dat dit nooit meer mocht gebeuren."], ["Wat betekent 'het begaven' in deze tekst?", "kapotgingen", "hoger werden", "open mochten", "verhuisden", "zorgde die ervoor dat de dijken in Zeeland het begaven."]]
  ]
};

const drie = (lijst, niet) => shuffle([...new Set(lijst)].filter(x => x !== niet)).slice(0, 3);
const kiesv = (key, cat, ans, fout, why, more) => ({ key, cat, type: "pick", ans, opts: shuffle([ans, ...fout]), why, ...more });
const woordje = (l, s) => ({ l, g() { const [w, p] = pick(PLAAT[s]); return kiesv("wp" + w, "Lezen: woorden", p, drie(PLAAT[s].map(x => x[1]), p), `Er staat: ${w}. Dat is ${p}.`, { text: "Welk plaatje hoort bij dit woord?", groot: w, beeld: 1 }); } });
const plaatje = (l, s) => ({ l, g() { const [w, p] = pick(PLAAT[s]), z = shuffle(PLAAT[s].map(x => x[0]).filter(x => x !== w)).sort((a, b) => (b[0] === w[0]) - (a[0] === w[0])).slice(0, 3); return kiesv("pw" + w, "Lezen: woorden", w, z, `Dit is: ${w}. Kijk goed naar elke letter, van voor naar achter.`, { text: "Welk woord hoort bij het plaatje?", plaat: p }); } });
const hoor = (l, s) => ({ l, g() { const r = pick(LIJKT[s]), w = pick(r); return kiesv("ho" + w, "Lezen: woorden die op elkaar lijken", w, r.filter(x => x !== w), `Het woord was: ${w}. De andere woorden lijken erop, maar er is een letter anders.`, { text: "Welk woord hoor je?", hoor: w }); } });
const flits = (l, s) => ({ l, g() { const r = pick(LIJKT[s]), w = pick(r); return kiesv("fl" + w, "Lezen: woorden die op elkaar lijken", w, r.filter(x => x !== w), `Het woord was: ${w}. Tik gerust nog een keer op kijken als het te snel gaat.`, { text: "Kijk goed! Welk woord zag je?", flits: w }); } });
const KLINK = ["aa", "ee", "oo", "uu", "ie", "oe", "eu", "ui", "ou", "ij", "ei", "a", "e", "i", "o", "u"];
const gat = (l, s) => ({ l, g() { const [w, p] = pick(PLAAT[s]), k = KLINK.map(x => [w.indexOf(x), x]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0] || b[1].length - a[1].length)[0][1], tw = { ij: "ei", ei: "ij" }[k]; return kiesv("ga" + w, "Lezen: klanken", k, drie(KLINK.filter(x => x !== tw), k), `Je schrijft ${w} met ${k}.`, { text: "Welke letters horen op de stip?", plaat: p, groot: w.replace(k, "•") }); } });
const rijm = l => ({ l, g() { const r = pick(RIJM), [a, b] = shuffle(r); return kiesv("rij" + a, "Lezen: rijmen", b, shuffle(RIJM.filter(x => x !== r)).slice(0, 3).map(pick), `${a} en ${b} klinken aan het eind hetzelfde.`, { text: "Welk woord rijmt hierop?", groot: a }); } });
const greep = l => ({ l, g() { const w = pick(GREEP), n = w.split("-").length; return { key: "gr" + w, cat: "Lezen: lettergrepen", type: "pick", ans: String(n), opts: (n > 4 ? [2, 3, 4, 5] : [1, 2, 3, 4]).map(String), text: "Hoeveel lettergrepen heeft dit woord? Klap maar mee.", groot: w.replace(/-/g, ""), why: `${w.replace(/-/g, " - ")}: dat zijn er ${n}.` }; } });
const tegen = (l, s) => ({ l, g() { const [a, b] = shuffle(pick(TEG[s])), p = TEG[s].filter(x => !x.includes(a)); return kiesv("te" + a, "Lezen: tegenstellingen", b, shuffle(p).slice(0, 3).map(pick), `Het tegenovergestelde van ${a} is ${b}.`, { text: "Wat is het tegenovergestelde van:", groot: a }); } });
const betekent = (l, s) => ({ l, g() { const [w, b] = pick(BET[s]); return kiesv("be" + w, s === "c" ? "Lezen: uitdrukkingen" : "Lezen: betekenis", b, drie(BET[s].map(x => x[1]), b), `${w[0].toUpperCase() + w.slice(1)} betekent: ${b}.`, { text: `Wat betekent <em>${w}</em>?` }); } });
const zin = (l, s) => ({ l, g() { const [z, a, ...f] = pick(ZIN[s]); return kiesv("zi" + z.replace(/[^a-z]/gi, "").slice(0, 24), s === "c" ? "Lezen: verbindingswoorden" : "Lezen: zinnen", a, f, `${z.replace("…", a)}`, { text: "Welk woord past op de stippen?", zin: z }); } });
const raad = l => ({ l, g() { const [t, p] = pick(RAAD); return kiesv("ra" + p, "Lezen: zinnen", p, drie(RAAD.map(x => x[1]), p), `Lees nog eens: ${t} Dat is ${p}.`, { text: "Wie of wat ben ik?", zin: t, beeld: 1 }); } });
const tekst = (l, g0, ...nrs) => ({ l, tekst: 1, g() { const n = pick(nrs), [t, ...v] = TEKST[g0][n], i = ri(0, v.length - 1), [q, a, f1, f2, f3, b] = v[i]; return kiesv(`tx${g0}${n}${i}`, "Lezen: teksten begrijpen", a, [f1, f2, f3], `Lees nog eens: <em>${b}</em>`, { text: q, lees: t }); } });

const L = {
  3: [woordje("Lees het woord", "a"), hoor("Welk woord hoor je?", "a"), gat("Welke klank mist er?", "a"), rijm("Rijmwoorden"), plaatje("Kies het woord", "a"), woordje("Lastige woorden", "b"), hoor("Luister goed", "b"), zin("Maak de zin af", "a"), raad("Raadsels"), mix("Alles door elkaar", woordje("", "b"), gat("", "a"), zin("", "a"), plaatje("", "b"))],
  4: [plaatje("Kies het woord", "b"), hoor("Welk woord hoor je?", "b"), gat("Welke klank mist er?", "b"), mix("Zinnen en raadsels", zin("", "a"), raad("")), tekst("Pim en Noor", 4, 0, 1), plaatje("Lange woorden", "c"), flits("Flitswoorden", "b"), tegen("Tegenstellingen", "a"), greep("Lettergrepen"), tekst("De egel en Finn", 4, 2, 3)],
  5: [flits("Flitswoorden", "c"), plaatje("Lange woorden", "c"), zin("Maak de zin af", "b"), tegen("Tegenstellingen", "a"), tekst("Het vogeltje", 5, 0, 1), greep("Lettergrepen"), betekent("Wat betekent het?", "a"), hoor("Luister goed", "c"), mix("Woorden en zinnen", betekent("", "a"), zin("", "b")), tekst("Sportdag en Saar", 5, 2, 3)],
  6: [flits("Moeilijke flitswoorden", "d"), betekent("Wat betekent het?", "a"), zin("Maak de zin af", "b"), tegen("Tegenstellingen", "b"), tekst("Bijen en Amir", 6, 0, 1), zin("Want, maar of dus?", "c"), betekent("Moeilijke woorden", "b"), greep("Lettergrepen"), mix("Alles door elkaar", betekent("", "b"), tegen("", "b"), zin("", "c")), tekst("De oude kaart", 6, 2, 3)],
  7: [flits("Moeilijke flitswoorden", "d"), betekent("Wat betekent het?", "b"), zin("Verbindingswoorden", "c"), tegen("Tegenstellingen", "b"), tekst("Plastic en Roos", 7, 0, 1), betekent("Uitdrukkingen", "c"), mix("Woordkennis", betekent("", "b"), tegen("", "b")), hoor("Luister goed", "d"), mix("Alles door elkaar", betekent("", "c"), zin("", "c"), betekent("", "b")), tekst("De wolf en Bram", 7, 2, 3)],
  8: [betekent("Wat betekent het?", "b"), flits("Moeilijke flitswoorden", "d"), betekent("Uitdrukkingen", "c"), zin("Verbindingswoorden", "c"), tekst("Slaap en Eva", 8, 0, 1), tegen("Tegenstellingen", "b"), mix("Woordkennis", betekent("", "b"), betekent("", "c")), hoor("Luister goed", "d"), mix("Alles door elkaar", betekent("", "c"), zin("", "c"), tegen("", "b")), tekst("Reclame en storm", 8, 2, 3)]
};
function leesLevels(g) {
  const uit = [];
  for (let w = 0; w < 2; w++) { const vijf = L[g].slice(w * 5, w * 5 + 5); uit.push(...vijf.map(s => ({ l: s.l, src: [s], n: s.tekst ? 6 : 10 })), { l: "Baas", boss: 1, src: vijf, n: 12 }); }
  return uit;
}
