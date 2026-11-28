'use strict';
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const baileys = require('@whiskeysockets/baileys');

const makeWASocket = baileys.default;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = baileys;

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || __dirname; // sur un hebergeur : pointez vers le disque persistant
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {}
const AUTH_DIR = path.join(DATA_DIR, 'auth_info');
const DATA_FILE = path.join(DATA_DIR, 'data.json');
const TOKEN_FILE = path.join(DATA_DIR, 'access_token.txt');
const MAX_MSGS_PER_CHAT = 50;
const MAX_CHATS = 2000;

// ---------- Code d'acces ----------
// Priorite : variable ACCESS_TOKEN (hebergeur) > fichier > creation depuis la page web a la 1re visite
let ACCESS_TOKEN = process.env.ACCESS_TOKEN || null;
if (!ACCESS_TOKEN) {
  try { ACCESS_TOKEN = fs.readFileSync(TOKEN_FILE, 'utf8').trim() || null; } catch (e) {}
}
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const tokenOk = (t) => Boolean(ACCESS_TOKEN) && crypto.timingSafeEqual(sha(t), sha(ACCESS_TOKEN));
// Derriere un proxy d'hebergeur, l'IP reelle est dans X-Forwarded-For (TRUST_PROXY=1)
function clientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (process.env.TRUST_PROXY && xff) return String(xff).split(',')[0].trim();
  return req.socket.remoteAddress;
}

// Anti brute-force : 5 erreurs => IP bloquee 5 min
const fails = new Map();
function isBlocked(ip) {
  const f = fails.get(ip);
  return Boolean(f && f.n >= 5 && Date.now() < f.until);
}
function registerFail(ip) {
  const f = fails.get(ip) || { n: 0, until: 0 };
  f.n += 1;
  f.until = Date.now() + 5 * 60 * 1000;
  fails.set(ip, f);
}

// ---------- Donnees (persistees dans data.json) ----------
const chats = new Map(); // jid -> { id, name, timestamp, last }
const msgs = new Map(); // jid -> [ { id, chatId, fromMe, sender, text, ts } ]

function loadData() {
  try {
    const d = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    (d.chats || []).forEach((c) => chats.set(c.id, c));
    Object.keys(d.messages || {}).forEach((k) => msgs.set(k, d.messages[k]));
  } catch (e) {}
}
let saveTimer = null;
function scheduleSave() {
  if (!saveTimer) saveTimer = setTimeout(saveNow, 5000);
}
function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    const out = { chats: Array.from(chats.values()), messages: {} };
    msgs.forEach((v, k) => { out.messages[k] = v; });
    fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(out));
    fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
  } catch (e) {
    console.error('Sauvegarde impossible :', e.message);
  }
}
loadData();

// ---------- Utilitaires ----------
const toNum = (t) => (t && typeof t === 'object' && t.toNumber ? t.toNumber() : Number(t) || 0);

// Accepte aussi les identifiants @lid (nouveau format WhatsApp)
function isChatJid(j) {
  return typeof j === 'string' && /@(s\.whatsapp\.net|g\.us|lid)$/.test(j);
}
// Si WhatsApp donne un @lid avec le vrai numero en alternative, on prend le numero
function resolveJid(key) {
  const j = key && key.remoteJid;
  if (j && /@lid$/.test(j) && key.remoteJidAlt && /@s\.whatsapp\.net$/.test(key.remoteJidAlt)) {
    return key.remoteJidAlt;
  }
  return j;
}

function upsertChat(jid, name, ts, isPushName) {
  if (!isChatJid(jid)) return;
  const ex = chats.get(jid);
  const num = jid.split('@')[0];
  let best = ex ? ex.name : num;
  if (name && name.trim()) {
    const hasRealName = ex && ex.name && ex.name !== num;
    // Un pushName (nom choisi par l'autre personne) ne doit jamais ecraser un vrai nom,
    // ni renommer un groupe avec le nom de celui qui ecrit.
    if (!isPushName || (!hasRealName && !jid.endsWith('@g.us'))) best = name.trim();
  }
  chats.set(jid, {
    id: jid,
    name: best,
    timestamp: Math.max(ts > 0 ? ts : 0, ex ? ex.timestamp : 0),
    last: ex ? ex.last : ''
  });
}

function chatsList() {
  return Array.from(chats.values())
    .sort((a, b) => b.timestamp - a.timestamp || a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }))
    .slice(0, MAX_CHATS);
}

function unwrap(m) {
  for (let i = 0; m && i < 5; i++) {
    const w = m.ephemeralMessage || m.viewOnceMessage || m.viewOnceMessageV2 || m.documentWithCaptionMessage;
    if (!w || !w.message) break;
    m = w.message;
  }
  return m;
}

// Retourne le texte a afficher, ou null si le message ne doit pas apparaitre (reactions, protocole...)
function extractText(raw) {
  const m = unwrap(raw);
  if (!m) return null;
  if (m.conversation) return m.conversation;
  if (m.extendedTextMessage) return m.extendedTextMessage.text || '';
  const cap = (x, label) => '[' + label + ']' + (x && x.caption ? ' ' + x.caption : '');
  if (m.imageMessage) return cap(m.imageMessage, 'Photo');
  if (m.videoMessage) return cap(m.videoMessage, 'Video');
  if (m.audioMessage) return m.audioMessage.ptt ? '[Message vocal]' : '[Audio]';
  if (m.stickerMessage) return '[Sticker]';
  if (m.documentMessage) return '[Document] ' + (m.documentMessage.fileName || '');
  if (m.contactMessage) return '[Contact] ' + (m.contactMessage.displayName || '');
  if (m.locationMessage || m.liveLocationMessage) return '[Position]';
  if (m.pollCreationMessage || m.pollCreationMessageV3) return '[Sondage]';
  if (m.reactionMessage || m.protocolMessage || m.senderKeyDistributionMessage || m.pollUpdateMessage) return null;
  return '[Message non pris en charge]';
}

function buildMsg(m, chatId) {
  const text = extractText(m.message);
  if (text === null) return null;
  const fromMe = Boolean(m.key.fromMe);
  const who = (m.key.participant || m.key.remoteJid || '').split('@')[0];
  return {
    id: m.key.id,
    chatId,
    fromMe,
    sender: fromMe ? 'Moi' : m.pushName || who,
    text,
    ts: toNum(m.messageTimestamp) || Math.floor(Date.now() / 1000)
  };
}

// Retourne false si le message etait deja connu (doublon)
function storeMsg(msg) {
  const arr = msgs.get(msg.chatId) || [];
  if (arr.some((x) => x.id === msg.id)) return false;
  arr.push(msg);
  arr.sort((a, b) => a.ts - b.ts);
  while (arr.length > MAX_MSGS_PER_CHAT) arr.shift();
  msgs.set(msg.chatId, arr);

  if (!chats.has(msg.chatId)) upsertChat(msg.chatId, '', msg.ts, false);
  const c = chats.get(msg.chatId);
  if (c) {
    c.timestamp = Math.max(c.timestamp, msg.ts);
    if (msg.ts >= (arr[arr.length - 1] || msg).ts) c.last = (msg.fromMe ? 'Vous : ' : '') + msg.text.slice(0, 60);
  }
  scheduleSave();
  return true;
}

// ---------- Serveur web ----------
const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

function broadcast(data) {
  const payload = JSON.stringify(data);
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN && c.isAuthenticated) c.send(payload);
  });
}
const reply = (ws, data) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); };

// ---------- WhatsApp ----------
let sock = null;
let waState = 'connecting'; // connecting | qr | open | logged_out
function setState(s) {
  waState = s;
  broadcast({ type: 'status', state: s });
}

async function connectToWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);

  // WhatsApp refuse les versions de protocole trop anciennes (erreur 405) : on prend la derniere
  const cfg = {
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['WhatsApp Lite', 'Chrome', '1.0'],
    syncFullHistory: false,
    markOnlineOnConnect: false // le telephone principal continue a recevoir ses notifications
  };
  try {
    const v = await fetchLatestBaileysVersion();
    if (v && v.version) cfg.version = v.version;
  } catch (e) {
    console.warn('Version WhatsApp non verifiee (hors ligne ?), version par defaut utilisee.');
  }

  sock = makeWASocket(cfg);
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect, qr } = u;
    if (qr) {
      setState('qr');
      console.log('Scannez ce QR Code avec WhatsApp (Reglages > Appareils connectes) :');
      qrcode.generate(qr, { small: true });
    }
    if (connection === 'open') {
      setState('open');
      console.log('Connecte a WhatsApp !');
      // Recupere les noms des groupes (sinon on n'afficherait que des numeros)
      sock.groupFetchAllParticipating()
        .then((groups) => {
          Object.keys(groups || {}).forEach((id) => upsertChat(id, groups[id].subject, 0, false));
          scheduleSave();
          broadcast({ type: 'contacts', chats: chatsList() });
        })
        .catch(() => {});
    }
    if (connection === 'close') {
      const code = lastDisconnect && lastDisconnect.error && lastDisconnect.error.output
        ? lastDisconnect.error.output.statusCode : null;
      if (code === DisconnectReason.loggedOut) {
        // Appareil deconnecte depuis le telephone : on efface la session et on redemande un QR
        try { fs.rmSync(AUTH_DIR, { recursive: true, force: true }); } catch (e) {}
        setState('logged_out');
        setTimeout(connectToWhatsApp, 1000);
      } else {
        if (code === 405) {
          console.error('Erreur 405 : WhatsApp refuse cette version de Baileys. Essayez : npm install @whiskeysockets/baileys@latest');
        }
        setState('connecting');
        setTimeout(connectToWhatsApp, 3000);
      }
    }
  });

  // Synchronisation initiale
  sock.ev.on('messaging-history.set', (h) => {
    (h.contacts || []).forEach((c) => {
      const real = c.name || c.verifiedName;
      upsertChat(c.id, real || c.notify, 0, !real);
    });
    (h.chats || []).forEach((c) => upsertChat(c.id, c.name, toNum(c.conversationTimestamp), false));
    (h.messages || []).forEach((m) => {
      if (!m || !m.message || !m.key) return;
      const jid = resolveJid(m.key);
      if (!isChatJid(jid)) return;
      const msg = buildMsg(m, jid);
      if (msg) storeMsg(msg);
    });
    scheduleSave();
    broadcast({ type: 'contacts', chats: chatsList() });
  });

  sock.ev.on('chats.upsert', (list) => {
    list.forEach((c) => upsertChat(c.id, c.name, toNum(c.conversationTimestamp), false));
    scheduleSave();
    broadcast({ type: 'contacts', chats: chatsList() });
  });

  sock.ev.on('contacts.upsert', (list) => {
    list.forEach((c) => {
      const real = c.name || c.verifiedName;
      upsertChat(c.id, real || c.notify, 0, !real);
    });
    scheduleSave();
    broadcast({ type: 'contacts', chats: chatsList() });
  });

  // Messages en temps reel
  sock.ev.on('messages.upsert', ({ messages, type }) => {
    const now = Math.floor(Date.now() / 1000);
    messages.forEach((m) => {
      if (!m.message || !m.key) return;
      const jid = resolveJid(m.key);
      if (!isChatJid(jid)) return;
      const msg = buildMsg(m, jid);
      if (!msg) return;
      // 'append' = messages envoyes par nous-memes (ou recents) : l'ancien code les ignorait
      if (type !== 'notify' && !(msg.fromMe || now - msg.ts < 120)) return;
      if (!msg.fromMe) upsertChat(jid, m.pushName, msg.ts, true);
      if (storeMsg(msg)) broadcast({ type: 'new_message', message: msg, chat: chats.get(jid) });
    });
  });
}

// ---------- WebSocket (navigateur) ----------
wss.on('connection', (ws, req) => {
  const ip = clientIp(req);
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  const authTimer = setTimeout(() => { if (!ws.isAuthenticated) ws.close(4001, 'timeout'); }, 10 * 60 * 1000);
  ws.on('close', () => clearTimeout(authTimer));

  ws.on('message', async (raw) => {
    let d;
    try { d = JSON.parse(raw); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;

    const onAuthed = () => {
      ws.isAuthenticated = true;
      reply(ws, { type: 'auth_ok' });
      reply(ws, { type: 'status', state: waState });
      reply(ws, { type: 'contacts', chats: chatsList() });
    };

    if (!ws.isAuthenticated) {
      if (d.type === 'hello') return reply(ws, { type: 'hello', setup: !ACCESS_TOKEN });
      if (d.type === 'setup') {
        // Premiere utilisation : on cree le code d'acces depuis la page
        if (ACCESS_TOKEN || typeof d.token !== 'string' || d.token.length < 6 || d.token.length > 64) {
          return reply(ws, { type: 'error', message: 'Code invalide (6 caracteres minimum)' });
        }
        ACCESS_TOKEN = d.token;
        try { fs.writeFileSync(TOKEN_FILE, ACCESS_TOKEN + '\n'); } catch (e) { console.error('Code non sauvegarde :', e.message); }
        return onAuthed();
      }
      if (d.type !== 'auth') return;
      if (!ACCESS_TOKEN) return reply(ws, { type: 'hello', setup: true });
      if (isBlocked(ip) || typeof d.token !== 'string' || !tokenOk(d.token)) {
        registerFail(ip);
        reply(ws, { type: 'auth_error' });
        ws.close(4001, 'Non autorise');
        return;
      }
      fails.delete(ip);
      return onAuthed();
    }

    if (d.type === 'ping') {
      reply(ws, { type: 'pong' });
    } else if (d.type === 'open' && isChatJid(d.chatId)) {
      reply(ws, { type: 'history', chatId: d.chatId, messages: msgs.get(d.chatId) || [] });
    } else if (d.type === 'pair') {
      // Liaison par code (a saisir dans WhatsApp > Appareils connectes > Lier avec un numero)
      const phone = String(d.phone || '').replace(/\D/g, '');
      if (!/^\d{8,15}$/.test(phone)) return reply(ws, { type: 'error', message: 'Numero invalide (ex : 22890123456)' });
      if (!sock || waState === 'open' || (sock.authState && sock.authState.creds && sock.authState.creds.registered)) {
        return reply(ws, { type: 'error', message: 'WhatsApp est deja lie ou pas pret, reessayez' });
      }
      try {
        const code = await sock.requestPairingCode(phone);
        reply(ws, { type: 'pair_code', code });
      } catch (err) {
        console.error('Erreur jumelage:', err.message);
        reply(ws, { type: 'error', message: 'Code non obtenu, reessayez dans 10 s' });
      }
    } else if (d.type === 'send') {
      if (!isChatJid(d.chatId) || typeof d.text !== 'string' || !d.text.trim() || d.text.length > 4000) {
        return reply(ws, { type: 'error', message: 'Message invalide' });
      }
      if (!sock || waState !== 'open') {
        return reply(ws, { type: 'error', message: 'WhatsApp non connecte, reessayez' });
      }
      try {
        const sent = await sock.sendMessage(d.chatId, { text: d.text });
        const msg = sent && sent.message ? buildMsg(sent, d.chatId) : null;
        // On affiche notre message nous-memes (doublon ignore si Baileys l'a deja emis)
        if (msg && storeMsg(msg)) broadcast({ type: 'new_message', message: msg, chat: chats.get(d.chatId) });
      } catch (err) {
        console.error('Erreur envoi:', err.message);
        reply(ws, { type: 'error', message: "Echec de l'envoi" });
      }
    }
  });
});

// Detecte les connexions mortes (iPhone qui s'endort, wifi coupe...)
setInterval(() => {
  wss.clients.forEach((c) => {
    if (!c.isAlive) return c.terminate();
    c.isAlive = false;
    c.ping();
  });
}, 30000);

function shutdown() { saveNow(); process.exit(0); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

connectToWhatsApp().catch((e) => console.error('Demarrage WhatsApp impossible :', e));

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n=== WhatsApp Lite ===');
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach((n) => nets[n].forEach((i) => {
    if (i.family === 'IPv4' && !i.internal) console.log('Sur l\'iPhone, ouvrez : http://' + i.address + ':' + PORT);
  }));
  console.log(ACCESS_TOKEN
    ? 'Code d\'acces deja configure.\n'
    : 'Ouvrez l\'adresse ci-dessus : la page vous fera creer votre code d\'acces puis lier WhatsApp.\n');
});
