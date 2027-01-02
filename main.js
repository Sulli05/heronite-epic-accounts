// Cuentas Epic: respaldar y cargar varias sesiones de Epic (Legendary)
// sin pasar por el launcher de Epic.
//
// Las sesiones (tokens) viven en el llavero del sistema vía
// secrets.* — nunca en storage.*, que se incluye en los backups de la
// Collection. En storage solo hay metadatos (nombre, displayName,
// account_id, fecha). Cambiar de cuenta escribe el
// user.json respaldado sobre el de Heronite y actualiza el userInfo de
// store/config.json. Las carpetas de Heronite se acceden solo con los
// permisos que el usuario concedió en los ajustes del plugin.
//
// Nota: Heronite cachea su sesión de Epic al abrirse, así que la página
// de Tiendas y apps puede seguir mostrando la cuenta anterior hasta
// reiniciar Heronite. Los juegos lanzados desde Heronite usan el
// user.json del disco (probado con el script hea).

const PREFIX = "account:";
const USER_REL = "user.json";
const STORE_REL = "config.json";

const STR = {
  es: {
    missing: "Faltan las carpetas de Heronite: elígelas en Ajustes → Extensiones → Cuentas Epic.",
    invalidJson: "El user.json actual no es JSON válido.",
    notSession: "El user.json actual no parece una sesión de Epic (sin displayName/account_id).",
    missingName: "Falta el nombre del respaldo.",
    existsDifferent: "Ya existe un respaldo llamado «{name}» con otra sesión. Elige otro nombre.",
    existsName: "Ya existe un respaldo llamado «{name}».",
    notExists: "No existe el respaldo «{name}».",
    emptyBackup: "Ese respaldo está vacío o dañado.",
    storeFail: " (no se pudo actualizar store/config.json: {error})",
    changeNote: "La página de Tiendas y apps puede mostrar la cuenta anterior hasta reiniciar Heronite; los juegos lanzados desde Heronite ya usan esta cuenta.",
    loadTitle: "Cargar cuenta Epic",
    loadMessage: "Se escribirá esta sesión en la configuración de Heronite.",
    noAccounts: "Sin cuentas respaldadas todavía. Respaldar la actual desde la página Cuentas Epic.",
    manageAction: "Administrar",
    loaded: "Cuenta activa: {display} ({name}). {note}{storeNote}",
    backupTitle: "Respaldar cuenta actual de Epic",
    backupLabel: "Nombre del respaldo",
    backupPlaceholder: "Nombre de cuenta",
    backedUp: "Cuenta respaldada: {name} ({display}).",
    duplicate: "Esa sesión ya está respaldada como «{name}» ({display}); no se duplicó.",
    failed: "Cuentas Epic: {error}",
    bannerMissing: "Faltan las carpetas de Heronite. Elígelas en Ajustes → Extensiones → Cuentas Epic. Ruta sugerida: {legendary} y {store}.{portable}",
    portableNote: " Si usas la copia portable de Heronite, usa la carpeta «data» junto al programa.",
    activeLabel: "Cuenta activa",
    backedLabel: "Cuentas respaldadas",
    backupSection: "Respaldar la cuenta actual",
    backupNameLabel: "Nombre del respaldo",
    backupButton: "Respaldar cuenta actual",
    backedSection: "Cuentas respaldadas",
    emptyTitle: "Sin cuentas respaldadas",
    emptyDetail: "Inicia sesión con una cuenta en Heronite y respáldala arriba; después podrás cambiar entre cuentas sin pasar por el launcher de Epic.",
    loadBtn: "Cargar",
    renameBtn: "Renombrar",
    deleteBtn: "Eliminar",
    deleteConfirm: "¿Eliminar el respaldo «{name}»?",
    activeSuffix: " (activa)",
    footNote: "Al cargar una cuenta se escribe su user.json en la configuración de Heronite. La página de Tiendas y apps puede seguir mostrando la cuenta anterior hasta reiniciar Heronite; los juegos lanzados desde Heronite usan la cuenta nueva enseguida.",
    renameTitle: "Renombrar cuenta",
    renameLabel: "Nuevo nombre",
    invalidName: "El nombre nuevo no es válido o es igual al actual.",
    renamed: "Renombrado: {old} → {new} ({display}).",
    deleted: "Respaldo eliminado: {name}.",
    pageTitle: "Cuentas Epic",
  },
  en: {
    missing: "Heronite folders are missing: choose them in Settings → Extensions → Epic Accounts.",
    invalidJson: "The current user.json is not valid JSON.",
    notSession: "The current user.json does not look like an Epic session (no displayName/account_id).",
    missingName: "The backup name is missing.",
    existsDifferent: "A backup named '{name}' already exists with a different session. Choose another name.",
    existsName: "A backup named '{name}' already exists.",
    notExists: "There is no backup named '{name}'.",
    emptyBackup: "That backup is empty or damaged.",
    storeFail: " (could not update store/config.json: {error})",
    changeNote: "The Stores and apps page may still show the previous account until Heronite is restarted; games launched from Heronite already use this account.",
    loadTitle: "Load Epic account",
    loadMessage: "This session will be written into Heronite's configuration.",
    noAccounts: "No accounts backed up yet. Back up the current one from the Epic Accounts page.",
    manageAction: "Manage",
    loaded: "Active account: {display} ({name}). {note}{storeNote}",
    backupTitle: "Back up current Epic account",
    backupLabel: "Backup name",
    backupPlaceholder: "Account name",
    backedUp: "Account backed up: {name} ({display}).",
    duplicate: "That session is already backed up as '{name}' ({display}); not duplicated.",
    failed: "Epic Accounts: {error}",
    bannerMissing: "Heronite folders are missing. Choose them in Settings → Extensions → Epic Accounts. Suggested path: {legendary} and {store}.{portable}",
    portableNote: " If you use the portable copy of Heronite, use the 'data' folder next to the program.",
    activeLabel: "Active account",
    backedLabel: "Backed-up accounts",
    backupSection: "Back up the current account",
    backupNameLabel: "Backup name",
    backupButton: "Back up current account",
    backedSection: "Backed-up accounts",
    emptyTitle: "No accounts backed up",
    emptyDetail: "Sign in with an account in Heronite and back it up above; afterwards you can switch between accounts without going through the Epic launcher.",
    loadBtn: "Load",
    renameBtn: "Rename",
    deleteBtn: "Delete",
    deleteConfirm: "Delete the '{name}' backup?",
    activeSuffix: " (active)",
    footNote: "Loading an account writes its user.json into Heronite's configuration. The Stores and apps page may still show the previous account until Heronite is restarted; games launched from Heronite use the new account right away.",
    renameTitle: "Rename account",
    renameLabel: "New name",
    invalidName: "The new name is invalid or the same as the current one.",
    renamed: "Renamed: {old} → {new} ({display}).",
    deleted: "Backup deleted: {name}.",
    pageTitle: "Epic Accounts",
  },
};

const fmt = (s, vars = {}) => Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), s);

async function texts(ctx) {
  try {
    const info = await ctx.call("app.info", {});
    const lang = (info.language ?? "").toLowerCase();
    return { t: lang.startsWith("en") ? STR.en : STR.es, os: info.os === "windows" ? "windows" : "linux" };
  } catch {
    return { t: STR.es, os: "linux" };
  }
}

// Ruta habitual de las carpetas de Heronite según el sistema. En
// Windows la data es %APPDATA%\heronite\data (o «data» junto al
// programa en la copia portable); en Linux, ~/.local/share/heronite.
function suggestedPaths(os) {
  return os === "windows"
    ? { legendary: "%APPDATA%\\heronite\\data\\legendaryConfig\\legendary", store: "%APPDATA%\\heronite\\data\\store" }
    : { legendary: "~/.local/share/heronite/legendaryConfig/legendary", store: "~/.local/share/heronite/store" };
}

const oneLine = (e) => String(e?.message ?? e).replace(/\s+/g, " ").slice(0, 200);

function normalizeName(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "");
}

function handleOf(v) {
  if (!v) return null;
  if (typeof v === "string") return v;
  return v.handle || v.id || null;
}

async function handles(ctx) {
  const [legendary, store] = await Promise.all([
    ctx.call("settings.get", { key: "legendaryFolder" }),
    ctx.call("settings.get", { key: "storeFolder" }),
  ]);
  return { legendary: handleOf(legendary), store: handleOf(store) };
}

async function needLegendary(ctx, t) {
  const h = await handles(ctx);
  if (!h.legendary) throw new Error(t.missing);
  return h;
}

async function readCurrent(ctx, t) {
  const h = await needLegendary(ctx, t);
  const text = await ctx.call("files.readText", { handle: h.legendary, rel: USER_REL });
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(t.invalidJson);
  }
  if (!parsed?.displayName || !parsed?.account_id) throw new Error(t.notSession);
  return { text, parsed };
}

async function listAccounts(ctx) {
  const keys = (await ctx.call("storage.list", { prefix: PREFIX })) ?? [];
  const accounts = [];
  for (const key of keys) {
    const value = await ctx.call("storage.get", { key });
    if (value && typeof value === "object") {
      accounts.push({
        name: String(key).slice(PREFIX.length),
        displayName: value.displayName ?? "",
        account_id: value.account_id ?? "",
        savedAt: value.savedAt ?? "",
      });
    }
  }
  accounts.sort((a, b) => a.name.localeCompare(b.name));
  return accounts;
}

// El texto completo del user.json respaldado, desde el llavero del
// sistema. null si no hay respaldo con ese nombre.
async function getSessionText(ctx, name) {
  return await ctx.call("secrets.get", { key: PREFIX + name });
}

// Respaldar la sesión actual con un nombre. Devuelve {status, name}:
// "created" | "duplicate" (mismo hash de sesión ya respaldado).
async function saveCurrent(ctx, rawName, t) {
  const name = normalizeName(rawName);
  if (!name) throw new Error(t.missingName);
  const { text, parsed } = await readCurrent(ctx, t);
  const accounts = await listAccounts(ctx);
  for (const a of accounts) {
    if (a.account_id !== parsed.account_id) continue;
    const storedText = await getSessionText(ctx, a.name);
    if (!storedText) continue;
    try {
      const stored = JSON.parse(storedText);
      if (stored.refresh_token && stored.refresh_token === parsed.refresh_token) {
        return { status: "duplicate", name: a.name, displayName: a.displayName };
      }
    } catch {
      // Un respaldo con el texto dañado no bloqueará uno nuevo.
    }
  }
  if (accounts.some((a) => a.name === name)) throw new Error(fmt(t.existsDifferent, { name }));
  // Primero el token al llavero: si el keyring no está disponible,
  // se aborta sin guardar nada (nunca se cae a texto plano).
  await ctx.call("secrets.set", { key: PREFIX + name, value: text });
  await ctx.call("storage.set", {
    key: PREFIX + name,
    value: {
      displayName: parsed.displayName,
      account_id: parsed.account_id,
      savedAt: new Date().toISOString(),
    },
  });
  return { status: "created", name, displayName: parsed.displayName };
}

// Escribir la cuenta respaldada sobre la configuración de Heronite.
async function applyAccount(ctx, acc, t) {
  const sessionText = acc?.name ? await getSessionText(ctx, acc.name) : null;
  if (!sessionText) throw new Error(t.emptyBackup);
  const h = await needLegendary(ctx, t);
  await ctx.call("files.writeText", {
    handle: h.legendary,
    rel: USER_REL,
    content: sessionText,
    overwrite: true,
  });
  let storeNote = "";
  if (h.store) {
    try {
      const text = await ctx.call("files.readText", { handle: h.store, rel: STORE_REL });
      const config = JSON.parse(text);
      config.userInfo = { account_id: acc.account_id, displayName: acc.displayName, user: acc.user ?? "sullivan" };
      await ctx.call("files.writeText", {
        handle: h.store,
        rel: STORE_REL,
        content: JSON.stringify(config, null, "\t"),
        overwrite: true,
      });
    } catch (e) {
      storeNote = fmt(t.storeFail, { error: oneLine(e) });
    }
  }
  return storeNote;
}

async function notify(ctx, message, tone = "success", action) {
  const args = { message, tone };
  if (action) args.action = action;
  await ctx.call("ui.notify", args);
}

export async function onCommand({ command }, ctx) {
  const { t } = await texts(ctx);
  try {
    if (command === "load") {
      const accounts = await listAccounts(ctx);
      if (!accounts.length) {
        await notify(ctx, t.noAccounts, "warning", { label: t.manageAction, command: "manage" });
        return { ok: true };
      }
      const chosen = await ctx.call("ui.choose", {
        title: t.loadTitle,
        message: t.loadMessage,
        items: accounts.map((a) => ({ id: a.name, label: a.name, description: a.displayName })),
      });
      if (!chosen) return { ok: true };
      const acc = accounts.find((a) => a.name === chosen);
      const storeNote = await applyAccount(ctx, acc, t);
      await notify(ctx, fmt(t.loaded, { display: acc.displayName, name: acc.name, note: t.changeNote, storeNote }));
      return { ok: true };
    }

    if (command === "backup") {
      const { parsed } = await readCurrent(ctx, t);
      const suggestion = normalizeName(parsed.displayName.split(/[\s_-]/)[0]) || "cuenta";
      const raw = await ctx.call("ui.prompt", {
        title: t.backupTitle,
        label: t.backupLabel,
        value: suggestion,
        placeholder: t.backupPlaceholder,
      });
      if (raw === null) return { ok: true };
      const r = await saveCurrent(ctx, raw, t);
      if (r.status === "duplicate") {
        await notify(ctx, fmt(t.duplicate, r), "warning");
      } else {
        await notify(ctx, fmt(t.backedUp, r));
      }
      return { ok: true };
    }

    if (command === "manage") {
      await ctx.call("app.navigate", { route: "ext:epic-accounts/manage" });
      return { ok: true };
    }
  } catch (e) {
    await ctx.call("log.warn", { message: `epic-accounts: ${e}` }).catch(() => {});
    await notify(ctx, fmt(t.failed, { error: oneLine(e) }), "danger");
    return { ok: false };
  }
  return { ok: false };
}

export async function onSurface({ surface, phase, state, msg }, ctx) {
  if (surface !== "manage") return { effects: [{ effect: "close" }] };
  const { t, os } = await texts(ctx);
  let s = phase === "open" || !state ? { note: null, draft: "" } : { ...state };
  const action = msg?.action ?? "";

  try {
    if (action === "backupName" && (msg.name === "backupName" || msg.action === "backupName")) {
      s.draft = typeof msg.value === "string" ? msg.value : s.draft;
    } else if (action === "backup") {
      const raw = msg.values?.backupName ?? s.draft ?? "";
      const r = await saveCurrent(ctx, raw, t);
      s = {
        ...s,
        draft: "",
        note: r.status === "duplicate"
          ? { tone: "warning", text: fmt(t.duplicate, r) }
          : { tone: "success", text: fmt(t.backedUp, r) },
      };
    } else if (action.startsWith("load:")) {
      const name = action.slice("load:".length);
      const accounts = await listAccounts(ctx);
      const acc = accounts.find((a) => a.name === name);
      if (!acc) throw new Error(fmt(t.notExists, { name }));
      const storeNote = await applyAccount(ctx, acc, t);
      s = { ...s, note: { tone: "success", text: fmt(t.loaded, { display: acc.displayName, name, note: t.changeNote, storeNote }) } };
    } else if (action.startsWith("rename:")) {
      const old = action.slice("rename:".length);
      const raw = await ctx.call("ui.prompt", { title: t.renameTitle, label: t.renameLabel, value: old });
      if (raw !== null) {
        const name = normalizeName(raw);
        if (!name || name === old) {
          s = { ...s, note: { tone: "warning", text: t.invalidName } };
        } else {
          const accounts = await listAccounts(ctx);
          if (accounts.some((a) => a.name === name)) {
            s = { ...s, note: { tone: "danger", text: fmt(t.existsName, { name }) } };
          } else {
            const acc = accounts.find((a) => a.name === old);
            if (!acc) throw new Error(fmt(t.notExists, { name: old }));
            const sessionText = await getSessionText(ctx, old);
            if (!sessionText) throw new Error(t.emptyBackup);
            await ctx.call("secrets.set", { key: PREFIX + name, value: sessionText });
            await ctx.call("storage.set", { key: PREFIX + name, value: { displayName: acc.displayName, account_id: acc.account_id, savedAt: acc.savedAt || new Date().toISOString() } });
            await ctx.call("storage.delete", { key: PREFIX + old });
            await ctx.call("secrets.delete", { key: PREFIX + old });
            s = { ...s, note: { tone: "success", text: fmt(t.renamed, { old, new: name, display: acc.displayName }) } };
          }
        }
      }
    } else if (action.startsWith("delete:")) {
      const name = action.slice("delete:".length);
      await ctx.call("secrets.delete", { key: PREFIX + name });
      await ctx.call("storage.delete", { key: PREFIX + name });
      s = { ...s, note: { tone: "success", text: fmt(t.deleted, { name }) } };
    }
  } catch (e) {
    s = { ...s, note: { tone: "danger", text: oneLine(e) } };
  }

  return { surface: await page(ctx, s, t, os), state: s };
}

async function page(ctx, s, t, os) {
  const h = await handles(ctx);
  const configured = Boolean(h.legendary);
  const accounts = await listAccounts(ctx);
  let active = null;
  if (configured) {
    try {
      active = (await readCurrent(ctx, t)).parsed;
    } catch {
      active = null;
    }
  }

  const body = [];
  if (!configured) {
    body.push({
      type: "banner",
      tone: "warning",
      text: fmt(t.bannerMissing, { ...suggestedPaths(os), portable: os === "windows" ? t.portableNote : "" }),
    });
  }
  if (active) {
    body.push({
      type: "kv",
      items: [
        { label: t.activeLabel, value: `${active.displayName} (${active.account_id})` },
        { label: t.backedLabel, value: String(accounts.length) },
      ],
    });
  }
  if (s.note) body.push({ type: "banner", tone: s.note.tone, text: s.note.text });

  body.push({
    type: "section",
    title: t.backupSection,
    children: [
      {
        type: "textInput",
        name: "backupName",
        label: t.backupNameLabel,
        value: s.draft ?? "",
        placeholder: t.backupPlaceholder,
        onChange: "backupName",
      },
      {
        type: "row",
        children: [
          { type: "button", label: t.backupButton, icon: "save", variant: "primary", action: "backup", disabled: !configured },
        ],
      },
    ],
  });

  const rows = [];
  for (const a of accounts) {
    let isActive = false;
    if (active && a.account_id === active.account_id) {
      try {
        const storedText = await getSessionText(ctx, a.name);
        isActive = storedText ? JSON.parse(storedText).refresh_token === active.refresh_token : false;
      } catch {
        isActive = false;
      }
    }
    rows.push({
      type: "row",
      wrap: true,
      children: [
        { type: "text", text: isActive ? `${a.name} — ${a.displayName}${t.activeSuffix}` : `${a.name} — ${a.displayName}` },
        { type: "button", label: t.loadBtn, icon: "log-in", action: `load:${a.name}`, disabled: !configured },
        { type: "button", label: t.renameBtn, action: `rename:${a.name}` },
        { type: "button", label: t.deleteBtn, variant: "danger", action: `delete:${a.name}`, confirm: fmt(t.deleteConfirm, { name: a.name }) },
      ],
    });
  }

  body.push({
    type: "section",
    title: t.backedSection,
    children: accounts.length
      ? rows
      : [{ type: "empty", title: t.emptyTitle, detail: t.emptyDetail, icon: "save" }],
  });

  body.push({ type: "text", tone: "muted", size: "sm", text: t.footNote });

  return { kind: "page", title: t.pageTitle, body };
}
