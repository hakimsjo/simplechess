# Simplechess

## Spela på webben

**https://hakimsjo.github.io/simplechess/** – offentlig HTTPS-PWA med offlinefunktion efter första inläsningen. Ägaren godkände att repot blev offentligt 2026-12-25; både kod och spel är nu offentliga. Inga betalplaner har ändrats. Före synlighetsändringen granskades alla 38 historiska filobjekt för hemlighetsmönster och filinnehållet för orelaterade privata uppgifter; inget sådant hittades.

Publiceringen använder `gh-pages` från verifierad källcommit **7af873972a2df25b34804fb133f54ccadb931bcd**, med byggcommit **c64ef8070a9d9335619c6266a64867a36f714348**. [source.json](https://hakimsjo.github.io/simplechess/source.json) visar källan. Senare dokumentations-/teständringar ingår inte i det publicerade spelbygget; en merge till `main` ändrar inte den live-sidan.

Pages är inställt på branch `gh-pages`, katalog `/`, med HTTPS. För att uppdatera (ingen automatisk deploy från `main`; Pages är i läget "Deploy from a branch"): välj en ren, granskad källcommit, kör tester samt `PAGES_BUILD=true npm run build`, klona `gh-pages` till en separat temporär katalog, kopiera `dist-pages/` dit, behåll `.nojekyll`, uppdatera `source.json` med exakt käll-SHA, committa och pusha `gh-pages`. Behåll äldre hashade assets för redan öppna flikar. GitHubs Pages-byggjobb publicerar sedan branchen; verifiera HTTPS, online/offline och `source.json` efteråt. Detta påverkar inte `main`.

Efter merge körs endast arbetsflödet `Verify` (test och båda byggen) på `main`; det publicerar inget. Ett tidigare `Deploy Pages`-arbetsflöde togs bort eftersom `actions/deploy-pages` kräver Pages-källan GitHub Actions och skulle ge rött på `main`. Vill ägaren senare byta källa måste ett deploy-arbetsflöde återinföras samtidigt.

Verifiera Pages-bygget separat från lokal root-preview:

```sh
PAGES_BUILD=true npm run build
PAGES_BUILD=true npm run test:e2e
PAGES_BUILD=true npm run preview -- --port 4176
```

Öppna `http://localhost:4176/simplechess/`. Pages-bygget går till `dist-pages`, vanligt bygge till `dist`; pågående root-preview på 4175 påverkas inte. CI verifierar båda. Manifest, ikoner, varumärkeslänk, service-worker-scope och navigation fallback följer samma bas; boten är lokalt bundlad även här. HTTPS på GitHub-adressen möjliggör installation och offline efter första lyckade besöket. Den lokala lagringen delas inte mellan localhost och GitHub-origin, så ett lokalt parti flyttas inte automatiskt dit.

Live-test utan lokal server: `LIVE_URL=https://hakimsjo.github.io/simplechess/ DEPLOYED_SOURCE_SHA=7af873972a2df25b34804fb133f54ccadb931bcd npm run test:e2e`. Lägg vid behov till `CHROME_PATH` enligt instruktionen längre ned. Tolv tester (6 på dator, 6 på mobil) mot den publika sidan på källa 7af8739 passerade på dator och mobil, inklusive HTTPS, service-worker-kontroll, offline-omladdning och botdrag. Skärmbilder: `evidence/live-desktop.png` och `evidence/live-phone.png`.

Ett lugnt, svenskt schackspel för en spelare på mobil och dator. TypeScript, Vite och chess.js; ingen server, inloggning, musik, CDN eller extern font behövs. Alla pjäser och ikoner är lokala SVG/PNG.

## Kör lokalt

Node 22.22 eller senare rekommenderas.

```sh
npm ci
npm run dev
```

Utvecklingsservern använder port **4175**. För riktig PWA och offline:

```sh
npm run build
npm run preview
```

Öppna **http://localhost:4175**. Port 3300 används inte. `preview` lyssnar på nätverket; för den här iMacen är adressen **http://192.168.86.52:4175** (kan ändras). Den adressen fungerar för vanligt spel på samma nätverk, men **HTTP på en LAN-IP är inte en säker PWA-origin**: service worker, installation och offline kräver HTTPS med ett betrott certifikat. `localhost` är undantaget och fungerar på datorn. Mobilens localhost pekar på mobilen själv. Använd en privat HTTPS-origin eller lokalt betrott HTTPS för PWA på telefon.

En lokal förhandsvisning har lämnats igång på denna iMac som en tillfällig launchctl-process, oberoende av agentterminalen. Stoppa den med `launchctl remove se.systembydesign.simplechess-preview` innan du själv startar `npm run preview` på samma port. Den startas inte automatiskt vid nästa inloggning. Loggar: `/tmp/simplechess-preview.log` och `/tmp/simplechess-preview-error.log`.

## Spela

- Tryck/klicka på en egen pjäs och sedan en markerad ruta. Prickar visar drag och ringar slag. Valt fält, senaste draget och schackad kung markeras separat.
- Tab går till brädet; piltangenter flyttar fokus och Enter/mellanslag väljer. Escape avmarkerar. Ingen drag-och-släpp krävs.
- **Nytt parti** väljer vit/svart och botnivå. Ett nytt parti ersätter det gamla först vid **Börja spela**. Vit börjar och brädet vänds för svart.
- **Ångra drag** tar tillbaka ditt senaste drag och botens svar. Under botens tänkande avbryts sökningen och ditt drag återtas. Om du spelar svart och ångrar botens första drag börjar boten igen.
- Vid promotion väljer du dam, torn, löpare eller springare. Rockad, en passant, schack, matt, patt, repetitionsremi, 50-dragsregeln och otillräckligt material hanteras av chess.js.
- Partiet (hela PGN-historiken för korrekt repetition) och inställningar sparas efter varje drag. Felaktiga/inkompatibla sparfiler ersätts säkert med nytt parti. Sparning är lokal för webbläsare och origin; rensad webbplatsdata raderar partiet. Vid blockerad lagring visas varning.

## Bot och arkitektur

`src/engine.ts` innehåller en liten egen schackbot:

| Nivå   | Beteende                                                                  |
| ------ | ------------------------------------------------------------------------- |
| Lugn   | Slumpmässigt lagligt drag, lämpad för nybörjare                           |
| Klurig | Negamax/alpha-beta, material och position, upp till 2 halvdrag och 350 ms |
| Skarp  | Iterativ fördjupning upp till 5 halvdrag, 1 000 ms sökbudget              |

Sökningen körs i en separat Vite-bundlad module worker. Vid avbrott termineras workern och generations-ID gör gamla svar ogiltiga. Sökningen kontrollerar tiden var 32:a nod och behåller senaste färdiga djup; start av worker och långsamma enheter kan ge viss extra tid. UI har dessutom 3,5 sekunders watchdog. Det är en fritidsbot utan Elo-löfte, öppningsbok eller avancerad slutspelsdatabas.

`src/main.ts` äger UI/parti och worker-livscykel, `storage.ts` validerar återställning och `pieces.ts` innehåller originalvektorer. Brädet använder riktiga knappar och separat animerat pjäsöverlägg. Rörelser och slag tonas/animeras; `prefers-reduced-motion` stänger av animationerna. Ingen ramverksruntime behövs.

Lugnare tempo: pjäsrörelser och slag tar **500 ms**. Botens tur är synlig minst **750 ms**, räknat från turens start, så att ditt drag hinner landa före botens rörelse. Redan långsamma sökningar får ingen extra väntan. Med reducerad rörelse stängs både animation och minimipaus av. Ångra/nytt parti avbryter även ett färdigt botsvar som väntar på visning; sökningens watchdog stoppas när svaret är klart.

Ljust/mörkt läge följer systemets `prefers-color-scheme` och byts direkt utan omladdning eller separat inställning. Bräde, dialoger, historik och markeringar har en samordnad mörk färgskala. `color-scheme` styr även inbyggda kontroller; webbläsarens temafärg följer systemet där mediaanpassade `theme-color` stöds. PWA-manifestets startfärg är en gemensam grön reservfärg.

Mörka skärmbilder: `evidence/live-dark-desktop.png` och `evidence/live-dark-phone.png`. Om en tidigare installerad version visas: välj **Uppdatering klar · spara och ladda om** när knappen kommer, eller stäng och öppna appen igen online. Det sparade partiet återställs.

## PWA, installation och uppdateringar

Bygget genererar svenska och engelska manifest och Workbox-service-worker. HTML, CSS, JS, botworker, manifest och alla ikoner förhandslagras; inga nätverksanrop behövs för att spela efter första lyckade onlineinläsningen och slutförd service-worker-installation. Första service-worker-installationen kräver anslutning och säker origin. Sidfoten med offlineindikator har tagits bort; offlinestöd och uppdateringsknappen fungerar som tidigare.

Språk väljs i sidhuvudet: **Svenska / English**. Svenska är standard. Valet sparas separat i `simplechess-language` och ändrar inte det sparade partiet, färgen, svårighetsgraden eller temat. Bytet sker direkt utan omladdning och omfattar spelmeddelanden, dialoger, hjälp, tillgänglighetsetiketter, sidtitel och installationsmanifest. Om lagring blockeras gäller valet för den öppna fliken och en översatt varning visas. Båda språken fungerar offline; draghistoriken använder samma standardiserade schacknotation (SAN) på båda språken. Ett redan installerat appnamn hanteras av operativsystemet och kan kräva ominstallation för att följa manifestets nya språk.

- Chrome/Edge: använd installationsikonen/menyn eller appens installationsknapp när webbläsaren erbjuder den.
- iPhone/iPad: öppna i Safari → Dela → Lägg till på hemskärmen.
- Safari på Mac: Arkiv → Lägg till i Dock när funktionen finns. Firefox: bokmärke; installationsstöd varierar.

En ny version väntar och visas som **Uppdatering klar · spara och ladda om**. Ingen automatisk omladdning mitt i partiet. Knappen sparar innan service workern aktiveras; återställning fortsätter partiet och startar om boten om det är dess tur. Om sparning misslyckas laddas inte sidan om. Kontroll av ny version sker vid laddning och varje timme online. Stängda flikar eller webbläsarens cachehantering kan påverka när en uppdatering upptäcks.

## Verifiering

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

På denna äldre macOS-installation stöder Playwrights senaste nedladdningsbara Chromium inte macOS 13; den installerade Google Chrome användes i stället:

```sh
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' npm run test:e2e
```

CI kör Node 22 på Ubuntu och hämtar Playwright Chromium. Regel-/bottester verifierar rockad inklusive förbjuden rockad genom schack, en passant, fyra promotioner, bundna pjäser, matt/patt/remi, alla botnivåers lagliga drag/tidsgränser, matt i ett och återställning/repetition/korrupt data. Browserproven kör samma produktionsbygge vid **1360×1000** och **390×844**, med legalmarkörer, tangentbord, botdrag på alla nivåer, ångra, återställning, omstart under tänkande, promotionval, slagmarkörer, schackmatt samt **verkligt offline-nätverk + omladdning + botdrag med service-worker-kontroll**. Skärmbilder finns i `evidence/`; CI laddar även upp dem som artefakt.

Se [verifieringsrapporten](evidence/verification.md) för exakta resultat och avgränsningar. Fysisk iPhone/Safari-installation och skärmläsargranskning har inte gjorts. Remi enligt repetition och 50 drag avslutar automatiskt i stället för ett separat anspråksflöde; femfaldig repetition/75 drag ingår därför redan i det tidigare avslutet. Ingen klocka, multiplayer, PGN-import eller molnsynk.
