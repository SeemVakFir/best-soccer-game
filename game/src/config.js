// Derby Warung Kopi — shared constants: pitch geometry, match rules, teams, flavour.
// One clear job: every number the rest of the game agrees on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The pitch sits inside a kampung street court: crowd and stalls fill the margins.
export const PITCH = { x: 100, y: 84, w: 1080, h: 552 };
export const GOAL_MOUTH = 150; // height of the goal opening, centred on the pitch
export const GOAL_DEPTH = 30;
export const MATCH_SECONDS = 120; // a full derby lasts two minutes
export const BALL_R = 9;
export const PLAYER_R = 16;

export const TEAMS = {
  home: {
    key: 'home',
    name: 'WARUNG SENJA',
    short: 'SENJA',
    shirt: '#d8402f',
    shorts: '#f5f0e6',
    trim: '#ffffff',
    socks: '#d8402f',
    attack: 1, // attacks the right-hand goal
    names: ['Ocid', 'Udin', 'Slamet', 'Bambang', 'Joko'],
  },
  away: {
    key: 'away',
    name: 'GANG BAKSO',
    short: 'BAKSO',
    shirt: '#2456c8',
    shorts: '#1c1c22',
    trim: '#ffd23f',
    socks: '#2456c8',
    attack: -1, // attacks the left-hand goal
    names: ['Rojak', 'Mamat', 'Dul', 'Asep', 'Entong'],
  },
};

// Kampung commentary lines for the ticker at the bottom of the screen.
export const TICKER_LINES = [
  "Bang Ocid: \u2018Tendangannya kayak jemuran jatuh, tapi masuk!\u2019",
  'Es teh 5 ribu, gorengan anget, nonton gratis — warung Senja memang juara.',
  'Mpus si kucing oren masih setia di pojok lapangan sejak kick-off.',
  'Wasitnya Pak RT. Kartu kuningnya kartu anggota posyandu.',
  'Penonton: \u2018Bang, itu bola apa bakso? Kok bulat semua!\u2019',
  'Gerobak bakso keliling lapangan, antrean lebih panjang dari serangan.',
  'Kata penonton: \u2018Mainnya jelek, tapi niatnya juara kampung!\u2019',
];

export const GOAL_LINES = [
  'GOOOL! {name} bikin warung meledak!',
  'GOOOL! Tendangan {name} kayak petir nyasar!',
  'GOOOL! {name} — kiper cuma bisa liatin!',
];
