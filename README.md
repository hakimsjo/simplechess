# Simplechess

## GitHub Pages (förberett, inte publicerat)

Avsedd adress är `https://hakimsjo.github.io/simplechess/`. Källkodsrepot förblir privat, men ett Pages-spel från ett privat personligt repo blir **offentligt tillgängligt**, inklusive nedladdningsbara JavaScript-filer och bilder. Det är ingen åtkomstskyddad spelsida. [GitHubs dokumentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) beskriver detta och planvillkoren.

Aktuellt hinder, verifierat med autentiserad GitHub API 2026-12-25: `POST /repos/hakimsjo/simplechess/pages` med `build_type=workflow` ger **HTTP 422** och `Your current plan does not support GitHub Pages for this repository.` Ingen sida skapades, ingen plan/betalning ändrades och repot är fortfarande privat. `GET` gav dessförinnan 404 eftersom Pages inte är aktiverat.

PR 1 ska förbli öppen tills ägaren beslutat om offentlig spelåtkomst och sammanslagning. Pages kräver att ägaren redan har en berättigad plan för privata repos; ingen planändring görs av projektet. Om det hindret senare löses: välj Settings → Pages → GitHub Actions, godkänn offentlig spelåtkomst, granska/merga PR 1, och låt `Deploy Pages` köra på `main` (eller starta manuellt från `main`). Workflow publicerar aldrig från PR eller annan branch, ger endast deploy-jobbet `pages: write`/`id-token: write` och kör bygget samt webbläsartester före uppladdning. Inget har mergats eller publicerats.

Verifiera Pages-bygget separat från lokal root-preview:

```sh
PAGES_BUILD=true npm run build
PAGES_BUILD=true npm run test:e2e
PAGES_BUILD=true npm run preview -- --port 4176
```

Öppna `http://localhost:4176/simplechess/`. Pages-bygget går till `dist-pages`, vanligt bygge till `dist`; pågående root-preview på 4175 påverkas inte. CI verifierar båda. Manifest, ikoner, varumärkeslänk, service-worker-scope och navigation fallback följer samma bas; boten är lokalt bundlad även här. HTTPS på den framtida GitHub-adressen skulle möjliggöra installation och offline efter första lyckade besöket. Den lokala lagringen delas inte mellan localhost och GitHub-origin, så ett lokalt parti flyttas inte automatiskt dit.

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

Öppna **http://localhost:4175**. Port 3300 används inte. `preview` lyssnar på nätverket; för den här iMacen är adressen **http://192.168.86.52:4175** (kan ändras). Den adressen fungerar för vanligt spel på samma nätverk, men **HTTP på en LAN-IP är inte en säker PWA-origin**: service worker, installation och offline kräver HTTPS med ett betrott certifikat. `localhost` är undantaget och fungerar på datorn. Mobilens localhost pekar på mobilen själv. Använd en privat HTTPS-origin eller lokalt betrott HTTPS för PWA på telefon; inget är publicerat av detta projekt.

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

## PWA, installation och uppdateringar

Bygget genererar manifest och Workbox-service-worker. HTML, CSS, JS, botworker, manifest och alla ikoner förhandslagras; inga nätverksanrop behövs för att spela efter första lyckade onlineinläsningen. Vänta på **Redo för offline** innan du kopplar från nätet. Första service-worker-installationen kräver anslutning och säker origin.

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
