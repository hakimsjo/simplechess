export type Language = "sv" | "en";
const key = "simplechess-language";

// Swedish is the source language and remains the default for existing users.
export const english = {
  "Simplechess, startsida": "Simplechess, home",
  "En stund för nästa drag.": "A moment for your next move.",
  Utseende: "Appearance",
  System: "System",
  Ljust: "Light",
  Mörkt: "Dark",
  Språk: "Language",
  "Lokalt spel": "Local game",
  "DITT DRAG. DIN TAKT.": "YOUR MOVE. YOUR PACE.",
  "En stund schack.": "A moment of chess.",
  "En enkel utmaning. Ett nytt perspektiv.":
    "A simple challenge. A fresh perspective.",
  Schackparti: "Chess game",
  "Avsluta helskärm": "Exit fullscreen",
  "Din motspelare": "Your opponent",
  Helskärm: "Fullscreen",
  "Schackbräde. Välj pjäs och sedan destination. Piltangenter flyttar fokus, Enter väljer.":
    "Chessboard. Choose a piece, then a destination. Arrow keys move focus, Enter selects.",
  Du: "You",
  "I din egen takt": "At your own pace",
  PARTIET: "THE GAME",
  "Ångra drag": "Undo move",
  "Nytt parti": "New game",
  "Drag för drag": "Move by move",
  "0 drag": "0 moves",
  Draghistorik: "Move history",
  "Små steg. Stora möjligheter.": "Small steps. Great possibilities.",
  "Så spelar du & installerar": "How to play & install",
  "Tryck på en pjäs och sedan på en markerad ruta. Prickar visar möjliga drag, ringar visar slag. Använd även Tab, piltangenter och Enter. Escape avmarkerar.":
    "Tap a piece, then a highlighted square. Dots show legal moves, rings show captures. You can also use Tab, arrow keys and Enter. Escape clears the selection.",
  "Installera appen": "Install app",
  "Partiet sparas på den här enheten. Offline fungerar efter första inläsningen över HTTPS eller localhost. Ångra tar tillbaka ditt senaste drag och botens svar.":
    "Your game is saved on this device. Offline play works after the first visit over HTTPS or localhost. Undo takes back your last move and the bot’s reply.",
  "Uppdatering klar · spara och ladda om": "Update ready · save and reload",
  "EN NY BÖRJAN": "A FRESH START",
  "Dags för ett nytt parti?": "Time for a new game?",
  "Det nuvarande partiet ersätts när du börjar.":
    "Starting replaces the current game.",
  "Du spelar som": "You play as",
  Vit: "White",
  Svart: "Black",
  "Du börjar": "You move first",
  "Boten börjar": "The bot moves first",
  "Välj din utmaning": "Choose your challenge",
  Lugn: "Calm",
  Klurig: "Clever",
  Skarp: "Sharp",
  "En lekfull nybörjare": "A playful beginner",
  "Tänker ett steg längre": "Thinks one step ahead",
  "Söker djupare, upp till 1 s": "Searches deeper, up to 1 s",
  Tillbaka: "Back",
  "Börja spela": "Start playing",
  "Välj din nya pjäs": "Choose your new piece",
  "Bonden har nått sista raden.": "Your pawn has reached the last rank.",
  bonde: "pawn",
  torn: "rook",
  springare: "knight",
  löpare: "bishop",
  dam: "queen",
  kung: "king",
  vit: "white",
  svart: "black",
  tom: "empty",
  "möjligt drag": "legal move",
  schack: "check",
  "Boten tänker…": "The bot is thinking…",
  "Din tur": "Your turn",
  "Boten förbereder sitt drag…": "The bot is preparing its move…",
  "Välj en pjäs och hitta ditt nästa drag.":
    "Choose a piece and find your next move.",
  "{level} funderar på sitt nästa drag.":
    "{level} is considering its next move.",
  "Strax är det din tur.": "Your turn is coming up.",
  "Boten står i schack": "The bot is in check",
  "Du står i schack": "You are in check",
  "Kungen behöver komma i säkerhet.": "The king needs to get to safety.",
  "Schackmatt. Bra kämpat!": "Checkmate. Well played!",
  "Schackmatt. Du vann!": "Checkmate. You won!",
  Remi: "Draw",
  "Ett avslutat parti. En ny möjlighet väntar.":
    "One game ends. A new opportunity awaits.",
  "Patt – inga lagliga drag.": "Stalemate – no legal moves.",
  "Samma ställning tre gånger.": "The same position three times.",
  "Otillräckligt material för matt.": "Insufficient material for checkmate.",
  "50 drag utan bondedrag eller slag.":
    "50 moves without a pawn move or capture.",
  "Boten behöver en omstart": "The bot needs a restart",
  "Ångra eller börja ett nytt parti för att fortsätta.":
    "Undo or start a new game to continue.",
  "PARTIET ÄR AVSLUTAT": "GAME OVER",
  "MOTSPELARENS TUR": "OPPONENT’S TURN",
  "BRÄDET ÄR DITT": "THE BOARD IS YOURS",
  "Svårighetsgrad: {level}": "Difficulty: {level}",
  "Vita pjäser · Du börjar": "White pieces · You move first",
  "Svarta pjäser": "Black pieces",
  "{count} drag": "{count} moves",
  "1 drag": "1 move",
  "Varje parti börjar": "Every game starts",
  "med ett första drag.": "with a first move.",
  "Webbläsaren kan inte spara partiet. Håll fliken öppen.":
    "The browser cannot save your game. Keep this tab open.",
  "Det sparade partiet kunde inte läsas. Ett nytt parti har skapats.":
    "The saved game could not be read. A new game has been created.",
  "Språkvalet kunde inte sparas. Det gäller tills fliken stängs.":
    "Your language choice could not be saved. It applies until this tab closes.",
  "På iPhone/iPad: öppna i Safari, tryck på Dela och välj Lägg till på hemskärmen.":
    "On iPhone/iPad: open in Safari, tap Share and choose Add to Home Screen.",
  "Installera via webbläsarens appikon eller meny (Chrome/Edge). På Mac kan Safari använda Arkiv → Lägg till i Dock. Firefox: skapa ett bokmärke.":
    "Install using your browser’s app icon or menu (Chrome/Edge). On Mac, use Safari’s File → Add to Dock. In Firefox, create a bookmark.",
  "Bara du & brädet": "Just you & the board",
  "Offline · spela vidare": "Offline · keep playing",
  "Simplechess · En stund schack": "Simplechess · A moment of chess",
  "En stund schack. Spela mot en bot i din egen takt, på mobil och dator.":
    "A moment of chess. Play a bot at your own pace, on mobile and desktop.",
} as const;
export type Message = keyof typeof english;
export function readLanguage(): Language {
  try {
    return localStorage.getItem(key) === "en" ? "en" : "sv";
  } catch {
    return "sv";
  }
}
export function persistLanguage(language: Language): boolean {
  try {
    localStorage.setItem(key, language);
    return true;
  } catch {
    return false;
  }
}
export function translate(
  language: Language,
  message: Message,
  values: Record<string, string | number> = {},
): string {
  const text = language === "en" ? english[message] : message;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    String(values[name] ?? match),
  );
}

// Bind only the initial, static text nodes and labels. Updating these in place
// preserves event handlers, open dialogs, focus, and the current game.
export function bindStaticTranslations(root: HTMLElement) {
  const bindings: { source: string; update: (value: string) => void }[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node;
    const source = textNode.textContent!.trim();
    if (source in english) {
      const original = textNode.textContent!;
      bindings.push({
        source,
        update: (value) => {
          textNode.textContent = original.replace(source, value);
        },
      });
    }
  }
  root.querySelectorAll<HTMLElement>("[aria-label]").forEach((element) => {
    const source = element.getAttribute("aria-label")!;
    if (source in english)
      bindings.push({
        source,
        update: (value) => element.setAttribute("aria-label", value),
      });
  });
  return (language: Language) =>
    bindings.forEach(({ source, update }) =>
      update(translate(language, source as Message)),
    );
}
