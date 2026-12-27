import { Chess, type Square, type Move, type PieceSymbol } from "chess.js";
import { registerSW } from "virtual:pwa-register";
import { svg, pieceName } from "./pieces";
import { restore, serialize, type Settings } from "./storage";
import { themes, readTheme, setTheme, initTheme } from "./theme";
import {
  bindStaticTranslations,
  readLanguage,
  persistLanguage,
  translate,
  type Language,
  type Message,
} from "./i18n";
import "./style.css";
import "./theme-dark.css";
const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
let raw: string | null = null;
try {
  raw = localStorage.getItem("simplechess");
} catch {
  /* Private browsing may disable storage. */
}
const restored = restore(raw);
let game = restored.game,
  settings = restored.settings;
let selected: Square | null = null,
  pending: Move[] = [],
  worker: Worker | null = null,
  generation = 0,
  thinking = false,
  botReady = false,
  storageFailed = false,
  botFailed = false;
let sprites = new Map<string, HTMLElement>();
let language = readLanguage();
let languageStorageFailed = false;
const t = (message: Message, values?: Record<string, string | number>) =>
  translate(language, message, values);
document.querySelector("#app")!.innerHTML = `
 <header class="topbar"><a class="brand" href="${import.meta.env.BASE_URL}" aria-label="Simplechess, startsida"><span class="brand-icon">♞</span> simplechess<span class="brand-dot">.</span></a><span class="topnote">En stund för nästa drag.</span><div class="topbar-end"><div class="theme-switch" role="radiogroup" aria-label="Utseende">${themes.map((t) => `<button type="button" role="radio" data-theme-choice="${t.value}">${t.label}</button>`).join("")}</div><span id="connection" class="connection">Lokalt spel</span></div></header>
 <main><section class="intro"><span class="eyebrow">DITT DRAG. DIN TAKT.</span><h1>En stund schack.</h1><p>En enkel utmaning. Ett nytt perspektiv.</p></section>
 <div class="game-layout"><section class="play-area" aria-label="Schackparti"><div class="fullscreen-toolbar"><span id="expanded-status" role="status" aria-live="polite"></span><button id="exit-fullscreen" class="secondary">Avsluta helskärm</button></div><div class="playerline"><span class="avatar bot">✦</span><div><strong>Din motspelare</strong><small id="bot-level"></small></div><span class="player-tag" id="bot-color"></span><button id="fullscreen" class="secondary" aria-expanded="false" aria-controls="board">Helskärm</button></div>
 <div class="board-frame"><div id="board" role="group" aria-label="Schackbräde. Välj pjäs och sedan destination. Piltangenter flyttar fokus, Enter väljer."></div><div id="pieces" aria-hidden="true"></div></div>
 <div class="playerline bottom"><span class="avatar">H</span><div><strong>Du</strong><small id="your-color"></small></div><span class="player-tag">I din egen takt</span></div></section>
 <aside><section class="status-card"><div class="eyebrow" id="turn-label">PARTIET</div><h2 id="status" role="status" aria-live="polite"></h2><p id="status-detail"></p><div class="status-rule"></div><button id="undo" class="secondary">↶ &nbsp; Ångra drag</button><button id="new" class="primary">Nytt parti <span>↗</span></button></section>
 <section class="moves-card"><div class="card-heading"><h3>Drag för drag</h3><span id="move-count">0 drag</span></div><div id="history" aria-label="Draghistorik"></div><p class="history-note">Små steg. Stora möjligheter.</p></section>
 <details class="help"><summary>Så spelar du & installerar</summary><p>Tryck på en pjäs och sedan på en markerad ruta. Prickar visar möjliga drag, ringar visar slag. Använd även Tab, piltangenter och Enter. Escape avmarkerar.</p><p id="install-help"></p><button id="install" class="secondary" hidden>Installera appen</button><p>Partiet sparas på den här enheten. Offline fungerar efter första inläsningen över HTTPS eller localhost. Ångra tar tillbaka ditt senaste drag och botens svar.</p></details>
 <p id="notice" class="notice" role="status"></p><button id="update" class="secondary" hidden>Uppdatering klar · spara och ladda om</button></aside></div>
 </main>
 <dialog id="settings-dialog"><form id="settings-form"><span class="eyebrow">EN NY BÖRJAN</span><h2>Dags för ett nytt parti?</h2><p>Det nuvarande partiet ersätts när du börjar.</p><fieldset><legend>Du spelar som</legend><label><input type="radio" name="color" value="w"> Vit <small>Du börjar</small></label><label><input type="radio" name="color" value="b"> Svart <small>Boten börjar</small></label></fieldset><fieldset><legend>Välj din utmaning</legend><label><input type="radio" name="level" value="easy"> Lugn <small>En lekfull nybörjare</small></label><label><input type="radio" name="level" value="medium"> Klurig <small>Tänker ett steg längre</small></label><label><input type="radio" name="level" value="hard"> Skarp <small>Söker djupare, upp till 1 s</small></label></fieldset><div class="dialog-actions"><button type="button" class="secondary" id="cancel-settings">Tillbaka</button><button class="primary">Börja spela</button></div></form></dialog>
 <dialog id="promotion-dialog" aria-labelledby="promotion-title"><h2 id="promotion-title">Välj din nya pjäs</h2><p>Bonden har nått sista raden.</p><div id="promotion-options"></div><button class="secondary" id="cancel-promotion">Tillbaka</button></dialog>`;
const languageControl = document.createElement("label");
languageControl.className = "language-choice";
languageControl.innerHTML = `<span>Språk</span><select id="language" aria-label="Språk"><option value="sv" lang="sv">Svenska</option><option value="en" lang="en">English</option></select>`;
document.querySelector(".topbar-end")!.prepend(languageControl);
// Keep the decorative undo arrow separate from its translatable label.
$("undo").innerHTML = '<span aria-hidden="true">↶ &nbsp;</span> Ångra drag';
const translateStatic = bindStaticTranslations($("app"));
function syncLanguage() {
  document.documentElement.lang = language;
  translateStatic(language);
  ($("language") as HTMLSelectElement).value = language;
  document.title = t("Simplechess · En stund schack");
  document
    .querySelector('meta[name="description"]')!
    .setAttribute(
      "content",
      t(
        "En stund schack. Spela mot en bot i din egen takt, på mobil och dator.",
      ),
    );
  document
    .querySelector('link[rel="manifest"]')
    ?.setAttribute(
      "href",
      `${import.meta.env.BASE_URL}${language === "en" ? "manifest-en.webmanifest" : "manifest.webmanifest"}`,
    );
  updateInstallHelp();
  connection();
}
$("language").onchange = () => {
  language = ($("language") as HTMLSelectElement).value as Language;
  languageStorageFailed = !persistLanguage(language);
  syncLanguage();
  render();
};
function syncTheme() {
  const current = readTheme();
  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-choice]")
    .forEach((b) =>
      b.setAttribute("aria-checked", String(b.dataset.themeChoice === current)),
    );
}
document.querySelectorAll<HTMLButtonElement>("[data-theme-choice]").forEach(
  (b) =>
    (b.onclick = () => {
      setTheme(b.dataset.themeChoice as ReturnType<typeof readTheme>);
      syncTheme();
    }),
);
initTheme();
syncTheme();

let expanded = false;
let previousScroll = 0;
function setExpanded(value: boolean) {
  if (expanded === value) return;
  expanded = value;
  document.body.classList.toggle("board-expanded", value);
  $("fullscreen").setAttribute("aria-expanded", String(value));
  if (value) {
    previousScroll = scrollY;
    $("exit-fullscreen").focus({ preventScroll: true });
  } else {
    $("fullscreen").focus({ preventScroll: true });
    scrollTo(0, previousScroll);
  }
}
async function exitExpanded() {
  setExpanded(false);
  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch {
      /* CSS exit still works. */
    }
  }
}
$("fullscreen").onclick = async () => {
  setExpanded(true);
  try {
    await $("app").requestFullscreen?.();
    // The user may have exited while the native request was pending.
    if (!expanded && document.fullscreenElement)
      await document.exitFullscreen();
  } catch {
    /* Keep the same playable CSS fallback when native entry is rejected. */
  }
};
$("exit-fullscreen").onclick = () => void exitExpanded();
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) setExpanded(false);
});
document.addEventListener("keydown", (event) => {
  if (!expanded || document.querySelector("dialog[open]")) return;
  if (event.key === "Escape") {
    event.preventDefault();
    void exitExpanded();
  }
  if (event.key === "Tab") {
    const controls = [
      $("exit-fullscreen"),
      document.querySelector<HTMLElement>('#board [tabindex="0"]')!,
    ];
    const index = controls.indexOf(document.activeElement as HTMLElement);
    event.preventDefault();
    controls[
      (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length
    ].focus();
  }
});

const levelNames = { easy: "Lugn", medium: "Klurig", hard: "Skarp" } as const;
function save() {
  try {
    localStorage.setItem("simplechess", serialize(game, settings));
  } catch {
    storageFailed = true;
  }
}
let botDelay: ReturnType<typeof setTimeout> | undefined;
let botWatchdog: ReturnType<typeof setTimeout> | undefined;
function cancelBot() {
  generation++;
  clearTimeout(botDelay);
  clearTimeout(botWatchdog);
  botDelay = botWatchdog = undefined;
  worker?.terminate();
  worker = null;
  thinking = false;
  botReady = false;
}
function coordinate(square: string) {
  let f = square.charCodeAt(0) - 97,
    r = 8 - Number(square[1]);
  if (settings.color === "b") {
    f = 7 - f;
    r = 7 - r;
  }
  return { f, r };
}
function moveSprite(move: Move) {
  const captured = move.isEnPassant()
    ? `${move.to[0]}${move.from[1]}`
    : move.to;
  const victim = sprites.get(captured);
  if (victim) {
    sprites.delete(captured);
    victim.classList.add("captured");
    setTimeout(() => victim.remove(), 500);
  }
  const moving = sprites.get(move.from);
  if (moving) {
    sprites.delete(move.from);
    sprites.set(move.to, moving);
  }
  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    const rank = move.from[1],
      from = (move.isKingsideCastle() ? "h" : "a") + rank,
      to = (move.isKingsideCastle() ? "f" : "d") + rank;
    const rook = sprites.get(from);
    if (rook) {
      sprites.delete(from);
      sprites.set(to, rook);
    }
  }
}
function commit(move: { from: string; to: string; promotion?: string }) {
  const played = game.move(move);
  moveSprite(played);
  selected = null;
  pending = [];
  save();
  render();
  startBot();
}
function startBot() {
  if (
    game.turn() === settings.color ||
    game.isGameOver() ||
    thinking ||
    botFailed
  )
    return;
  thinking = true;
  botReady = false;
  const started = performance.now();
  const minimumTurn = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 750;
  const id = ++generation;
  render();
  try {
    worker = new Worker(new URL("./bot.worker.ts", import.meta.url), {
      type: "module",
    });
    botWatchdog = setTimeout(() => failed(), 3500);
    const failed = () => {
      if (id !== generation) return;
      cancelBot();
      botFailed = true;
      render();
    };
    worker.onerror = failed;
    worker.onmessage = ({ data }) => {
      if (id !== generation) return;
      clearTimeout(botWatchdog);
      botWatchdog = undefined;
      worker?.terminate();
      worker = null;
      if (data.error || !data.move) {
        cancelBot();
        botFailed = true;
        render();
        return;
      }
      botReady = true;
      render();
      const finish = () => {
        if (id !== generation) return;
        botDelay = undefined;
        thinking = false;
        botReady = false;
        try {
          commit(data.move);
        } catch {
          botFailed = true;
          render();
        }
      };
      const remaining = minimumTurn - (performance.now() - started);
      if (remaining > 0) botDelay = setTimeout(finish, remaining);
      else finish();
    };
    worker.postMessage({ id, pgn: game.pgn(), level: settings.level });
  } catch {
    cancelBot();
    botFailed = true;
    render();
  }
}
function activate(square: Square) {
  if (thinking || game.isGameOver() || game.turn() !== settings.color) return;
  const options = selected
    ? game
        .moves({ square: selected, verbose: true })
        .filter((m) => m.to === square)
    : [];
  if (options.length) {
    if (options.length > 1) {
      pending = options;
      $("promotion-options").innerHTML = options
        .map(
          (m) =>
            `<button data-promotion="${m.promotion}" aria-label="${t(pieceName[m.promotion!])}">${svg(m.promotion!, settings.color)}<span>${t(pieceName[m.promotion!])}</span></button>`,
        )
        .join("");
      ($("promotion-dialog") as HTMLDialogElement).showModal();
    } else commit(options[0]);
    return;
  }
  selected =
    game.get(square)?.color === settings.color && selected !== square
      ? square
      : null;
  render();
}
function render() {
  const focus = document.activeElement?.getAttribute("data-square");
  const last = game.history({ verbose: true }).at(-1);
  const moves = selected ? game.moves({ square: selected, verbose: true }) : [];
  const files = settings.color === "w" ? "abcdefgh" : "hgfedcba";
  const ranks = settings.color === "w" ? "87654321" : "12345678";
  let html = "";
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) {
      const square = (files[col] + ranks[row]) as Square,
        p = game.get(square),
        legal = moves.find((m) => m.to === square),
        check = p?.type === "k" && p.color === game.turn() && game.isCheck();
      html += `<button data-square="${square}" class="square ${(row + col) % 2 ? "dark" : "light"} ${selected === square ? "selected" : ""} ${last && (last.from === square || last.to === square) ? "last" : ""} ${check ? "check" : ""} ${legal ? (legal.captured ? "legal capture" : "legal") : ""}" aria-label="${square}${p ? `, ${p.color === "w" ? t("vit") : t("svart")} ${t(pieceName[p.type])}` : `, ${t("tom")}`}${legal ? `, ${t("möjligt drag")}` : ""}${check ? `, ${t("schack")}` : ""}" aria-pressed="${selected === square}" tabindex="${focus ? (focus === square ? "0" : "-1") : row === 7 && col === 0 ? "0" : "-1"}">${col === 0 ? `<span class="rank">${ranks[row]}</span>` : ""}${row === 7 ? `<span class="file">${files[col]}</span>` : ""}</button>`;
    }
  $("board").innerHTML = html;
  for (const [sq, node] of sprites)
    if (!game.get(sq as Square)) {
      node.remove();
      sprites.delete(sq);
    }
  for (const row of game.board())
    for (const p of row)
      if (p) {
        let node = sprites.get(p.square);
        if (!node) {
          node = document.createElement("div");
          node.className = "sprite";
          $("pieces").append(node);
          sprites.set(p.square, node);
        }
        const appearance = p.color + p.type;
        if (node.dataset.piece !== appearance) {
          node.innerHTML = svg(p.type, p.color);
          node.dataset.piece = appearance;
        }
        const { f, r } = coordinate(p.square);
        node.style.transform = `translate(${f * 100}%,${r * 100}%)`;
      }
  if (focus)
    document
      .querySelector<HTMLElement>(`[data-square="${focus}"]`)
      ?.focus({ preventScroll: true });
  let status = thinking ? t("Boten tänker…") : t("Din tur");
  if (botReady) status = t("Boten förbereder sitt drag…");
  let detail = t("Välj en pjäs och hitta ditt nästa drag.");
  if (thinking)
    detail = t("{level} funderar på sitt nästa drag.", {
      level: t(levelNames[settings.level]),
    });
  if (botReady) detail = t("Strax är det din tur.");
  if (game.isCheck()) {
    status = thinking ? t("Boten står i schack") : t("Du står i schack");
    detail = t("Kungen behöver komma i säkerhet.");
  }
  if (game.isGameOver()) {
    status = game.isCheckmate()
      ? game.turn() === settings.color
        ? t("Schackmatt. Bra kämpat!")
        : t("Schackmatt. Du vann!")
      : t("Remi");
    detail = game.isCheckmate()
      ? t("Ett avslutat parti. En ny möjlighet väntar.")
      : game.isStalemate()
        ? t("Patt – inga lagliga drag.")
        : game.isThreefoldRepetition()
          ? t("Samma ställning tre gånger.")
          : game.isInsufficientMaterial()
            ? t("Otillräckligt material för matt.")
            : t("50 drag utan bondedrag eller slag.");
  }
  if (botFailed) {
    status = t("Boten behöver en omstart");
    detail = t("Ångra eller börja ett nytt parti för att fortsätta.");
  }
  $("status").textContent = status;
  $("expanded-status").textContent = status;
  $("status-detail").textContent = detail;
  $("turn-label").textContent = game.isGameOver()
    ? t("PARTIET ÄR AVSLUTAT")
    : thinking
      ? t("MOTSPELARENS TUR")
      : t("BRÄDET ÄR DITT");
  $("bot-level").textContent = t("Svårighetsgrad: {level}", {
    level: t(levelNames[settings.level]),
  });
  $("bot-color").textContent = settings.color === "w" ? t("Svart") : t("Vit");
  $("your-color").textContent =
    settings.color === "w" ? t("Vita pjäser · Du börjar") : t("Svarta pjäser");
  ($("undo") as HTMLButtonElement).disabled = game.history().length === 0;
  const history = game.history();
  $("move-count").textContent =
    history.length <= 2 && history.length > 0
      ? t("1 drag")
      : t("{count} drag", { count: Math.ceil(history.length / 2) });
  $("history").innerHTML = history.length
    ? Array.from(
        { length: Math.ceil(history.length / 2) },
        (_, i) =>
          `<div class="move-row"><span>${i + 1}.</span><span>${history[i * 2]}</span><span>${history[i * 2 + 1] ?? "·"}</span></div>`,
      ).join("")
    : `<div class="empty-history"><span>♙</span><p>${t("Varje parti börjar")} <br>${t("med ett första drag.")}</p></div>`;
  $("history").scrollTop = $("history").scrollHeight;
  $("notice").textContent = storageFailed
    ? t("Webbläsaren kan inte spara partiet. Håll fliken öppen.")
    : languageStorageFailed
      ? t("Språkvalet kunde inte sparas. Det gäller tills fliken stängs.")
      : restored.invalid
        ? t("Det sparade partiet kunde inte läsas. Ett nytt parti har skapats.")
        : "";
  document.body.classList.toggle("thinking", thinking);
}
$("board").onclick = (e) => {
  const target = (e.target as HTMLElement).closest<HTMLElement>(
    "[data-square]",
  );
  if (target) activate(target.dataset.square as Square);
};
$("board").onkeydown = (e) => {
  const target = (e.target as HTMLElement).closest<HTMLElement>(
    "[data-square]",
  );
  if (e.key === "Escape") {
    selected = null;
    render();
    return;
  }
  if (!target) return;
  const buttons = Array.from(
    $("board").querySelectorAll<HTMLButtonElement>("button"),
  );
  const index = buttons.indexOf(target as HTMLButtonElement);
  const offset: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -8,
    ArrowDown: 8,
  };
  if (e.key in offset) {
    e.preventDefault();
    const next = buttons[Math.max(0, Math.min(63, index + offset[e.key]))];
    target.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  }
};
$("undo").onclick = () => {
  cancelBot();
  botFailed = false;
  selected = null;
  pending = [];
  game.undo();
  if (game.turn() !== settings.color && game.history().length) game.undo();
  for (const n of sprites.values()) n.remove();
  sprites.clear();
  save();
  render();
  startBot();
};
$("new").onclick = () => {
  const form = $("settings-form") as HTMLFormElement;
  for (const [key, value] of Object.entries(settings))
    (
      form.querySelector(
        `input[name="${key}"][value="${value}"]`,
      ) as HTMLInputElement
    ).checked = true;
  ($("settings-dialog") as HTMLDialogElement).showModal();
};
$("cancel-settings").onclick = () =>
  ($("settings-dialog") as HTMLDialogElement).close();
$("settings-form").onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  cancelBot();
  settings = { color: data.get("color"), level: data.get("level") } as Settings;
  game = new Chess();
  selected = null;
  botFailed = false;
  for (const n of sprites.values()) n.remove();
  sprites.clear();
  ($("settings-dialog") as HTMLDialogElement).close();
  save();
  render();
  startBot();
};
$("promotion-options").onclick = (e) => {
  const button = (e.target as HTMLElement).closest<HTMLElement>(
    "[data-promotion]",
  );
  const m = pending.find(
    (m) => m.promotion === (button?.dataset.promotion as PieceSymbol),
  );
  if (m) {
    ($("promotion-dialog") as HTMLDialogElement).close();
    commit(m);
  }
};
$("cancel-promotion").onclick = () => {
  pending = [];
  ($("promotion-dialog") as HTMLDialogElement).close();
};
let installEvent: (Event & { prompt?: () => Promise<void> }) | null = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  $("install").hidden = false;
});
$("install").onclick = async () => {
  await installEvent?.prompt?.();
  installEvent = null;
  $("install").hidden = true;
};
function updateInstallHelp() {
  $("install-help").textContent = /iPad|iPhone|iPod/.test(navigator.userAgent)
    ? t(
        "På iPhone/iPad: öppna i Safari, tryck på Dela och välj Lägg till på hemskärmen.",
      )
    : t(
        "Installera via webbläsarens appikon eller meny (Chrome/Edge). På Mac kan Safari använda Arkiv → Lägg till i Dock. Firefox: skapa ett bokmärke.",
      );
}
function connection() {
  $("connection").textContent = navigator.onLine
    ? t("Bara du & brädet")
    : t("Offline · spela vidare");
}
window.addEventListener("online", connection);
window.addEventListener("offline", connection);
connection();
const updateSW = registerSW({
  onNeedRefresh() {
    $("update").hidden = false;
  },
  onRegisteredSW(_url, registration) {
    if (registration)
      setInterval(() => {
        if (navigator.onLine) void registration.update();
      }, 3600000);
  },
});
$("update").onclick = () => {
  save();
  if (!storageFailed) void updateSW(true);
};
syncLanguage();
render();
startBot();
