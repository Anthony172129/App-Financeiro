import { FinanceAuthAndStorageService, DEFAULT_FIREBASE_CONFIG } from './firebase-service.js?v=20261110h';

const currentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const todayISO = () => new Date().toISOString().split('T')[0];

const DEFAULT_FONT_SETTINGS = {
  titles: 20,
  body: 14,
  buttons: 14,
  inputs: 15,
  numbers: 25
};

const DEFAULT_COLOR_SETTINGS = {
  accent: '#10b981',
  btnText: '#042f2e',
  bgPrimary: '#0f1419',
  bgSecondary: '#161d24',
  bgCard: '#1c252e',
  bgInput: '#131920',
  textPrimary: '#f3f6f9',
  textSecondary: '#9fb0c2'
};

const COLOR_PRESETS = {
  default: { ...DEFAULT_COLOR_SETTINGS },
  ocean: {
    accent: '#38bdf8',
    btnText: '#082f49',
    bgPrimary: '#0b1322',
    bgSecondary: '#111c30',
    bgCard: '#17253f',
    bgInput: '#0d1729',
    textPrimary: '#f0f9ff',
    textSecondary: '#94a3b8'
  },
  purple: {
    accent: '#a855f7',
    btnText: '#ffffff',
    bgPrimary: '#120d1d',
    bgSecondary: '#1a132b',
    bgCard: '#231a38',
    bgInput: '#150f24',
    textPrimary: '#faf5ff',
    textSecondary: '#c4b5fd'
  },
  ruby: {
    accent: '#f43f5e',
    btnText: '#ffffff',
    bgPrimary: '#180e12',
    bgSecondary: '#22141a',
    bgCard: '#2d1b22',
    bgInput: '#1c1015',
    textPrimary: '#fff1f2',
    textSecondary: '#fda4af'
  },
  light: {
    accent: '#059669',
    btnText: '#ffffff',
    bgPrimary: '#f1f5f9',
    bgSecondary: '#ffffff',
    bgCard: '#ffffff',
    bgInput: '#f8fafc',
    textPrimary: '#0f172a',
    textSecondary: '#475569'
  }
};

const FONT_STORAGE_KEY = 'app_financeiro_font_settings';
const COLOR_STORAGE_KEY = 'app_financeiro_color_settings';
const STAY_CONNECTED_PREFIX = 'app_financeiro_stay_connected_';
const SESSION_VERIFIED_PREFIX = 'app_financeiro_2fa_session_';

function hexToRgba(hex, alpha) {
  const clean = String(hex || '#10b981').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function isLightHex(hex) {
  const clean = String(hex || '#000000').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function loadCachedFontSettings() {
  try {
    const raw = localStorage.getItem(FONT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_FONT_SETTINGS, ...parsed };
    }
  } catch (_) {}
  return { ...DEFAULT_FONT_SETTINGS };
}

function loadCachedColorSettings() {
  try {
    const raw = localStorage.getItem(COLOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_COLOR_SETTINGS, ...parsed };
    }
  } catch (_) {}
  return { ...DEFAULT_COLOR_SETTINGS };
}

function applyFontSettings(fontCfg) {
  const cfg = { ...DEFAULT_FONT_SETTINGS, ...(fontCfg || {}) };
  const root = document.documentElement;
  root.style.setProperty('--fs-titles', `${cfg.titles}px`);
  root.style.setProperty('--fs-body', `${cfg.body}px`);
  root.style.setProperty('--fs-buttons', `${cfg.buttons}px`);
  root.style.setProperty('--fs-inputs', `${cfg.inputs}px`);
  root.style.setProperty('--fs-numbers', `${cfg.numbers}px`);

  try {
    localStorage.setItem(FONT_STORAGE_KEY, JSON.stringify(cfg));
  } catch (_) {}

  const keys = ['titles', 'body', 'buttons', 'inputs', 'numbers'];
  keys.forEach((key) => {
    const slider = document.getElementById(`font-slider-${key}`);
    const badge = document.getElementById(`font-val-${key}`);
    const preview = document.getElementById(`font-preview-${key}`);
    if (slider) slider.value = cfg[key];
    if (badge) badge.textContent = `${cfg[key]}px`;
    if (preview) preview.style.fontSize = `${cfg[key]}px`;
  });
}

function applyColorSettings(colorCfg) {
  const cfg = { ...DEFAULT_COLOR_SETTINGS, ...(colorCfg || {}) };
  const root = document.documentElement;
  root.style.setProperty('--emerald', cfg.accent);
  root.style.setProperty('--emerald-soft', hexToRgba(cfg.accent, 0.16));
  root.style.setProperty('--border-focus', hexToRgba(cfg.accent, 0.5));
  root.style.setProperty('--btn-primary-text', cfg.btnText);
  root.style.setProperty('--bg-primary', cfg.bgPrimary);
  root.style.setProperty('--bg-secondary', cfg.bgSecondary);
  root.style.setProperty('--bg-card', cfg.bgCard);
  root.style.setProperty('--bg-card-hover', cfg.bgCard);
  root.style.setProperty('--bg-elevated', cfg.bgSecondary);
  root.style.setProperty('--bg-input', cfg.bgInput);
  root.style.setProperty('--text-primary', cfg.textPrimary);
  root.style.setProperty('--text-secondary', cfg.textSecondary);
  root.style.setProperty('--text-muted', cfg.textSecondary);

  const lightMode = isLightHex(cfg.bgCard);
  root.style.setProperty('--gear-icon-color', lightMode ? '#000000' : '#ffffff');
  root.style.setProperty('--border-subtle', lightMode ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.08)');

  try {
    localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(cfg));
  } catch (_) {}

  const colorKeys = ['accent', 'btnText', 'bgPrimary', 'bgSecondary', 'bgCard', 'bgInput', 'textPrimary', 'textSecondary'];
  colorKeys.forEach((key) => {
    const picker = document.getElementById(`color-picker-${key}`);
    const badge = document.getElementById(`color-val-${key}`);
    if (picker) picker.value = cfg[key];
    if (badge) badge.textContent = cfg[key];
  });
}

const CATEGORY_ICON_SVGS = {
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  coffee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
  car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13" r="1"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  grad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>'
};

const LEGACY_EMOJI_TO_ICON_KEY = {
  '\u{1F4E6}': 'box', '\u{1F3E0}': 'home', '\u{1F4A1}': 'bolt', '\u{1F6D2}': 'cart',
  '\u{1F354}': 'coffee', '\u{1F355}': 'coffee', '\u2615': 'coffee', '\u{1F697}': 'car',
  '\u26FD': 'car', '\u{1F68C}': 'car', '\u2708\uFE0F': 'plane', '\u2708': 'plane',
  '\u{1F389}': 'sparkles', '\u{1F3AE}': 'gamepad', '\u{1F48A}': 'heart', '\u{1F3E5}': 'heart',
  '\u{1F3CB}\uFE0F': 'heart', '\u{1F3CB}': 'heart', '\u{1F4DA}': 'book', '\u{1F393}': 'grad',
  '\u{1F455}': 'bag', '\u{1F487}': 'sparkles', '\u{1F4BB}': 'laptop', '\u{1F4F1}': 'phone',
  '\u{1F310}': 'globe', '\u{1F436}': 'heart', '\u{1F381}': 'gift', '\u{1F6E0}\uFE0F': 'wrench',
  '\u{1F6E0}': 'wrench', '\u{1F511}': 'key', '\u{1F4B3}': 'card', '\u{1F3E6}': 'bank',
  '\u{1F4C4}': 'file', '\u26A1': 'bolt', '\u{1F4A7}': 'droplet'
};

function resolveCategoryIconKey(iconOrEmoji) {
  if (!iconOrEmoji) return 'box';
  if (CATEGORY_ICON_SVGS[iconOrEmoji]) return iconOrEmoji;
  return LEGACY_EMOJI_TO_ICON_KEY[iconOrEmoji.trim()] || 'box';
}

function getCategoryIconSvg(iconOrEmoji) {
  return CATEGORY_ICON_SVGS[resolveCategoryIconKey(iconOrEmoji)] || CATEGORY_ICON_SVGS.box;
}

function stripEmojisFromText(str) {
  return String(str || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const DEFAULT_EXPENSE_CATEGORIES = [
  { id: 'cat-moradia', name: 'Moradia / Aluguel', emoji: 'home' },
  { id: 'cat-contas', name: 'Contas Fixas (Luz, Água, Net)', emoji: 'bolt' },
  { id: 'cat-alimentacao', name: 'Alimentação / Mercado', emoji: 'cart' },
  { id: 'cat-transporte', name: 'Transporte / Uber / Combustível', emoji: 'car' },
  { id: 'cat-lazer', name: 'Lazer / Saídas', emoji: 'sparkles' },
  { id: 'cat-saude', name: 'Saúde', emoji: 'heart' },
  { id: 'cat-outros', name: 'Outros', emoji: 'box' }
];

const AVAILABLE_CATEGORY_ICONS = Object.keys(CATEGORY_ICON_SVGS);

const getDefaultExpenseCategories = () => DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c }));

const getInitialSeedData = () => {
  return {
    incomes: [],
    cards: [],
    cardExpenses: [],
    pixExpenses: [],
    debts: [],
    vaultGoals: [],
    vaultMovements: [],
    recurringIncomes: [],
    expenseCategories: getDefaultExpenseCategories(),
    fontSettings: loadCachedFontSettings(),
    colorSettings: loadCachedColorSettings()
  };
};

// State
let state = getInitialSeedData();
let selectedMonth = currentMonthKey();
let pieMode = 'origin'; // 'origin' | 'category'
let activeUser = null;
let activeProfile = null;
let pendingAuthFlow = false;
let currentVerificationCode = '';
let forgotPasswordCodeVerified = false;
let editingCategoryId = null;
let selectedCategoryEmoji = 'box';

// Service de Autenticação e Firestore
const authService = new FinanceAuthAndStorageService(
  (user, profile) => {
    activeUser = user;
    activeProfile = profile;
    handleAuthChange(user, profile);
  },
  (remoteData) => {
    if (remoteData) {
      state = {
        incomes: remoteData.incomes || [],
        cards: remoteData.cards || [],
        cardExpenses: remoteData.cardExpenses || [],
        pixExpenses: remoteData.pixExpenses || [],
        debts: remoteData.debts || [],
        vaultGoals: remoteData.vaultGoals || [],
        vaultMovements: remoteData.vaultMovements || [],
        recurringIncomes: remoteData.recurringIncomes || [],
        expenseCategories:
          Array.isArray(remoteData.expenseCategories) && remoteData.expenseCategories.length > 0
            ? remoteData.expenseCategories
            : getDefaultExpenseCategories(),
        fontSettings: { ...DEFAULT_FONT_SETTINGS, ...(remoteData.fontSettings || loadCachedFontSettings()) },
        colorSettings: { ...DEFAULT_COLOR_SETTINGS, ...(remoteData.colorSettings || loadCachedColorSettings()) }
      };
      applyFontSettings(state.fontSettings);
      applyColorSettings(state.colorSettings);
      renderAll();
    }
  }
);

async function persistAndRender() {
  if (activeUser) {
    await authService.saveUserData(activeUser.uid, state);
  }
  renderAll();
}

// Formatters
const formatBRL = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const formatMonthLabel = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

const shiftMonth = (ym, delta) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

async function dispatchRealVerification(channel, destination, feedbackEl, mode = '2fa') {
  currentVerificationCode = String(Math.floor(100000 + Math.random() * 900000));
  if (feedbackEl) {
    feedbackEl.textContent = 'Enviando mensagem para o seu Gmail...';
    feedbackEl.style.color = 'var(--amber)';
  }

  try {
    const targetEmail =
      (destination && destination.includes('@') ? destination : '') ||
      (activeUser && activeUser.email) ||
      document.getElementById('login-email').value.trim() ||
      document.getElementById('reg-email').value.trim();

    if (!targetEmail) {
      throw new Error('Informe um e-mail Gmail válido.');
    }

    const res = await authService.dispatchCodeViaGmail(targetEmail, currentVerificationCode, mode);
    if (feedbackEl) {
      if (res.method === 'already_verified') {
        feedbackEl.textContent = `A verificação já foi confirmada no seu Gmail (${targetEmail})! Toque em "Confirmar Verificação" abaixo para continuar.`;
      } else if (res.method === 'firebase_reset_link') {
        feedbackEl.textContent = `A mensagem foi enviada para ${targetEmail} e deve ser confirmada no seu Gmail (verifique também a pasta Spam).`;
      } else {
        feedbackEl.textContent = `A mensagem foi enviada para ${targetEmail} e deve ser confirmada no seu Gmail. Após confirmar no Gmail, toque em "Confirmar Verificação".`;
      }
      feedbackEl.style.color = 'var(--emerald)';
    }
    return res;
  } catch (err) {
    if (feedbackEl) {
      feedbackEl.textContent = err.message || 'Erro ao enviar mensagem para o Gmail.';
      feedbackEl.style.color = 'var(--coral)';
    }
    return null;
  }
}

function showAuthStep(stepName) {
  const tabsBar = document.getElementById('auth-tabs-bar');
  const formLogin = document.getElementById('form-auth-login');
  const formReg = document.getElementById('form-auth-register');
  const step2fa = document.getElementById('auth-step-2fa');
  const stepStay = document.getElementById('auth-step-stay');
  const stepForgot = document.getElementById('auth-step-forgot');
  const subtitle = document.getElementById('auth-subtitle');

  if (tabsBar) tabsBar.style.display = stepName === 'login' || stepName === 'register' ? 'grid' : 'none';
  if (formLogin) formLogin.style.display = stepName === 'login' ? 'flex' : 'none';
  if (formReg) formReg.style.display = stepName === 'register' ? 'flex' : 'none';
  if (step2fa) step2fa.style.display = stepName === '2fa' ? 'flex' : 'none';
  if (stepStay) stepStay.style.display = stepName === 'stay' ? 'flex' : 'none';
  if (stepForgot) stepForgot.style.display = stepName === 'forgot' ? 'flex' : 'none';

  if (subtitle) {
    if (stepName === 'login') subtitle.textContent = 'Entre na sua conta para acessar seu painel';
    else if (stepName === 'register') subtitle.textContent = 'Preencha seus dados e WhatsApp para criar sua conta';
    else if (stepName === '2fa') subtitle.textContent = 'Segunda verificação de segurança';
    else if (stepName === 'stay') subtitle.textContent = 'Preferência de conexão neste dispositivo';
    else if (stepName === 'forgot') subtitle.textContent = 'Recuperação de senha no Gmail';
  }
}

function getDisplayUserName(user, profile) {
  return (profile && profile.name) || (user && user.displayName) || 'Usuário';
}

function unlockAuthenticatedApp(user, profile) {
  const overlay = document.getElementById('auth-overlay');
  const firebaseStatusDot = document.getElementById('firebase-status-dot');
  const firebaseStatusText = document.getElementById('firebase-status-text');

  overlay.classList.add('hidden');
  const displayName = getDisplayUserName(user, profile);

  if (firebaseStatusDot) firebaseStatusDot.classList.add('connected');
  if (firebaseStatusText) firebaseStatusText.textContent = displayName;

  state = authService.loadUserData(user.uid, getInitialSeedData());
  state.fontSettings = { ...DEFAULT_FONT_SETTINGS, ...(state.fontSettings || loadCachedFontSettings()) };
  state.colorSettings = { ...DEFAULT_COLOR_SETTINGS, ...(state.colorSettings || loadCachedColorSettings()) };
  applyFontSettings(state.fontSettings);
  applyColorSettings(state.colorSettings);
  renderAll();
}

function handleAuthChange(user, profile) {
  const overlay = document.getElementById('auth-overlay');
  const firebaseStatusDot = document.getElementById('firebase-status-dot');
  const firebaseStatusText = document.getElementById('firebase-status-text');

  if (user) {
    if (pendingAuthFlow) return;

    const stayPref = localStorage.getItem(`${STAY_CONNECTED_PREFIX}${user.uid}`);
    const sessionVerified = sessionStorage.getItem(`${SESSION_VERIFIED_PREFIX}${user.uid}`) === 'true';

    if (stayPref === 'true' || sessionVerified) {
      unlockAuthenticatedApp(user, profile);
    } else {
      overlay.classList.remove('hidden');
      const fb = document.getElementById('auth-2fa-feedback');
      if (fb) {
        fb.textContent = `A mensagem foi enviada para ${user.email || 'seu Gmail'} e deve ser confirmada no seu Gmail.`;
        fb.style.color = 'var(--emerald)';
      }
      showAuthStep('2fa');
    }
  } else {
    overlay.classList.remove('hidden');
    showAuthStep('login');
    if (firebaseStatusDot) firebaseStatusDot.classList.remove('connected');
    if (firebaseStatusText) firebaseStatusText.textContent = 'Não autenticado';
  }
}

// Verifica se um dia de vencimento no mês selecionado está atrasado ou próximo (<= 5 dias)
function checkDueStatus(dueDay, ym, isResolved) {
  if (isResolved) return { isNearOrOverdue: false, isOverdue: false, label: 'Quitado no mês' };
  const day = Number(dueDay) || 10;
  const now = new Date();
  const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const todayDay = now.getDate();

  if (ym < curYm) {
    return { isNearOrOverdue: true, isOverdue: true, daysDiff: -1, label: `Atrasado (Venc. dia ${String(day).padStart(2, '0')})` };
  }
  if (ym > curYm) {
    return { isNearOrOverdue: false, isOverdue: false, daysDiff: 30, label: `Vence dia ${String(day).padStart(2, '0')}` };
  }
  const diff = day - todayDay;
  if (diff < 0) {
    return { isNearOrOverdue: true, isOverdue: true, daysDiff: diff, label: `Atrasado há ${Math.abs(diff)} dia(s) (Dia ${String(day).padStart(2, '0')})` };
  }
  if (diff === 0) {
    return { isNearOrOverdue: true, isOverdue: true, daysDiff: 0, label: `Vence HOJE (Dia ${String(day).padStart(2, '0')})` };
  }
  if (diff <= 5) {
    return { isNearOrOverdue: true, isOverdue: false, daysDiff: diff, label: `Vence em ${diff} dia(s) (Dia ${String(day).padStart(2, '0')})` };
  }
  return { isNearOrOverdue: false, isOverdue: false, daysDiff: diff, label: `Dia ${String(day).padStart(2, '0')}` };
}

// ===== Salário Recorrente =====
// Calcula o N-ésimo dia útil (seg–sex) do mês. Não considera feriados.
function nthBusinessDay(ym, n) {
  const [y, m] = ym.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  let count = 0;
  for (let d = 1; d <= lastDay; d++) {
    const wd = new Date(y, m - 1, d).getDay();
    if (wd !== 0 && wd !== 6) {
      count++;
      if (count === n) return d;
    }
  }
  return lastDay;
}

function recurringDateFor(rec, ym) {
  const [y, m] = ym.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const day = rec.ruleType === 'businessDay'
    ? nthBusinessDay(ym, Number(rec.day) || 5)
    : Math.min(Number(rec.day) || 1, lastDay);
  return `${ym}-${String(day).padStart(2, '0')}`;
}

function ruleLabel(rec) {
  return rec.ruleType === 'businessDay' ? `Todo ${rec.day}º dia útil` : `Todo dia ${rec.day}`;
}

// Gera as entradas do mês a partir das recorrências (não remove nada sozinho:
// ajustes e pulos são sempre feitos manualmente pelo usuário)
function getRecurringIncomesFor(ym) {
  const list = Array.isArray(state.recurringIncomes) ? state.recurringIncomes : [];
  return list
    .filter((r) => !r.startMonth || ym >= r.startMonth)
    .filter((r) => !r.endMonth || ym <= r.endMonth)
    .map((r) => {
      const overrides = r.overrides || {};
      const skipped = Array.isArray(r.skippedMonths) && r.skippedMonths.includes(ym);
      const hasOverride = Object.prototype.hasOwnProperty.call(overrides, ym);
      const amount = skipped ? 0 : hasOverride ? Number(overrides[ym]) : Number(r.amount);
      return {
        id: `rec-${r.id}-${ym}`,
        recurringId: r.id,
        description: r.description,
        category: r.category || 'Salário',
        date: recurringDateFor(r, ym),
        month: ym,
        amount,
        baseAmount: Number(r.amount),
        isRecurring: true,
        skipped,
        adjusted: hasOverride && !skipped,
        rule: ruleLabel(r)
      };
    });
}

function getMonthSummary(ym) {
  const incomes = [
    ...getRecurringIncomesFor(ym),
    ...state.incomes.filter((i) => i.month === ym)
  ];
  const pixExpenses = state.pixExpenses.filter((p) => p.month === ym);
  const cardExpenses = state.cardExpenses.filter((c) => c.month === ym);
  const cardCreditExpenses = cardExpenses.filter((c) => c.mode !== 'debit');
  const cardDebitExpenses = cardExpenses.filter((c) => c.mode === 'debit');

  // Movimentações de depósito nas Caixinhas (Cofrinho) confirmadas pelo usuário neste mês
  const vaultMovementsMonth = (state.vaultMovements || []).filter((m) => {
    const mMonth = m.month || (m.date ? m.date.slice(0, 7) : '');
    return mMonth === ym;
  });
  const vaultDepositsMonth = vaultMovementsMonth.filter((m) => m.type === 'deposit');
  const totalVaultMonth = vaultDepositsMonth.reduce((acc, m) => acc + Number(m.amount || 0), 0);

  // Auto preenchimento mensal de dívidas ativas:
  // Se a dívida dura N meses (ex: 10 meses a partir do mês X),
  // ela aparece em todo mês do intervalo até ser quitada 100% ou excluída.
  const activeDebts = state.debts.filter((d) => {
    const remaining = Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0));
    if (remaining <= 0 || d.status === 'Quitada') return false;

    if (d.startMonth) {
      if (ym < d.startMonth) return false;
      if (d.totalMonths && Number(d.totalMonths) > 0) {
        const [sy, sm] = d.startMonth.split('-').map(Number);
        const [cy, cm] = ym.split('-').map(Number);
        const diffMonths = (cy - sy) * 12 + (cm - sm);
        if (diffMonths >= Number(d.totalMonths)) return false;
      }
    }
    return d.includeInCycle !== false;
  });

  const totalIncome = incomes.reduce((acc, i) => acc + Number(i.amount || 0), 0);
  const totalPixOnly = pixExpenses.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const totalCardDebit = cardDebitExpenses.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  // Gastos fora da fatura de crédito: Pix/Dinheiro + Cartão na função Débito
  const totalPix = totalPixOnly + totalCardDebit;
  const totalCards = cardCreditExpenses.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const totalDebtMonth = activeDebts.reduce((acc, d) => acc + Number(d.monthlyInstallment || 0), 0);

  // O valor depositado no Cofrinho no mês (após confirmação do usuário) é descontado do valor bruto
  const totalExpenses = totalPix + totalCards + totalDebtMonth + totalVaultMonth;
  const freeBalance = totalIncome - totalExpenses;

  return {
    incomes,
    pixExpenses,
    cardExpenses,
    cardCreditExpenses,
    cardDebitExpenses,
    vaultDepositsMonth,
    activeDebts,
    totalIncome,
    totalPix,
    totalPixOnly,
    totalCardDebit,
    totalCards,
    totalDebtMonth,
    totalVaultMonth,
    totalExpenses,
    freeBalance
  };
}

// Build Pie Slices where Total Income = 100% of the Pie Chart (or Total Expenses if Income is exceeded)
function buildPieData(summary) {
  const { totalIncome, totalPix, totalCards, totalDebtMonth, totalVaultMonth, totalExpenses, freeBalance, pixExpenses, cardExpenses, activeDebts } = summary;
  const maxRef = Math.max(totalIncome, totalExpenses, 1);

  if (pieMode === 'origin') {
    const slices = [
      { label: 'Gastos Fora de Cartão (Pix / Dinheiro / Débito)', value: totalPix, color: '#0ea5e9', type: 'expense' },
      { label: 'Faturas de Cartões (Crédito)', value: totalCards, color: '#f59e0b', type: 'expense' },
      { label: 'Dívidas / Parcelas do Mês', value: totalDebtMonth, color: '#f43f5e', type: 'expense' },
      { label: 'Guardado nas Caixinhas (Cofrinho)', value: totalVaultMonth, color: '#14b8a6', type: 'saving' }
    ].filter((s) => s.value > 0);

    if (freeBalance > 0) {
      slices.push({
        label: 'Lucro Livre (Disponível)',
        value: freeBalance,
        color: '#10b981',
        type: 'profit'
      });
    }

    return { maxRef, slices };
  } else {
    // Group by category
    const catMap = {};
    const palette = ['#0ea5e9', '#f59e0b', '#f97316', '#14b8a6', '#eab308', '#ec4899', '#3b82f6'];

    pixExpenses.forEach((p) => {
      catMap[p.category] = (catMap[p.category] || 0) + Number(p.amount || 0);
    });
    cardExpenses.forEach((c) => {
      catMap[c.category] = (catMap[c.category] || 0) + Number(c.amount || 0);
    });
    if (totalDebtMonth > 0) {
      catMap['Dívidas / Acordos'] = (catMap['Dívidas / Acordos'] || 0) + totalDebtMonth;
    }
    if (totalVaultMonth > 0) {
      catMap['Cofrinho / Caixinhas'] = (catMap['Cofrinho / Caixinhas'] || 0) + totalVaultMonth;
    }

    const slices = Object.entries(catMap)
      .filter(([, val]) => val > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, val], idx) => ({
        label: cat,
        value: val,
        color: cat === 'Dívidas / Acordos' ? '#f43f5e' : cat === 'Cofrinho / Caixinhas' ? '#14b8a6' : palette[idx % palette.length],
        type: 'expense'
      }));

    if (freeBalance > 0) {
      slices.push({
        label: 'Lucro Livre (Disponível)',
        value: freeBalance,
        color: '#10b981',
        type: 'profit'
      });
    }

    return { maxRef, slices };
  }
}

// SVG Pie / Donut Path Helper
function renderPieSVG(summary) {
  const svg = document.getElementById('cycle-pie-svg');
  const legendContainer = document.getElementById('cycle-pie-legend');
  const centerLabel = document.getElementById('pie-center-label');
  const centerValue = document.getElementById('pie-center-value');
  const centerSub = document.getElementById('pie-center-sub');
  const deficitBanner = document.getElementById('deficit-banner');

  const { totalIncome, totalExpenses, freeBalance } = summary;
  const { maxRef, slices } = buildPieData(summary);

  // Show/hide deficit alert
  if (totalExpenses > totalIncome && totalIncome > 0) {
    deficitBanner.style.display = 'flex';
    deficitBanner.innerHTML = `
      <strong>Atenção:</strong> Seus gastos deste mês (${formatBRL(totalExpenses)}) ultrapassaram suas entradas (${formatBRL(totalIncome)}) em <strong>${formatBRL(totalExpenses - totalIncome)}</strong>.
    `;
  } else {
    deficitBanner.style.display = 'none';
  }

  // Default center text: shows Total Income (the maximum scale of the chart) and remaining profit
  const setDefaultCenter = () => {
    centerLabel.textContent = 'Entradas (Teto 100%)';
    centerValue.textContent = formatBRL(totalIncome);
    if (totalIncome === 0 && totalExpenses === 0) {
      centerSub.textContent = 'Sem lançamentos';
      centerSub.style.color = 'var(--text-muted)';
    } else if (freeBalance >= 0) {
      const pctFree = totalIncome > 0 ? Math.round((freeBalance / totalIncome) * 100) : 0;
      centerSub.textContent = `Livre: ${formatBRL(freeBalance)} (${pctFree}%)`;
      centerSub.style.color = 'var(--emerald)';
    } else {
      centerSub.textContent = `Déficit: ${formatBRL(freeBalance)}`;
      centerSub.style.color = 'var(--coral)';
    }
  };

  setDefaultCenter();

  if (slices.length === 0) {
    svg.innerHTML = `
      <circle cx="100" cy="100" r="76" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="28"></circle>
    `;
    legendContainer.innerHTML = `<div class="empty-state">Adicione suas entradas e gastos para visualizar o ciclo completo no gráfico de pizza.</div>`;
    return;
  }

  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPct = 0;

  svg.innerHTML = '';

  slices.forEach((slice, index) => {
    const pct = slice.value / maxRef;
    const strokeDasharray = `${Math.max(pct * circumference - 2, 1)} ${circumference}`;
    const strokeDashoffset = -accumulatedPct * circumference;
    accumulatedPct += pct;

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '100');
    circle.setAttribute('cy', '100');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', slice.color);
    circle.setAttribute('stroke-width', '30');
    circle.setAttribute('stroke-dasharray', strokeDasharray);
    circle.setAttribute('stroke-dashoffset', String(strokeDashoffset));
    circle.setAttribute('class', 'pie-slice');

    const pctOfIncome = totalIncome > 0 ? ((slice.value / totalIncome) * 100).toFixed(1) : ((slice.value / maxRef) * 100).toFixed(1);

    circle.addEventListener('mouseenter', () => {
      centerLabel.textContent = slice.label;
      centerValue.textContent = formatBRL(slice.value);
      centerSub.textContent = `${pctOfIncome}% do seu ganho`;
      centerSub.style.color = slice.color;
    });

    circle.addEventListener('mouseleave', () => {
      setDefaultCenter();
    });

    svg.appendChild(circle);
  });

  // Render Legend
  legendContainer.innerHTML = slices
    .map((slice) => {
      const pctOfIncome = totalIncome > 0 ? Math.min(100, (slice.value / totalIncome) * 100) : (slice.value / maxRef) * 100;
      const pctLabel = totalIncome > 0 ? ((slice.value / totalIncome) * 100).toFixed(1) : ((slice.value / maxRef) * 100).toFixed(1);
      return `
        <div class="legend-item">
          <div class="legend-row">
            <div class="legend-name">
              <span class="legend-swatch" style="background-color: ${slice.color}"></span>
              <span>${slice.label}</span>
            </div>
            <div class="legend-values">
              <span>${formatBRL(slice.value)}</span>
              <span class="legend-pct">${pctLabel}%</span>
            </div>
          </div>
          <div class="legend-bar-track">
            <div class="legend-bar-fill" style="width: ${pctOfIncome}%; background-color: ${slice.color}"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

let showAllScheduleItems = false;
let currentScheduleSlide = 0;

function scrollToScheduleSlide(index) {
  const grid = document.getElementById('due-schedule-grid');
  if (!grid || showAllScheduleItems) return;
  const cards = Array.from(grid.querySelectorAll('.schedule-kpi-card'));
  if (cards.length === 0) return;
  const targetIndex = ((index % cards.length) + cards.length) % cards.length;
  currentScheduleSlide = targetIndex;
  const targetCard = cards[targetIndex];
  const scrollLeft = targetCard.offsetLeft - grid.offsetLeft;
  grid.scrollTo({ left: scrollLeft, behavior: 'smooth' });
  document.querySelectorAll('#schedule-carousel-dots .schedule-carousel-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx === targetIndex);
  });
}

const CUSTOM_TOPIC_SVGS = {
  overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 1 10 10h-8a2 2 0 0 1-2-2V2z"/><path d="M21.17 15.89A10 10 0 1 1 8.11 2.83"/><circle cx="12" cy="12" r="3"/></svg>`,
  cards: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><line x1="2" y1="9" x2="22" y2="9"/><rect x="5.5" y="12.5" width="4" height="3" rx="0.8"/><line x1="13" y1="15" x2="18.5" y2="15"/></svg>`,
  incomes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="14" rx="2.5"/><circle cx="12" cy="13" r="3"/><path d="M12 2v4"/><path d="M9.5 3.5L12 1l2.5 2.5"/></svg>`,
  pix: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 13.5h7.5L10.5 22 20 10.5h-7.5L13 2z"/><path d="M17 17l4 4"/><path d="M21 17v4h-4"/></svg>`,
  debts: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/><line x1="9" y1="11" x2="13" y2="11"/></svg>`,
  vault: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><line x1="9" y1="2.5" x2="15" y2="2.5"/><line x1="12" y1="10.5" x2="12" y2="14.5"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>`
};

const SECTION_META_MAP = {
  'overview-view': { title: 'Ciclo', iconClass: 'nav-icon-overview', svg: CUSTOM_TOPIC_SVGS.overview },
  'cards-view': { title: 'Cartões', iconClass: 'nav-icon-cards', svg: CUSTOM_TOPIC_SVGS.cards },
  'incomes-view': { title: 'Entradas', iconClass: 'nav-icon-incomes', svg: CUSTOM_TOPIC_SVGS.incomes },
  'pix-view': { title: 'Saídas', iconClass: 'nav-icon-pix', svg: CUSTOM_TOPIC_SVGS.pix },
  'debts-view': { title: 'Dívidas', iconClass: 'nav-icon-debts', svg: CUSTOM_TOPIC_SVGS.debts },
  'vault-view': { title: 'Cofrinhos', iconClass: 'nav-icon-vault', svg: CUSTOM_TOPIC_SVGS.vault },
  'settings-view': { title: 'Configurações', iconClass: 'nav-icon-overview', svg: CUSTOM_TOPIC_SVGS.settings }
};

let decisionModalResolver = null;
let decisionModalTimer = null;

function openDecisionModal({
  title = 'Confirmar Decisão',
  message = 'Tem certeza de que deseja continuar?',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'warning', // 'danger' | 'warning' | 'primary'
  inputLabel = null,
  inputDefault = ''
} = {}) {
  return new Promise((resolve) => {
    const backdrop = document.getElementById('decision-confirm-backdrop');
    const titleEl = document.getElementById('decision-modal-title');
    const msgEl = document.getElementById('decision-modal-message');
    const iconEl = document.getElementById('decision-modal-icon');
    const confirmBtn = document.getElementById('decision-modal-confirm-btn');
    const cancelBtn = document.getElementById('decision-modal-cancel-btn');
    const inputGroup = document.getElementById('decision-modal-input-group');
    const inputLabelEl = document.getElementById('decision-modal-input-label');
    const inputEl = document.getElementById('decision-modal-input');

    if (!backdrop || !confirmBtn || !cancelBtn) {
      resolve({ confirmed: true, value: inputDefault });
      return;
    }

    if (decisionModalTimer) {
      clearTimeout(decisionModalTimer);
      decisionModalTimer = null;
    }

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    if (confirmBtn) {
      confirmBtn.textContent = confirmText;
      confirmBtn.className = `btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`;
    }
    if (cancelBtn) {
      cancelBtn.textContent = cancelText;
    }
    if (iconEl) {
      iconEl.className = `decision-modal-icon ${variant}`;
      if (variant === 'danger') {
        iconEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
      } else if (variant === 'primary') {
        iconEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`;
      } else {
        iconEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      }
    }

    if (inputGroup && inputEl) {
      if (inputLabel) {
        inputGroup.style.display = 'flex';
        if (inputLabelEl) inputLabelEl.textContent = inputLabel;
        inputEl.value = inputDefault != null ? String(inputDefault) : '';
      } else {
        inputGroup.style.display = 'none';
        inputEl.value = '';
      }
    }

    decisionModalResolver = (confirmed) => {
      const val = inputEl ? inputEl.value : '';
      decisionModalResolver = null;
      backdrop.classList.add('closing');
      backdrop.setAttribute('aria-hidden', 'true');
      decisionModalTimer = setTimeout(() => {
        backdrop.classList.remove('open', 'closing');
        decisionModalTimer = null;
      }, 220);
      resolve({ confirmed, value: val });
    };

    backdrop.classList.remove('closing');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');

    setTimeout(() => {
      if (inputLabel && inputEl) {
        inputEl.focus();
        inputEl.select();
      } else {
        confirmBtn.focus();
      }
    }, 60);
  });
}

// Renderiza os containers em "Exibir Saídas" em formato de carrossel (4 itens) por padrão,
// com possibilidade de expandir todos os itens pelo botão
function renderDueScheduleCards(summary) {
  const grid = document.getElementById('due-schedule-grid');
  const countBadge = document.getElementById('schedule-count-badge');
  const toggleBtn = document.getElementById('toggle-schedule-all-btn');
  const carouselNav = document.getElementById('schedule-carousel-nav');
  const carouselDots = document.getElementById('schedule-carousel-dots');
  if (!grid) return;

  const items = [];

  // 1. Faturas de Cartões (usa o dia de pagamento/vencimento da fatura)
  state.cards.forEach((card) => {
    const creditItems = summary.cardExpenses.filter((ce) => ce.cardId === card.id && ce.mode !== 'debit');
    const debitItems = summary.cardExpenses.filter((ce) => ce.cardId === card.id && ce.mode === 'debit');
    const invoiceAmount = creditItems.reduce((acc, i) => acc + Number(i.amount || 0), 0);
    const debitAmount = debitItems.reduce((acc, i) => acc + Number(i.amount || 0), 0);
    const dueDay = Number(card.dueDay) || 12;
    const isPaid = Array.isArray(card.paidMonths) && card.paidMonths.includes(selectedMonth);
    const status = checkDueStatus(dueDay, selectedMonth, isPaid || invoiceAmount <= 0);

    items.push({
      id: `sched-card-${card.id}`,
      day: dueDay,
      dateText: `Vencimento: Dia ${String(dueDay).padStart(2, '0')}`,
      typeLabel: 'Fatura de Cartão',
      icon: CUSTOM_TOPIC_SVGS.cards,
      iconClass: 'cards',
      title: card.name,
      amount: invoiceAmount,
      extraSub:
        invoiceAmount <= 0
          ? debitAmount > 0
            ? `Sem fatura crédito • Débito: ${formatBRL(debitAmount)}`
            : 'Fatura zerada neste mês'
          : isPaid
            ? '✓ Fatura marcada como Paga'
            : status.label,
      isUrgent: status.isNearOrOverdue && invoiceAmount > 0 && !isPaid,
      isPaid: isPaid || invoiceAmount <= 0,
      targetTab: 'cards-view',
      actionLabel: 'Abrir Cartões'
    });
  });

  // 2. Dívidas e Acordos ativos no mês (usa o dia de vencimento da parcela)
  summary.activeDebts.forEach((d) => {
    const dueDay = Number(d.dueDay) || 10;
    const paidMonthsList = Array.isArray(d.paidMonths) ? d.paidMonths : [];
    const isPaid = paidMonthsList.includes(selectedMonth);
    const status = checkDueStatus(dueDay, selectedMonth, isPaid);
    const remaining = Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0));

    items.push({
      id: `sched-debt-${d.id}`,
      day: dueDay,
      dateText: `Vencimento: Dia ${String(dueDay).padStart(2, '0')}`,
      typeLabel: 'Dívida',
      icon: CUSTOM_TOPIC_SVGS.debts,
      iconClass: 'debt',
      title: d.creditor,
      amount: Number(d.monthlyInstallment || 0),
      extraSub: isPaid
        ? `✓ Parcela paga • Resta ${formatBRL(remaining)}`
        : `${status.label} • Resta ${formatBRL(remaining)}`,
      isUrgent: status.isNearOrOverdue && !isPaid,
      isPaid,
      targetTab: 'debts-view',
      actionLabel: isPaid ? 'Ver Dívida' : 'Pagar / Ver'
    });
  });

  // 3. Caixinhas do Cofrinho (usa o dia limite mensal de depósito)
  const goals = Array.isArray(state.vaultGoals) ? state.vaultGoals : [];
  goals.forEach((g) => {
    const minMonthly = Number(g.minMonthly || 0);
    const dueDay = Number(g.dueDay) || 10;
    const depositedInMonth = summary.vaultDepositsMonth
      .filter((m) => m.goalId === g.id)
      .reduce((acc, m) => acc + Number(m.amount || 0), 0);
    const isFulfilled = minMonthly > 0 ? depositedInMonth >= minMonthly : depositedInMonth > 0;
    const status = checkDueStatus(dueDay, selectedMonth, isFulfilled);
    const missing = Math.max(0, minMonthly - depositedInMonth);

    items.push({
      id: `sched-vault-${g.id}`,
      day: dueDay,
      dateText: `Data Limite: Dia ${String(dueDay).padStart(2, '0')}`,
      typeLabel: 'Caixinha / Cofrinhos',
      icon: CUSTOM_TOPIC_SVGS.vault,
      iconClass: 'income',
      title: g.name,
      amount: minMonthly > 0 ? minMonthly : depositedInMonth,
      extraSub: isFulfilled
        ? `✓ Guardado no mês: ${formatBRL(depositedInMonth)}`
        : `${status.label} • Falta ${formatBRL(missing)}`,
      isUrgent: status.isNearOrOverdue && !isFulfilled,
      isPaid: isFulfilled,
      targetTab: 'vault-view',
      actionLabel: isFulfilled ? 'Ver Caixinha' : 'Guardar no Mês'
    });
  });

  // 4. Gastos / Saídas no Pix, Dinheiro e Cartão Débito do mês (ordenados pelo dia do pagamento)
  summary.pixExpenses.forEach((p) => {
    const day = p.date ? parseInt(p.date.split('-')[2], 10) || 1 : 1;
    const fmtDate = p.date ? p.date.split('-').reverse().join('/') : `Dia ${String(day).padStart(2, '0')}`;
    items.push({
      id: `sched-pix-${p.id}`,
      day,
      dateText: `Data: ${fmtDate}`,
      typeLabel: `Saída (${p.category || 'Gasto'})`,
      icon: CUSTOM_TOPIC_SVGS.pix,
      iconClass: 'pix',
      title: p.description,
      amount: Number(p.amount || 0),
      extraSub: p.recipient ? `Meio/Dest.: ${p.recipient}` : 'Pago à vista fora de cartão',
      isUrgent: false,
      isPaid: true,
      targetTab: 'pix-view',
      actionLabel: 'Ver Saídas'
    });
  });

  summary.cardDebitExpenses.forEach((cd) => {
    const card = state.cards.find((c) => c.id === cd.cardId);
    const day = cd.date ? parseInt(cd.date.split('-')[2], 10) || 1 : 1;
    const fmtDate = cd.date ? cd.date.split('-').reverse().join('/') : `Dia ${String(day).padStart(2, '0')}`;
    items.push({
      id: `sched-debit-${cd.id}`,
      day,
      dateText: `Data: ${fmtDate}`,
      typeLabel: `Cartão Débito (${card ? card.name : 'Cartão'})`,
      icon: CUSTOM_TOPIC_SVGS.cards,
      iconClass: 'pix',
      title: cd.description,
      amount: Number(cd.amount || 0),
      extraSub: `Categoria: ${cd.category || 'Outros'} • Débito à vista`,
      isUrgent: false,
      isPaid: true,
      targetTab: 'cards-view',
      actionLabel: 'Ver no Cartão'
    });
  });

  // Ordena por data prevista de pagamento (dia do mês crescente: dia 1 -> dia 31),
  // mantendo urgentes no topo em caso de empate no mesmo dia
  items.sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
    return 0;
  });

  const visibleItems = items;

  grid.classList.toggle('schedule-carousel-mode', !showAllScheduleItems);
  grid.classList.toggle('schedule-expanded-mode', showAllScheduleItems);

  if (countBadge) {
    const urgentCount = items.filter((i) => i.isUrgent).length;
    const simultaneousCount = Math.min(4, items.length);
    countBadge.textContent = showAllScheduleItems
      ? urgentCount > 0
        ? `Exibindo todos (${items.length}) • ${urgentCount} em alerta !`
        : `Exibindo todos (${items.length} itens)`
      : urgentCount > 0
        ? `${simultaneousCount} visíveis de ${items.length} • ${urgentCount} em alerta !`
        : `${simultaneousCount} visíveis de ${items.length} item(ns)`;
    countBadge.style.color = urgentCount > 0 ? '#fecdd3' : '';
    countBadge.style.backgroundColor = urgentCount > 0 ? 'rgba(244, 63, 94, 0.28)' : '';
  }

  if (toggleBtn) {
    if (showAllScheduleItems) {
      toggleBtn.textContent = 'Voltar para carrossel';
    } else if (items.length > 4) {
      toggleBtn.textContent = `Exibir todos os itens (${items.length})`;
    } else {
      toggleBtn.textContent = 'Exibir todos os itens';
    }
  }

  if (carouselNav) {
    carouselNav.classList.toggle('hidden', showAllScheduleItems || visibleItems.length <= 1);
  }

  if (items.length === 0) {
    if (carouselDots) carouselDots.classList.add('hidden');
    grid.innerHTML = `
      <div class="kpi-card schedule-empty-card" style="grid-column: 1 / -1">
        <div class="kpi-top">
          <span>Nenhuma saída registrada neste mês</span>
          <div class="kpi-icon net">${CUSTOM_TOPIC_SVGS.overview}</div>
        </div>
        <div class="kpi-sub">
          <span>Assim que você registrar cartões, dívidas, cofrinhos ou saídas, os itens aparecerão aqui.</span>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = visibleItems
    .map(
      (item, idx) => `
      <div class="kpi-card schedule-kpi-card ${item.isUrgent ? 'schedule-kpi-urgent' : ''}" data-schedule-idx="${idx}">
        <div class="kpi-top">
          <span class="schedule-card-type">
            ${item.isUrgent ? '<span class="due-exclamation-badge" title="Próximo do vencimento ou em atraso!">!</span>' : ''}
            ${stripEmojisFromText(item.typeLabel)}
          </span>
          <div class="kpi-icon ${item.isUrgent ? 'urgent' : item.iconClass}">${item.icon}</div>
        </div>
        <div class="schedule-card-title" title="${item.title}">${item.title}</div>
        <div class="kpi-value ${item.isUrgent ? 'schedule-value-urgent' : ''}">${formatBRL(item.amount)}</div>
        <div class="schedule-card-date ${item.isUrgent ? 'schedule-date-urgent' : ''}">
          <svg class="inline-ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>${item.dateText}</span>
        </div>
        <div class="kpi-sub schedule-card-footer">
          <span>${item.extraSub}</span>
          <button type="button" class="btn ${item.isUrgent ? 'btn-danger' : 'btn-secondary'} btn-sm" data-goto="${item.targetTab}">
            ${item.actionLabel}
          </button>
        </div>
      </div>
    `
    )
    .join('');

  if (carouselDots) {
    if (showAllScheduleItems || visibleItems.length <= 1) {
      carouselDots.classList.add('hidden');
      carouselDots.innerHTML = '';
    } else {
      carouselDots.classList.remove('hidden');
      if (currentScheduleSlide >= visibleItems.length) currentScheduleSlide = 0;
      carouselDots.innerHTML = visibleItems
        .map(
          (_, idx) =>
            `<button type="button" class="schedule-carousel-dot ${idx === currentScheduleSlide ? 'active' : ''}" data-schedule-dot="${idx}" aria-label="Ir para item ${idx + 1}"></button>`
        )
        .join('');
      carouselDots.querySelectorAll('[data-schedule-dot]').forEach((dot) => {
        dot.addEventListener('click', () => {
          scrollToScheduleSlide(parseInt(dot.getAttribute('data-schedule-dot'), 10) || 0);
        });
      });
    }
  }
}

let cycleBoxTransitionTimer = null;

// Alterna as "Top Tabs" em Ciclo do Dinheiro com transição suave (fade out / fade in)
function selectCycleTab(tabId) {
  const targetPanel = document.getElementById(tabId);
  if (!targetPanel) return;

  document.querySelectorAll('.cycle-top-tab').forEach((btn) => {
    const isSelected = btn.getAttribute('data-cycle-tab') === tabId;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-selected', String(isSelected));
    if (isSelected) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  const currentActivePanel = document.querySelector('#overview-view .overview-topic-box.active');
  if (currentActivePanel === targetPanel) return;

  if (cycleBoxTransitionTimer) {
    clearTimeout(cycleBoxTransitionTimer);
    cycleBoxTransitionTimer = null;
  }

  const showTargetPanel = () => {
    document.querySelectorAll('#overview-view .overview-topic-box').forEach((panel) => {
      panel.classList.remove('active', 'box-fading-out', 'box-fading-in');
    });
    targetPanel.classList.add('active', 'box-fading-in');
    cycleBoxTransitionTimer = setTimeout(() => {
      targetPanel.classList.remove('box-fading-in');
      cycleBoxTransitionTimer = null;
    }, 230);
  };

  if (currentActivePanel) {
    currentActivePanel.classList.remove('box-fading-in');
    currentActivePanel.classList.add('box-fading-out');
    cycleBoxTransitionTimer = setTimeout(showTargetPanel, 150);
  } else {
    showTargetPanel();
  }
}

let kpiDropdownData = {
  income: [],
  expenses: [],
  cards: [],
  net: []
};

function escapeHtmlSafe(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderKpiDropdownLists(summary) {
  const {
    totalIncome,
    totalPix,
    totalCards,
    totalDebtMonth,
    totalVaultMonth,
    freeBalance,
    incomes,
    pixExpenses,
    cardDebitExpenses,
    cardCreditExpenses,
    activeDebts,
    vaultDepositsMonth
  } = summary;

  const incomeItems = incomes
    .filter((i) => !i.skipped)
    .map((i) => ({
      name: i.description || 'Entrada',
      value: formatBRL(Number(i.amount || 0)),
      rawValue: Number(i.amount || 0),
      valClass: 'positive'
    }))
    .sort((a, b) => b.rawValue - a.rawValue);

  const expenseItems = [
    ...pixExpenses.map((p) => ({
      name: p.description || 'Saída',
      value: formatBRL(Number(p.amount || 0)),
      rawValue: Number(p.amount || 0),
      valClass: 'negative'
    })),
    ...cardDebitExpenses.map((c) => ({
      name: c.description || 'Débito',
      value: formatBRL(Number(c.amount || 0)),
      rawValue: Number(c.amount || 0),
      valClass: 'negative'
    })),
    ...cardCreditExpenses.map((c) => ({
      name: c.description || 'Compra no Cartão',
      value: formatBRL(Number(c.amount || 0)),
      rawValue: Number(c.amount || 0),
      valClass: 'negative'
    })),
    ...activeDebts.map((d) => ({
      name: d.title || 'Parcela de Dívida',
      value: formatBRL(Number(d.monthlyInstallment || 0)),
      rawValue: Number(d.monthlyInstallment || 0),
      valClass: 'negative'
    })),
    ...vaultDepositsMonth.map((m) => {
      const g = (state.vaultGoals || []).find((x) => x.id === m.goalId);
      return {
        name: m.description || (g ? `Cofrinho: ${g.name}` : 'Depósito em Cofrinho'),
        value: formatBRL(Number(m.amount || 0)),
        rawValue: Number(m.amount || 0),
        valClass: ''
      };
    })
  ].sort((a, b) => b.rawValue - a.rawValue);

  const cardItems = cardCreditExpenses
    .map((c) => ({
      name: c.description || 'Compra no Cartão',
      value: formatBRL(Number(c.amount || 0)),
      rawValue: Number(c.amount || 0),
      valClass: 'negative'
    }))
    .sort((a, b) => b.rawValue - a.rawValue);

  const netItems = [
    { name: 'Entradas', value: `+ ${formatBRL(totalIncome)}`, valClass: 'positive' },
    ...(totalPix > 0 ? [{ name: 'Saídas diretas (Pix/Débito)', value: `- ${formatBRL(totalPix)}`, valClass: 'negative' }] : []),
    ...(totalCards > 0 ? [{ name: 'Faturas de Cartões', value: `- ${formatBRL(totalCards)}`, valClass: 'negative' }] : []),
    ...(totalDebtMonth > 0 ? [{ name: 'Parcelas de Dívidas', value: `- ${formatBRL(totalDebtMonth)}`, valClass: 'negative' }] : []),
    ...(totalVaultMonth > 0 ? [{ name: 'Cofrinhos (Guardado)', value: `- ${formatBRL(totalVaultMonth)}`, valClass: '' }] : []),
    { name: 'Saldo Livre', value: formatBRL(freeBalance), valClass: freeBalance >= 0 ? 'positive' : 'negative' }
  ];

  kpiDropdownData = {
    income: incomeItems,
    expenses: expenseItems,
    cards: cardItems,
    net: netItems
  };

  Object.entries(kpiDropdownData).forEach(([key, items]) => {
    const container = document.getElementById(`kpi-dropdown-${key}`);
    if (!container) return;
    if (!items.length) {
      container.innerHTML = `<div class="kpi-dropdown-empty">Nenhum lançamento neste mês.</div>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item) => `
      <div class="kpi-dropdown-item">
        <span class="kpi-dropdown-item-name">${escapeHtmlSafe(item.name)}</span>
        <span class="kpi-dropdown-item-val ${item.valClass || ''}">${escapeHtmlSafe(item.value)}</span>
      </div>`
      )
      .join('');
  });
}

// Render Overview & Recent Transactions
function renderOverview(summary) {
  const { totalIncome, totalPix, totalCards, totalDebtMonth, totalVaultMonth, totalExpenses, freeBalance } = summary;

  document.getElementById('kpi-income').textContent = formatBRL(totalIncome);
  document.getElementById('kpi-income-sub').textContent = `${summary.incomes.filter((i) => !i.skipped).length} entrada(s) no mês`;

  document.getElementById('kpi-pix').textContent = formatBRL(totalExpenses);
  const expensesPct = totalIncome > 0 ? Math.round((totalExpenses / totalIncome) * 100) : 0;
  document.getElementById('kpi-pix-sub').textContent = `${expensesPct}% das entradas`;

  document.getElementById('kpi-cards').textContent = formatBRL(totalCards);
  const cardsPct = totalIncome > 0 ? Math.round((totalCards / totalIncome) * 100) : 0;
  document.getElementById('kpi-cards-sub').textContent = `${cardsPct}% das entradas`;

  const netEl = document.getElementById('kpi-net');
  netEl.textContent = formatBRL(freeBalance);
  netEl.style.color = freeBalance >= 0 ? 'var(--emerald)' : 'var(--coral)';
  const committedPct = totalIncome > 0 ? Math.round((totalExpenses / totalIncome) * 100) : 0;
  document.getElementById('kpi-net-sub').textContent = `${committedPct}% da renda comprometida`;

  renderKpiDropdownLists(summary);

  const badgeKpis = document.getElementById('box-badge-kpis');
  if (badgeKpis) {
    badgeKpis.textContent = `Livre: ${formatBRL(freeBalance)}`;
    badgeKpis.style.color = freeBalance >= 0 ? 'var(--emerald)' : 'var(--coral)';
  }

  const badgePie = document.getElementById('box-badge-pie');
  if (badgePie) {
    badgePie.textContent = `${committedPct}% comprometido`;
  }

  // Renderiza "Saídas" ordenado por data
  renderDueScheduleCards(summary);

  // Render Pie Chart
  renderPieSVG(summary);

  // Render Side Summary Panel (Caixas separadas com ícone personalizado referente a cada tópico)
  const totalCreditLimit = state.cards.reduce((acc, c) => acc + Number(c.limit || 0), 0);
  const availableCreditLimit = Math.max(0, totalCreditLimit - totalCards);
  const totalRemainingDebt = state.debts
    .filter((d) => d.status !== 'Quitada')
    .reduce((acc, d) => acc + Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0)), 0);

  document.getElementById('overview-side-stats').innerHTML = `
    <div class="cycle-stat-box">
      <div class="stat-box-left">
        <div class="stat-box-icon nav-icon-incomes">${CUSTOM_TOPIC_SVGS.incomes}</div>
        <div class="meta">
          <span>Teto do Gráfico (Entradas do Mês)</span>
          <strong style="color: var(--emerald)">${formatBRL(totalIncome)}</strong>
        </div>
      </div>
      <button class="btn btn-secondary btn-sm" data-goto="incomes-view">Ver Entradas</button>
    </div>
    <div class="cycle-stat-box">
      <div class="stat-box-left">
        <div class="stat-box-icon nav-icon-pix">${CUSTOM_TOPIC_SVGS.pix}</div>
        <div class="meta">
          <span>Gastos Fora de Cartão (Saídas / Pix / Dinheiro)</span>
          <strong style="color: var(--sky)">${formatBRL(totalPix)}</strong>
        </div>
      </div>
      <button class="btn btn-secondary btn-sm" data-goto="pix-view">Ver Saídas</button>
    </div>
    <div class="cycle-stat-box">
      <div class="stat-box-left">
        <div class="stat-box-icon nav-icon-cards">${CUSTOM_TOPIC_SVGS.cards}</div>
        <div class="meta">
          <span>Faturas de Cartões (${state.cards.length} cartões)</span>
          <strong style="color: var(--amber)">${formatBRL(totalCards)} <small style="font-size:0.75rem;color:var(--text-secondary)">/ Disp: ${formatBRL(availableCreditLimit)}</small></strong>
        </div>
      </div>
      <button class="btn btn-secondary btn-sm" data-goto="cards-view">Ver Cartões</button>
    </div>
    <div class="cycle-stat-box">
      <div class="stat-box-left">
        <div class="stat-box-icon nav-icon-debts">${CUSTOM_TOPIC_SVGS.debts}</div>
        <div class="meta">
          <span>Parcelas de Dívidas no Mês (Saldo Total: ${formatBRL(totalRemainingDebt)})</span>
          <strong style="color: var(--coral)">${formatBRL(totalDebtMonth)}</strong>
        </div>
      </div>
      <button class="btn btn-secondary btn-sm" data-goto="debts-view">Ver Dívidas</button>
    </div>
    <div class="cycle-stat-box">
      <div class="stat-box-left">
        <div class="stat-box-icon nav-icon-vault">${CUSTOM_TOPIC_SVGS.vault}</div>
        <div class="meta">
          <span>Guardado nas Caixinhas neste Mês (Descontado do Bruto)</span>
          <strong style="color: var(--teal)">${formatBRL(totalVaultMonth)}</strong>
        </div>
      </div>
      <button class="btn btn-secondary btn-sm" data-goto="vault-view">Ver Cofrinhos</button>
    </div>
  `;

  // Bind quick navigation buttons
  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-goto')));
  });

  // Render Unified Recent Movements Table
  const movements = [
    ...summary.incomes.filter((i) => !i.skipped).map((i) => ({ ...i, kind: 'Entrada', tagClass: 'income', sign: '+' })),
    ...summary.pixExpenses.map((p) => ({ ...p, kind: 'Pix / Dinheiro', tagClass: 'pix', sign: '-' })),
    ...summary.cardExpenses.map((c) => {
      const card = state.cards.find((k) => k.id === c.cardId);
      const isDebit = c.mode === 'debit';
      return {
        ...c,
        kind: card ? `${card.name} (${isDebit ? 'Débito' : 'Crédito'})` : isDebit ? 'Cartão (Débito)' : 'Cartão (Crédito)',
        tagClass: isDebit ? 'pix' : 'card',
        sign: '-'
      };
    }),
    ...summary.vaultDepositsMonth.map((m) => {
      const g = (state.vaultGoals || []).find((x) => x.id === m.goalId);
      return {
        ...m,
        category: g ? g.name : 'Caixinha',
        kind: 'Cofrinho (Guardado)',
        tagClass: 'vault',
        sign: '-'
      };
    })
  ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const badgeMovements = document.getElementById('box-badge-movements');
  if (badgeMovements) {
    badgeMovements.textContent = `${movements.length} lançamento(s)`;
  }

  const tbody = document.getElementById('recent-movements-tbody');
  if (!tbody) return;
  if (movements.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Nenhuma movimentação registrada neste mês.</td></tr>`;
  } else {
    tbody.innerHTML = movements
      .map(
        (m) => `
      <tr>
        <td><strong>${m.description}</strong></td>
        <td><span class="tag ${m.tagClass}">${m.kind}</span></td>
        <td>${stripEmojisFromText(m.category) || '-'}</td>
        <td style="font-family: var(--font-mono); font-size: 0.82rem; color: var(--text-secondary)">${m.date ? m.date.split('-').reverse().join('/') : '-'}</td>
        <td class="${m.sign === '+' ? 'amount-positive' : 'amount-negative'}">${m.sign} ${formatBRL(m.amount)}</td>
      </tr>
    `
      )
      .join('');
  }
}

// Render Credit Cards & Invoices View
function renderCardsView(summary) {
  const container = document.getElementById('cards-list-container');
  const cardSelect = document.getElementById('card-expense-cardId');

  // Populate card select dropdown
  if (state.cards.length === 0) {
    cardSelect.innerHTML = `<option value="">Cadastre um cartão primeiro</option>`;
  } else {
    cardSelect.innerHTML = state.cards
      .map((c) => `<option value="${c.id}">${c.name} (Venc. dia ${c.dueDay})</option>`)
      .join('');
  }

  if (state.cards.length === 0) {
    container.innerHTML = `<div class="panel empty-state">Nenhum cartão cadastrado ainda. Utilize o botão "+ Novo Cartão" acima para cadastrar seu primeiro cartão com limite e datas de fechamento/pagamento.</div>`;
  } else {
    container.innerHTML = state.cards
      .map((card) => {
        const creditItems = summary.cardExpenses.filter((ce) => ce.cardId === card.id && ce.mode !== 'debit');
        const debitItems = summary.cardExpenses.filter((ce) => ce.cardId === card.id && ce.mode === 'debit');
        const invoiceAmount = creditItems.reduce((acc, i) => acc + Number(i.amount || 0), 0);
        const debitAmount = debitItems.reduce((acc, i) => acc + Number(i.amount || 0), 0);
        const limit = Number(card.limit || 1);
        const available = Math.max(0, limit - invoiceAmount);
        const usagePct = Math.min(100, Math.round((invoiceAmount / limit) * 100));
        const isPaid = Array.isArray(card.paidMonths) && card.paidMonths.includes(selectedMonth);
        const dueStatus = checkDueStatus(card.dueDay || 12, selectedMonth, isPaid || invoiceAmount <= 0);

        const barColor = usagePct > 85 ? 'var(--coral)' : usagePct > 60 ? 'var(--amber)' : 'var(--emerald)';

        return `
          <div class="credit-card-item" style="${dueStatus.isNearOrOverdue ? 'border-color: var(--coral); box-shadow: 0 0 0 1px rgba(244,63,94,0.4)' : ''}">
            <div class="credit-card-visual" style="background: linear-gradient(135deg, ${card.color || '#0f766e'}, #0f172a);">
              <div class="card-visual-top">
                <span class="card-brand-name">${card.name}</span>
                <span class="card-status-pill" style="${dueStatus.isNearOrOverdue ? 'background: var(--coral); color:#fff' : ''}">
                  ${isPaid ? 'Fatura Paga' : dueStatus.isNearOrOverdue ? `! ${dueStatus.label}` : 'Fatura Aberta'}
                </span>
              </div>
              <div class="card-dates-row">
                <div>
                  <span>Fechamento</span>
                  <strong>Dia ${String(card.closingDay).padStart(2, '0')}</strong>
                </div>
                <div>
                  <span>Pagamento / Venc.</span>
                  <strong>Dia ${String(card.dueDay).padStart(2, '0')}</strong>
                </div>
                <div>
                  <span>Limite Total</span>
                  <strong>${formatBRL(limit)}</strong>
                </div>
              </div>
            </div>
            <div class="credit-card-body">
              <div class="limit-meter">
                <div class="limit-labels">
                  <span>Usado no crédito (${usagePct}%)</span>
                  <strong>Disponível: ${formatBRL(available)}</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width: ${usagePct}%; background-color: ${barColor}"></div>
                </div>
              </div>

              <div class="card-invoice-box">
                <div>
                  <div class="label">Fatura Crédito (${formatMonthLabel(selectedMonth)})</div>
                  <div class="amount" style="color: ${isPaid ? 'var(--emerald)' : dueStatus.isNearOrOverdue ? 'var(--coral)' : 'var(--amber)'}">${formatBRL(invoiceAmount)}</div>
                  ${debitAmount > 0 ? `<div style="font-size:0.74rem; color: var(--sky); margin-top:2px">+ Usado no Débito: ${formatBRL(debitAmount)}</div>` : ''}
                </div>
                <button class="btn btn-sm ${isPaid ? 'btn-secondary' : 'btn-primary'}" data-toggle-invoice="${card.id}">
                  ${isPaid ? 'Reabrir Fatura' : 'Marcar Paga'}
                </button>
              </div>

              <div class="card-actions">
                <button class="btn btn-danger btn-sm" data-delete-card="${card.id}">Excluir Cartão</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // Bind card actions with decision confirmation modal
  document.querySelectorAll('[data-toggle-invoice]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const cardId = btn.getAttribute('data-toggle-invoice');
      const card = state.cards.find((c) => c.id === cardId);
      if (!card) return;
      card.paidMonths = Array.isArray(card.paidMonths) ? card.paidMonths : [];
      const alreadyPaid = card.paidMonths.includes(selectedMonth);

      const { confirmed } = await openDecisionModal({
        title: alreadyPaid ? 'Reabrir Fatura do Cartão' : 'Confirmar Pagamento da Fatura',
        message: alreadyPaid
          ? `Deseja reabrir a fatura do cartão "${card.name}" em ${formatMonthLabel(selectedMonth)}?`
          : `Confirmar que a fatura do cartão "${card.name}" referente a ${formatMonthLabel(selectedMonth)} foi paga?`,
        confirmText: alreadyPaid ? 'Reabrir Fatura' : 'Confirmar Pagamento',
        variant: alreadyPaid ? 'warning' : 'primary'
      });
      if (!confirmed) return;

      if (alreadyPaid) {
        card.paidMonths = card.paidMonths.filter((m) => m !== selectedMonth);
      } else {
        card.paidMonths.push(selectedMonth);
      }
      persistAndRender();
    });
  });

  document.querySelectorAll('[data-delete-card]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const cardId = btn.getAttribute('data-delete-card');
      const card = state.cards.find((c) => c.id === cardId);
      if (!card) return;
      const { confirmed } = await openDecisionModal({
        title: 'Excluir Cartão',
        message: `Tem certeza de que deseja excluir o cartão "${card.name}" e todos os lançamentos vinculados a ele?`,
        confirmText: 'Sim, Excluir Cartão',
        variant: 'danger'
      });
      if (!confirmed) return;
      state.cards = state.cards.filter((c) => c.id !== cardId);
      state.cardExpenses = state.cardExpenses.filter((ce) => ce.cardId !== cardId);
      persistAndRender();
    });
  });

  // Render table of card expenses for the month
  const tbody = document.getElementById('card-expenses-tbody');
  if (summary.cardExpenses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state">Nenhum gasto de cartão registrado neste mês.</td></tr>`;
  } else {
    tbody.innerHTML = summary.cardExpenses
      .map((item) => {
        const card = state.cards.find((c) => c.id === item.cardId);
        const isDebit = item.mode === 'debit';
        return `
          <tr>
            <td><strong>${item.description}</strong></td>
            <td><span class="tag card">${card ? card.name : 'Cartão'}</span></td>
            <td><span class="tag ${isDebit ? 'pix' : 'card'}">${isDebit ? 'Débito (À vista)' : 'Crédito (Fatura)'}</span></td>
            <td>${item.category}</td>
            <td><span class="tag">${isDebit ? 'À vista' : item.installments || '1x'}</span></td>
            <td class="amount-negative">${formatBRL(item.amount)}</td>
            <td>
              <button class="btn btn-danger btn-sm" data-del-card-exp="${item.id}">Remover</button>
            </td>
          </tr>
        `;
      })
      .join('');

    document.querySelectorAll('[data-del-card-exp]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-card-exp');
        const target = state.cardExpenses.find((e) => e.id === id);
        const { confirmed } = await openDecisionModal({
          title: 'Remover Gasto do Cartão',
          message: `Deseja remover o gasto "${target ? target.description : 'selecionado'}" (${target ? formatBRL(target.amount) : ''})?`,
          confirmText: 'Remover Gasto',
          variant: 'danger'
        });
        if (!confirmed) return;
        state.cardExpenses = state.cardExpenses.filter((e) => e.id !== id);
        persistAndRender();
      });
    });
  }
}

// Render Pix & Direct Expenses + Incomes View
function renderPixAndIncomesView(summary) {
  const pixTbody = document.getElementById('pix-expenses-tbody');
  document.getElementById('pix-total-badge').textContent = formatBRL(summary.totalPixOnly);

  if (summary.pixExpenses.length === 0) {
    pixTbody.innerHTML = `<tr><td colspan="6" class="empty-state">Nenhum gasto no Pix ou Dinheiro registrado neste mês.</td></tr>`;
  } else {
    pixTbody.innerHTML = summary.pixExpenses
      .map(
        (p) => `
        <tr>
          <td><strong>${p.description}</strong></td>
          <td>${p.recipient || '-'}</td>
          <td><span class="tag pix">${p.category}</span></td>
          <td style="font-family: var(--font-mono); font-size: 0.82rem">${p.date ? p.date.split('-').reverse().join('/') : '-'}</td>
          <td class="amount-negative">- ${formatBRL(p.amount)}</td>
          <td>
            <button class="btn btn-danger btn-sm" data-del-pix="${p.id}">Remover</button>
          </td>
        </tr>
      `
      )
      .join('');

    document.querySelectorAll('[data-del-pix]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-pix');
        const target = state.pixExpenses.find((p) => p.id === id);
        const { confirmed } = await openDecisionModal({
          title: 'Remover Saída Registrada',
          message: `Deseja remover o gasto "${target ? target.description : 'selecionado'}" no valor de ${target ? formatBRL(target.amount) : ''}?`,
          confirmText: 'Remover Saída',
          variant: 'danger'
        });
        if (!confirmed) return;
        state.pixExpenses = state.pixExpenses.filter((p) => p.id !== id);
        persistAndRender();
      });
    });
  }

  // Incomes table
  const incTbody = document.getElementById('incomes-tbody');
  document.getElementById('income-total-badge').textContent = formatBRL(summary.totalIncome);

  if (summary.incomes.length === 0) {
    incTbody.innerHTML = `<tr><td colspan="5" class="empty-state">Nenhuma entrada cadastrada neste mês.</td></tr>`;
  } else {
    incTbody.innerHTML = summary.incomes
      .map((inc) => {
        const dateStr = inc.date ? inc.date.split('-').reverse().join('/') : '-';
        if (!inc.isRecurring) {
          return `
        <tr>
          <td><strong>${inc.description}</strong></td>
          <td><span class="tag income">${inc.category}</span></td>
          <td style="font-family: var(--font-mono); font-size: 0.82rem">${dateStr}</td>
          <td class="amount-positive">+ ${formatBRL(inc.amount)}</td>
          <td>
            <button class="btn btn-danger btn-sm" data-del-inc="${inc.id}">Remover</button>
          </td>
        </tr>`;
        }

        const status = inc.skipped
          ? '<span class="tag skipped">Não recebido neste mês</span>'
          : inc.adjusted
            ? `<span class="tag card">Ajustado (padrão ${formatBRL(inc.baseAmount)})</span>`
            : '';

        return `
        <tr>
          <td>
            <strong>${inc.description}</strong>
            <div class="recurring-inline-meta"><svg class="inline-ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg><span>${inc.rule} ${status}</span></div>
          </td>
          <td><span class="tag recurring">${inc.category} fixo</span></td>
          <td style="font-family: var(--font-mono); font-size: 0.82rem">${dateStr}</td>
          <td class="amount-positive" style="${inc.skipped ? 'opacity:0.5; text-decoration: line-through' : ''}">
            + ${formatBRL(inc.skipped ? inc.baseAmount : inc.amount)}
          </td>
          <td>
            <div class="row-actions">
              ${
                inc.skipped
                  ? `<button class="btn btn-primary btn-sm" data-rec-restore="${inc.recurringId}" title="Volta a contar o salário neste mês">Restaurar mês</button>`
                  : `<button class="btn btn-secondary btn-sm" data-rec-adjust="${inc.recurringId}" title="Muda o valor só deste mês (ex: desconto, férias)">Ajustar valor</button>
                     <button class="btn btn-secondary btn-sm" data-rec-skip="${inc.recurringId}" title="Zera só este mês; os próximos continuam">Zerar mês</button>`
              }
              ${inc.adjusted ? `<button class="btn btn-secondary btn-sm" data-rec-restore="${inc.recurringId}">Voltar ao padrão</button>` : ''}
              <button class="btn btn-danger btn-sm" data-rec-end="${inc.recurringId}" title="Para de registrar a partir deste mês">Encerrar</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    document.querySelectorAll('[data-del-inc]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-inc');
        const target = state.incomes.find((i) => i.id === id);
        const { confirmed } = await openDecisionModal({
          title: 'Remover Entrada',
          message: `Deseja remover a entrada "${target ? target.description : 'selecionada'}" (${target ? formatBRL(target.amount) : ''})?`,
          confirmText: 'Remover Entrada',
          variant: 'danger'
        });
        if (!confirmed) return;
        state.incomes = state.incomes.filter((i) => i.id !== id);
        persistAndRender();
      });
    });

    const findRec = (id) => (state.recurringIncomes || []).find((r) => r.id === id);

    // Ajusta o valor apenas do mês selecionado com Modal de Confirmação
    document.querySelectorAll('[data-rec-adjust]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = findRec(btn.getAttribute('data-rec-adjust'));
        if (!rec) return;
        const current = rec.overrides && rec.overrides[selectedMonth] != null ? rec.overrides[selectedMonth] : rec.amount;
        const { confirmed, value } = await openDecisionModal({
          title: `Ajustar Valor em ${formatMonthLabel(selectedMonth)}`,
          message: `Informe o valor recebido para "${rec.description}" neste mês (valor padrão: ${formatBRL(rec.amount)}). Os próximos meses continuarão com o valor padrão.`,
          confirmText: 'Salvar Ajuste',
          variant: 'primary',
          inputLabel: 'Valor neste mês (R$)',
          inputDefault: String(current)
        });
        if (!confirmed) return;
        const val = parseFloat(String(value).replace(/\./g, '').replace(',', '.'));
        if (isNaN(val) || val < 0) return;
        rec.overrides = rec.overrides || {};
        rec.overrides[selectedMonth] = val;
        rec.skippedMonths = (rec.skippedMonths || []).filter((m) => m !== selectedMonth);
        persistAndRender();
      });
    });

    // Zera apenas este mês com Modal de Confirmação
    document.querySelectorAll('[data-rec-skip]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = findRec(btn.getAttribute('data-rec-skip'));
        if (!rec) return;
        const { confirmed } = await openDecisionModal({
          title: 'Zerar Salário Neste Mês',
          message: `Deseja zerar "${rec.description}" apenas em ${formatMonthLabel(selectedMonth)}? Nos meses seguintes ele continuará sendo registrado automaticamente.`,
          confirmText: 'Zerar Neste Mês',
          variant: 'warning'
        });
        if (!confirmed) return;
        rec.skippedMonths = Array.from(new Set([...(rec.skippedMonths || []), selectedMonth]));
        persistAndRender();
      });
    });

    document.querySelectorAll('[data-rec-restore]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = findRec(btn.getAttribute('data-rec-restore'));
        if (!rec) return;
        const { confirmed } = await openDecisionModal({
          title: 'Restaurar Valor Padrão',
          message: `Deseja restaurar "${rec.description}" para o valor padrão (${formatBRL(rec.amount)}) em ${formatMonthLabel(selectedMonth)}?`,
          confirmText: 'Restaurar',
          variant: 'primary'
        });
        if (!confirmed) return;
        rec.skippedMonths = (rec.skippedMonths || []).filter((m) => m !== selectedMonth);
        if (rec.overrides) delete rec.overrides[selectedMonth];
        persistAndRender();
      });
    });

    // Encerra com Modal de Confirmação
    document.querySelectorAll('[data-rec-end]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = findRec(btn.getAttribute('data-rec-end'));
        if (!rec) return;
        const { confirmed } = await openDecisionModal({
          title: 'Encerrar Salário Recorrente',
          message: `Encerrar "${rec.description}" a partir de ${formatMonthLabel(selectedMonth)}? Os meses anteriores permanecem salvos no histórico.`,
          confirmText: 'Encerrar Recorrência',
          variant: 'danger'
        });
        if (!confirmed) return;
        if (!rec.startMonth || selectedMonth <= rec.startMonth) {
          state.recurringIncomes = state.recurringIncomes.filter((r) => r.id !== rec.id);
        } else {
          rec.endMonth = shiftMonth(selectedMonth, -1);
        }
        persistAndRender();
      });
    });
  }
}

// Render Debts View
function renderDebtsView() {
  const tbody = document.getElementById('debts-tbody');
  if (state.debts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state">Nenhuma dívida ou acordo registrado.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.debts
    .map((d) => {
      const remaining = Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0));
      const pctPaid = d.totalAmount > 0 ? Math.min(100, Math.round((d.paidAmount / d.totalAmount) * 100)) : 100;
      const isQuitada = remaining <= 0 || d.status === 'Quitada';

      const paidMonthsList = Array.isArray(d.paidMonths) ? d.paidMonths : [];
      const isPaidInThisMonth = paidMonthsList.includes(selectedMonth);
      const dueDay = Number(d.dueDay) || 10;
      const dueStatus = checkDueStatus(dueDay, selectedMonth, isPaidInThisMonth || isQuitada);

      const monthsInfo = d.totalMonths ? ` (${d.totalMonths} meses previstos)` : '';
      const startInfo = d.startMonth ? `Início: ${formatMonthLabel(d.startMonth)}` : '';

      return `
        <tr class="${dueStatus.isNearOrOverdue ? 'row-due-danger' : ''}">
          <td>
            <strong>${dueStatus.isNearOrOverdue ? '<span class="due-exclamation-badge" title="Próximo do vencimento ou atrasado" style="width:18px;height:18px;font-size:0.72rem;margin-right:6px">!</span>' : ''}${d.creditor}</strong>
            <div style="font-size: 0.74rem; color: var(--text-secondary)">${startInfo}${monthsInfo} • Venc. dia ${String(dueDay).padStart(2, '0')} • ${pctPaid}% quitado</div>
          </td>
          <td style="font-family: var(--font-mono)">${formatBRL(d.totalAmount)}</td>
          <td style="font-family: var(--font-mono); color: var(--emerald)">${formatBRL(d.paidAmount)}</td>
          <td style="font-family: var(--font-mono); color: var(--coral); font-weight:700">${formatBRL(remaining)}</td>
          <td style="font-family: var(--font-mono)">
            ${formatBRL(d.monthlyInstallment)}/mês
            <div style="font-size: 0.72rem; color: ${isPaidInThisMonth ? 'var(--emerald)' : dueStatus.isNearOrOverdue ? 'var(--coral)' : 'var(--amber)'}; font-weight: ${dueStatus.isNearOrOverdue ? '700' : '400'}">
              ${isPaidInThisMonth ? '✓ Parcela deste mês Paga' : dueStatus.isNearOrOverdue ? `! ${dueStatus.label}` : '○ Parcela deste mês Pendente'}
            </div>
          </td>
          <td><span class="tag ${isQuitada ? 'income' : 'debt'}">${isQuitada ? 'Quitada' : 'Ativa'}</span></td>
          <td>
            <div class="row-actions">
              ${
                !isQuitada
                  ? `
                  <button class="btn ${isPaidInThisMonth ? 'btn-secondary' : 'btn-primary'} btn-sm" data-toggle-debt-month="${d.id}" title="Marcar manualmente se pagou ou não a parcela deste mês">
                    ${isPaidInThisMonth ? 'Desmarcar Mês' : 'Pagar Mês Atual'}
                  </button>
                  <button class="btn btn-secondary btn-sm" data-pay-debt="${d.id}" title="Abater valor de 1 parcela do saldo devedor total">
                    + Abater Saldo
                  </button>
                  `
                  : ''
              }
              <button class="btn btn-danger btn-sm" data-del-debt="${d.id}">Excluir</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  document.querySelectorAll('[data-toggle-debt-month]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-toggle-debt-month');
      const debt = state.debts.find((d) => d.id === id);
      if (!debt) return;
      debt.paidMonths = Array.isArray(debt.paidMonths) ? debt.paidMonths : [];
      const alreadyPaid = debt.paidMonths.includes(selectedMonth);

      const { confirmed } = await openDecisionModal({
        title: alreadyPaid ? 'Desmarcar Parcela do Mês' : 'Confirmar Pagamento da Parcela',
        message: alreadyPaid
          ? `Deseja desmarcar o pagamento da parcela de "${debt.creditor}" (${formatBRL(debt.monthlyInstallment)}) em ${formatMonthLabel(selectedMonth)}?`
          : `Confirmar pagamento da parcela de "${debt.creditor}" (${formatBRL(debt.monthlyInstallment)}) em ${formatMonthLabel(selectedMonth)}?`,
        confirmText: alreadyPaid ? 'Desmarcar' : 'Confirmar Pagamento',
        variant: alreadyPaid ? 'warning' : 'primary'
      });
      if (!confirmed) return;

      if (alreadyPaid) {
        debt.paidMonths = debt.paidMonths.filter((m) => m !== selectedMonth);
        debt.paidAmount = Math.max(0, Number(debt.paidAmount || 0) - Number(debt.monthlyInstallment || 0));
        debt.status = 'Ativa';
      } else {
        debt.paidMonths.push(selectedMonth);
        debt.paidAmount = Math.min(Number(debt.totalAmount), Number(debt.paidAmount || 0) + Number(debt.monthlyInstallment || 0));
        if (debt.paidAmount >= debt.totalAmount) {
          debt.status = 'Quitada';
        }
      }
      persistAndRender();
    });
  });

  document.querySelectorAll('[data-pay-debt]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-pay-debt');
      const debt = state.debts.find((d) => d.id === id);
      if (!debt) return;
      const step = Number(debt.monthlyInstallment || 0) || Number(debt.totalAmount || 0);
      const { confirmed } = await openDecisionModal({
        title: 'Abater Saldo da Dívida',
        message: `Deseja abater ${formatBRL(step)} do saldo devedor de "${debt.creditor}"?`,
        confirmText: 'Abater Saldo',
        variant: 'primary'
      });
      if (!confirmed) return;
      debt.paidAmount = Math.min(Number(debt.totalAmount), Number(debt.paidAmount || 0) + step);
      if (debt.paidAmount >= debt.totalAmount) {
        debt.status = 'Quitada';
      }
      persistAndRender();
    });
  });

  document.querySelectorAll('[data-del-debt]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-debt');
      const debt = state.debts.find((d) => d.id === id);
      const { confirmed } = await openDecisionModal({
        title: 'Excluir Dívida',
        message: `Tem certeza de que deseja excluir a dívida "${debt ? debt.creditor : 'selecionada'}"?`,
        confirmText: 'Sim, Excluir',
        variant: 'danger'
      });
      if (!confirmed) return;
      state.debts = state.debts.filter((d) => d.id !== id);
      persistAndRender();
    });
  });
}

let lastActiveTabBeforeSettings = 'overview-view';
let drawerCloseTimer = null;
let sectionTransitionTimer = null;

function openFormDrawer(drawerId) {
  const backdrop = document.getElementById('form-drawer-backdrop');
  if (!backdrop) return;
  if (drawerCloseTimer) {
    clearTimeout(drawerCloseTimer);
    drawerCloseTimer = null;
  }
  document.querySelectorAll('#form-drawer-backdrop .form-drawer-content').forEach((el) => {
    el.classList.toggle('active', el.id === drawerId);
  });
  backdrop.classList.remove('closing');
  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeFormDrawer() {
  const backdrop = document.getElementById('form-drawer-backdrop');
  if (!backdrop || !backdrop.classList.contains('open')) return;
  backdrop.classList.add('closing');
  backdrop.setAttribute('aria-hidden', 'true');
  if (drawerCloseTimer) clearTimeout(drawerCloseTimer);
  drawerCloseTimer = setTimeout(() => {
    backdrop.classList.remove('open', 'closing');
    drawerCloseTimer = null;
  }, 310);
}

function syncTopbarHeight() {
  const topbar = document.getElementById('app-topbar');
  if (!topbar) return;
  const h = Math.ceil(topbar.getBoundingClientRect().height);
  if (h > 0) {
    document.documentElement.style.setProperty('--topbar-height', `${h}px`);
  }
}

// Navigation Tab Switcher (Com Fade Out da seção atual + Fade In da nova seção + Atualização da Topbar)
function switchTab(targetId) {
  if (!targetId || targetId === 'settings-view') return;
  lastActiveTabBeforeSettings = targetId;

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-target') === targetId;
    btn.classList.toggle('active', isActive);
    if (isActive) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  // Atualiza título da Topbar conforme a Nav ativa
  const meta = SECTION_META_MAP[targetId] || SECTION_META_MAP['overview-view'];
  const topbarTitleEl = document.getElementById('topbar-nav-title');
  if (topbarTitleEl && meta) {
    topbarTitleEl.textContent = meta.title;
  }

  // Exibe as Top Tabs na Topbar apenas quando a Nav ativa possui Top Tabs (Ciclo)
  const topbarTabsRow = document.getElementById('topbar-tabs-row');
  const appShell = document.querySelector('.app-shell');
  const hasTopTabs = targetId === 'overview-view';
  if (topbarTabsRow) {
    topbarTabsRow.style.display = hasTopTabs ? '' : 'none';
  }
  if (appShell) {
    appShell.classList.toggle('has-topbar-tabs', hasTopTabs);
  }
  requestAnimationFrame(syncTopbarHeight);

  const currentSec = document.querySelector('.view-section.active');
  const targetSec = document.getElementById(targetId);
  if (!targetSec) return;

  if (currentSec === targetSec) {
    return;
  }

  if (sectionTransitionTimer) {
    clearTimeout(sectionTransitionTimer);
    sectionTransitionTimer = null;
  }

  if (currentSec) {
    currentSec.classList.remove('section-fading-in');
    currentSec.classList.add('section-fading-out');
    sectionTransitionTimer = setTimeout(() => {
      document.querySelectorAll('.view-section').forEach((sec) => {
        sec.classList.remove('active', 'section-fading-out', 'section-fading-in');
      });
      targetSec.classList.add('active', 'section-fading-in');
      sectionTransitionTimer = setTimeout(() => {
        targetSec.classList.remove('section-fading-in');
        sectionTransitionTimer = null;
      }, 250);
    }, 170);
  } else {
    targetSec.classList.add('active', 'section-fading-in');
  }
}

// Render Cofrinho & Reservas (Caixinhas com valor mínimo mensal, confirmação manual e alerta de atraso)
function renderVaultView(summary) {
  const goalsTbody = document.getElementById('vault-goals-tbody');
  const movementsTbody = document.getElementById('vault-movements-tbody');
  const selectGoal = document.getElementById('vault-move-goalId');
  const alertsSub = document.getElementById('vault-pending-alerts-sub');

  const goals = Array.isArray(state.vaultGoals) ? state.vaultGoals : [];
  const movements = Array.isArray(state.vaultMovements) ? state.vaultMovements : [];

  // Calcula saldos totais de cada caixinha e quanto foi depositado no mês selecionado
  const goalBalances = {};
  const goalMonthDeposited = {};
  goals.forEach((g) => {
    goalBalances[g.id] = Number(g.initialBalance || 0);
    goalMonthDeposited[g.id] = 0;
  });

  let totalWithdrawn = 0;

  movements.forEach((m) => {
    const val = Number(m.amount || 0);
    const mMonth = m.month || (m.date ? m.date.slice(0, 7) : '');
    if (m.type === 'deposit') {
      goalBalances[m.goalId] = (goalBalances[m.goalId] || 0) + val;
      if (mMonth === selectedMonth) {
        goalMonthDeposited[m.goalId] = (goalMonthDeposited[m.goalId] || 0) + val;
      }
    } else if (m.type === 'withdraw') {
      goalBalances[m.goalId] = Math.max(0, (goalBalances[m.goalId] || 0) - val);
      totalWithdrawn += val;
    }
  });

  const totalSaved = Object.values(goalBalances).reduce((acc, b) => acc + b, 0);
  const totalDepositedThisMonth = summary ? summary.totalVaultMonth : Object.values(goalMonthDeposited).reduce((a, b) => a + b, 0);

  let overdueCount = 0;
  goals.forEach((g) => {
    const minM = Number(g.minMonthly || 0);
    const depM = goalMonthDeposited[g.id] || 0;
    const status = checkDueStatus(g.dueDay || 10, selectedMonth, minM <= 0 || depM >= minM);
    if (status.isNearOrOverdue) overdueCount++;
  });

  // KPIs do Cofrinho
  document.getElementById('vault-total-saved').textContent = formatBRL(totalSaved);
  document.getElementById('vault-total-in').textContent = formatBRL(totalDepositedThisMonth);
  document.getElementById('vault-total-out').textContent = formatBRL(totalWithdrawn);
  document.getElementById('vault-active-goals').textContent = String(goals.length);
  document.getElementById('nav-badge-vault').textContent = formatBRL(totalSaved);
  if (alertsSub) {
    alertsSub.textContent = overdueCount > 0 ? `! ${overdueCount} caixinha(s) pendente(s)/atraso` : 'Todas em dia no mês';
    alertsSub.style.color = overdueCount > 0 ? 'var(--coral)' : 'var(--text-muted)';
  }

  // Preenche select do formulário de movimentação
  if (goals.length === 0) {
    selectGoal.innerHTML = `<option value="">Crie uma caixinha primeiro</option>`;
  } else {
    selectGoal.innerHTML = goals
      .map((g) => `<option value="${g.id}">${g.name} (Mín. ${formatBRL(g.minMonthly || 0)}/mês)</option>`)
      .join('');
  }

  // Tabela de Caixinhas (Controle Mês a Mês)
  if (goals.length === 0) {
    goalsTbody.innerHTML = `<tr><td colspan="7" class="empty-state">Nenhuma caixinha criada ainda. Utilize o botão "+ Criar Caixinha" acima para começar.</td></tr>`;
  } else {
    goalsTbody.innerHTML = goals
      .map((g) => {
        const bal = goalBalances[g.id] || 0;
        const minMonthly = Number(g.minMonthly || 0);
        const dueDay = Number(g.dueDay || 10);
        const depositedMonth = goalMonthDeposited[g.id] || 0;
        const isFulfilled = minMonthly > 0 ? depositedMonth >= minMonthly : depositedMonth > 0;
        const dueStatus = checkDueStatus(dueDay, selectedMonth, isFulfilled);
        const target = Number(g.targetAmount || 0);

        let statusBadge = '';
        if (isFulfilled) {
          statusBadge = `<span class="tag income">&#10003; Confirmado no mês</span>`;
        } else if (dueStatus.isNearOrOverdue) {
          statusBadge = `<span class="tag debt"><span class="due-exclamation-badge" style="width:16px;height:16px;font-size:0.7rem">!</span> ${dueStatus.label}</span>`;
        } else {
          statusBadge = `<span class="tag card">Aguardando depósito</span>`;
        }

        return `
          <tr class="${dueStatus.isNearOrOverdue ? 'row-due-danger' : ''}">
            <td>
              <strong>${dueStatus.isNearOrOverdue ? '<span class="due-exclamation-badge" title="Atraso ou próximo da data limite!" style="width:18px;height:18px;font-size:0.72rem;margin-right:6px">!</span>' : ''}${g.name}</strong>
              <div style="font-size: 0.76rem; color: var(--text-secondary)">${g.description || 'Reserva financeira'}${target > 0 ? ` • Meta Total: ${formatBRL(target)}` : ''}</div>
            </td>
            <td style="font-family: var(--font-mono); font-weight: 600">${formatBRL(minMonthly)}/mês</td>
            <td style="font-family: var(--font-mono); color: ${dueStatus.isNearOrOverdue ? 'var(--coral)' : 'var(--text-secondary)'}; font-weight: ${dueStatus.isNearOrOverdue ? '700' : '400'}">
              Todo dia ${String(dueDay).padStart(2, '0')}
            </td>
            <td style="font-family: var(--font-mono); color: ${depositedMonth > 0 ? 'var(--emerald)' : 'var(--text-muted)'}; font-weight: 700">
              ${formatBRL(depositedMonth)}
            </td>
            <td style="font-family: var(--font-mono); color: var(--emerald); font-weight: 700">${formatBRL(bal)}</td>
            <td>${statusBadge}</td>
            <td>
              <div class="row-actions">
                <button class="btn btn-primary btn-sm" data-quick-deposit="${g.id}" title="Confirmar quanto colocou neste mês (será descontado do valor bruto)">
                  + Confirmar Depósito no Mês
                </button>
                <button class="btn btn-danger btn-sm" data-del-vault-goal="${g.id}">Excluir</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    // Botão rápido de confirmar depósito mensal na caixinha via Modal de Confirmação
    document.querySelectorAll('[data-quick-deposit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-quick-deposit');
        const goal = goals.find((g) => g.id === id);
        if (!goal) return;
        const suggested = Number(goal.minMonthly || 0) || 100;
        const { confirmed, value } = await openDecisionModal({
          title: `Confirmar Depósito — ${goal.name}`,
          message: `Informe quanto você guardou na caixinha "${goal.name}" em ${formatMonthLabel(selectedMonth)} (mínimo mensal: ${formatBRL(goal.minMonthly || 0)}).\nAo confirmar, o valor será descontado do bruto do mês e somado à caixinha.`,
          confirmText: 'Confirmar Depósito',
          variant: 'primary',
          inputLabel: 'Valor depositado (R$)',
          inputDefault: String(suggested)
        });
        if (!confirmed) return;
        const val = parseFloat(String(value).replace(/\./g, '').replace(',', '.'));
        if (isNaN(val) || val <= 0) return;

        state.vaultMovements = Array.isArray(state.vaultMovements) ? state.vaultMovements : [];
        state.vaultMovements.push({
          id: `vm-${Date.now()}`,
          goalId: goal.id,
          type: 'deposit',
          amount: val,
          description: `Depósito mensal (${formatMonthLabel(selectedMonth)})`,
          date: todayISO(),
          month: selectedMonth
        });
        persistAndRender();
      });
    });

    document.querySelectorAll('[data-del-vault-goal]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-vault-goal');
        const goal = goals.find((g) => g.id === id);
        const { confirmed } = await openDecisionModal({
          title: 'Excluir Caixinha',
          message: `Tem certeza de que deseja excluir a caixinha "${goal ? goal.name : 'selecionada'}" e todo o histórico vinculado a ela?`,
          confirmText: 'Sim, Excluir',
          variant: 'danger'
        });
        if (!confirmed) return;
        state.vaultGoals = state.vaultGoals.filter((g) => g.id !== id);
        state.vaultMovements = state.vaultMovements.filter((m) => m.goalId !== id);
        persistAndRender();
      });
    });
  }

  // Tabela de Histórico do Cofrinho
  if (movements.length === 0) {
    movementsTbody.innerHTML = `<tr><td colspan="6" class="empty-state">Nenhuma movimentação confirmada nas caixinhas até o momento.</td></tr>`;
  } else {
    movementsTbody.innerHTML = movements
      .slice()
      .reverse()
      .map((m) => {
        const g = goals.find((x) => x.id === m.goalId);
        const isDep = m.type === 'deposit';
        return `
          <tr>
            <td><strong>${m.description}</strong></td>
            <td><span class="tag">${g ? g.name : 'Caixinha'}</span></td>
            <td><span class="tag ${isDep ? 'income' : 'debt'}">${isDep ? 'Guardado no Mês (- Bruto / + Caixinha)' : 'Resgate (-)'}</span></td>
            <td style="font-family: var(--font-mono); font-size: 0.82rem">${m.date ? m.date.split('-').reverse().join('/') : '-'}</td>
            <td class="${isDep ? 'amount-positive' : 'amount-negative'}">${isDep ? '+' : '-'} ${formatBRL(m.amount)}</td>
            <td><button class="btn btn-danger btn-sm" data-del-vmove="${m.id}">Remover</button></td>
          </tr>
        `;
      })
      .join('');

    document.querySelectorAll('[data-del-vmove]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-vmove');
        const target = state.vaultMovements.find((m) => m.id === id);
        const { confirmed } = await openDecisionModal({
          title: 'Remover Movimentação da Caixinha',
          message: `Deseja remover "${target ? target.description : 'esta movimentação'}" (${target ? formatBRL(target.amount) : ''})?`,
          confirmText: 'Remover',
          variant: 'danger'
        });
        if (!confirmed) return;
        state.vaultMovements = state.vaultMovements.filter((m) => m.id !== id);
        persistAndRender();
      });
    });
  }
}

function ensureExpenseCategories() {
  if (!Array.isArray(state.expenseCategories) || state.expenseCategories.length === 0) {
    state.expenseCategories = getDefaultExpenseCategories();
  }
  return state.expenseCategories;
}

function formatCategoryOptionLabel(cat) {
  return stripEmojisFromText(cat.name || 'Outros') || 'Outros';
}

function resetCategoryFormState() {
  editingCategoryId = null;
  selectedCategoryEmoji = 'box';
  const emojiSpan = document.getElementById('cat-selected-emoji');
  const nameInput = document.getElementById('cat-name-input');
  const saveBtn = document.getElementById('save-category-btn');
  const cancelBtn = document.getElementById('cancel-edit-category-btn');
  const palette = document.getElementById('cat-emoji-palette');
  const titleEl = document.getElementById('category-manager-title');
  if (emojiSpan) emojiSpan.innerHTML = getCategoryIconSvg(selectedCategoryEmoji);
  if (nameInput) nameInput.value = '';
  if (saveBtn) saveBtn.textContent = '+ Adicionar Categoria';
  if (cancelBtn) cancelBtn.style.display = 'none';
  if (palette) palette.style.display = 'none';
  if (titleEl) titleEl.textContent = 'Gerenciar Categorias de Gastos';
}

function renderExpenseCategoriesDropdownAndManager() {
  const categories = ensureExpenseCategories();
  const selectEl = document.getElementById('pix-category');
  const listEl = document.getElementById('manage-categories-list');
  const paletteEl = document.getElementById('cat-emoji-palette');
  const emojiSpan = document.getElementById('cat-selected-emoji');

  const activeIconKey = resolveCategoryIconKey(selectedCategoryEmoji);
  if (emojiSpan) {
    emojiSpan.innerHTML = getCategoryIconSvg(activeIconKey);
  }

  if (selectEl) {
    const previousValue = selectEl.value;
    selectEl.innerHTML = categories
      .map((cat) => {
        const label = formatCategoryOptionLabel(cat);
        return `<option value="${label.replace(/"/g, '&quot;')}">${label}</option>`;
      })
      .join('');
    if (previousValue && Array.from(selectEl.options).some((opt) => opt.value === previousValue)) {
      selectEl.value = previousValue;
    }
  }

  if (paletteEl) {
    paletteEl.innerHTML = AVAILABLE_CATEGORY_ICONS.map(
      (iconKey) =>
        `<button type="button" class="cat-emoji-option ${iconKey === activeIconKey ? 'selected' : ''}" data-pick-cat-emoji="${iconKey}" title="${iconKey}">${CATEGORY_ICON_SVGS[iconKey]}</button>`
    ).join('');
    paletteEl.querySelectorAll('[data-pick-cat-emoji]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategoryEmoji = btn.getAttribute('data-pick-cat-emoji') || 'box';
        if (emojiSpan) emojiSpan.innerHTML = getCategoryIconSvg(selectedCategoryEmoji);
        paletteEl.style.display = 'none';
        renderExpenseCategoriesDropdownAndManager();
      });
    });
  }

  if (listEl) {
    listEl.innerHTML = categories
      .map(
        (cat) => `
        <div class="manage-category-item">
          <div class="manage-category-label" title="${formatCategoryOptionLabel(cat)}">
            <span class="manage-category-emoji">${getCategoryIconSvg(cat.emoji)}</span>
            <span>${formatCategoryOptionLabel(cat)}</span>
          </div>
          <div class="manage-category-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-exp-cat="${cat.id}" style="padding: 4px 8px; font-size: 0.74rem">
              Editar
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-del-exp-cat="${cat.id}" style="padding: 4px 8px; font-size: 0.74rem">
              Remover
            </button>
          </div>
        </div>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-edit-exp-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.getAttribute('data-edit-exp-cat');
        const target = categories.find((c) => c.id === catId);
        if (!target) return;
        editingCategoryId = target.id;
        selectedCategoryEmoji = resolveCategoryIconKey(target.emoji);
        const nameInput = document.getElementById('cat-name-input');
        const saveBtn = document.getElementById('save-category-btn');
        const cancelBtn = document.getElementById('cancel-edit-category-btn');
        const titleEl = document.getElementById('category-manager-title');
        if (emojiSpan) emojiSpan.innerHTML = getCategoryIconSvg(selectedCategoryEmoji);
        if (nameInput) {
          nameInput.value = formatCategoryOptionLabel(target);
          nameInput.focus();
        }
        if (saveBtn) saveBtn.textContent = 'Salvar Edição';
        if (cancelBtn) cancelBtn.style.display = '';
        if (titleEl) titleEl.textContent = `Editando: ${formatCategoryOptionLabel(target)}`;
        renderExpenseCategoriesDropdownAndManager();
      });
    });

    listEl.querySelectorAll('[data-del-exp-cat]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const catId = btn.getAttribute('data-del-exp-cat');
        if (categories.length <= 1) {
          await openDecisionModal({
            title: 'Ação Não Permitida',
            message: 'Mantenha pelo menos 1 categoria de gasto cadastrada.',
            confirmText: 'Entendi',
            cancelText: 'Fechar',
            variant: 'warning'
          });
          return;
        }
        const target = categories.find((c) => c.id === catId);
        const { confirmed } = await openDecisionModal({
          title: 'Remover Categoria de Gasto',
          message: `Deseja remover a categoria "${target ? formatCategoryOptionLabel(target) : 'selecionada'}"?`,
          confirmText: 'Remover Categoria',
          variant: 'danger'
        });
        if (!confirmed) return;
        state.expenseCategories = categories.filter((c) => c.id !== catId);
        if (editingCategoryId === catId) {
          resetCategoryFormState();
        }
        persistAndRender();
      });
    });
  }
}

// Render Everything
function renderAll() {
  document.getElementById('current-month-label').textContent = formatMonthLabel(selectedMonth);
  const summary = getMonthSummary(selectedMonth);

  // Update nav badges
  document.getElementById('nav-badge-cards').textContent = String(state.cards.length);
  const incomesBadge = document.getElementById('nav-badge-incomes');
  if (incomesBadge) {
    incomesBadge.textContent = String(summary.incomes.filter((i) => !i.skipped).length);
  }
  document.getElementById('nav-badge-pix').textContent = String(summary.pixExpenses.length);
  document.getElementById('nav-badge-debts').textContent = String(state.debts.filter((d) => d.status !== 'Quitada').length);

  renderExpenseCategoriesDropdownAndManager();
  renderOverview(summary);
  renderCardsView(summary);
  renderPixAndIncomesView(summary);
  renderDebtsView();
  renderVaultView(summary);
  updateFirebaseStatusBadge();
}

function updateFirebaseStatusBadge() {
  const dot = document.getElementById('firebase-status-dot');
  const label = document.getElementById('firebase-status-text');
  if (activeUser) {
    if (dot) dot.classList.add('connected');
    if (label) label.textContent = getDisplayUserName(activeUser, activeProfile);
  } else {
    if (dot) dot.classList.remove('connected');
    if (label) label.textContent = 'Não autenticado';
  }
}

function setupKpiDropdownsAndHover() {
  const cards = document.querySelectorAll('.kpi-card-dropdown[data-kpi-dropdown]');
  const tooltip = document.getElementById('kpi-hover-tooltip');
  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const hideTooltip = () => {
    if (!tooltip) return;
    tooltip.classList.remove('visible');
    tooltip.setAttribute('aria-hidden', 'true');
  };

  const positionTooltip = (clientX, clientY) => {
    if (!tooltip) return;
    const offset = 14;
    const rect = tooltip.getBoundingClientRect();
    const tipW = rect.width || 235;
    const tipH = rect.height || 90;
    let left = clientX + offset;
    let top = clientY + offset;

    if (left + tipW > window.innerWidth - 12) {
      left = Math.max(12, clientX - tipW - offset);
    }
    if (top + tipH > window.innerHeight - 12) {
      top = Math.max(12, clientY - tipH - offset);
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  };

  const renderTooltipFor = (key) => {
    if (!tooltip) return;
    const items = kpiDropdownData[key] || [];
    if (!items.length) {
      tooltip.innerHTML = `<div class="kpi-hover-more" style="margin-top:0;padding-top:0;border-top:none">Nenhum item neste mês</div>`;
      return;
    }

    const preview = items.slice(0, 3);
    const remaining = items.length - preview.length;
    const rowsHtml = preview
      .map(
        (item) => `
      <div class="kpi-hover-row">
        <span class="kpi-hover-row-name">${escapeHtmlSafe(item.name)}</span>
        <span class="kpi-hover-row-val">${escapeHtmlSafe(item.value)}</span>
      </div>`
      )
      .join('');

    const footerText =
      remaining > 0
        ? `+${remaining} item(ns) • clique para ver todos`
        : 'Clique na caixa para expandir';

    tooltip.innerHTML = `${rowsHtml}<div class="kpi-hover-more">${footerText}</div>`;
  };

  const toggleCard = (card) => {
    const isOpen = card.classList.toggle('open');
    card.setAttribute('aria-expanded', String(isOpen));
    const listEl = card.querySelector('.kpi-dropdown-list');
    if (listEl) listEl.setAttribute('aria-hidden', String(!isOpen));
    hideTooltip();
    if (!isOpen) card.blur();
  };

  cards.forEach((card) => {
    const key = card.getAttribute('data-kpi-dropdown');

    card.addEventListener('click', () => toggleCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard(card);
      }
    });

    card.addEventListener('mouseenter', (e) => {
      if (!canHover() || card.classList.contains('open')) return;
      renderTooltipFor(key);
      if (tooltip) {
        tooltip.classList.add('visible');
        tooltip.setAttribute('aria-hidden', 'false');
        positionTooltip(e.clientX, e.clientY);
      }
    });

    card.addEventListener('mousemove', (e) => {
      if (!canHover() || card.classList.contains('open')) {
        hideTooltip();
        return;
      }
      if (tooltip && tooltip.classList.contains('visible')) {
        positionTooltip(e.clientX, e.clientY);
      }
    });

    card.addEventListener('mouseleave', hideTooltip);
  });

  window.addEventListener('scroll', hideTooltip, { passive: true });
}

// Setup Event Listeners
function initApp() {
  // Top Tabs em Ciclo
  document.querySelectorAll('[data-cycle-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const tabId = tabBtn.getAttribute('data-cycle-tab');
      if (tabId) selectCycleTab(tabId);
    });
  });

  // Caixas KPI como Dropdown + Pré-visualização flutuante no Hover
  setupKpiDropdownsAndHover();

  // Botão "Menu" na Sidebar (Expandir / Recolher exibindo apenas ícones)
  const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  const appShellEl = document.querySelector('.app-shell');
  const SIDEBAR_COLLAPSED_KEY = 'cf_sidebar_collapsed';
  if (sidebarToggleBtn && appShellEl) {
    const applySidebarCollapsed = (collapsed) => {
      appShellEl.classList.toggle('sidebar-collapsed', collapsed);
      sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed));
    };
    const savedCollapsed = localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    applySidebarCollapsed(savedCollapsed);
    sidebarToggleBtn.addEventListener('click', () => {
      const next = !appShellEl.classList.contains('sidebar-collapsed');
      applySidebarCollapsed(next);
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch (_) {}
      sidebarToggleBtn.blur();
    });
  }

  // Sincroniza altura real da Topbar ao carregar e redimensionar
  syncTopbarHeight();
  window.addEventListener('resize', syncTopbarHeight, { passive: true });

  // Modal Global de Confirmação nas Decisões
  const decisionBackdrop = document.getElementById('decision-confirm-backdrop');
  const decisionConfirmBtn = document.getElementById('decision-modal-confirm-btn');
  const decisionCancelBtn = document.getElementById('decision-modal-cancel-btn');
  const decisionInput = document.getElementById('decision-modal-input');

  if (decisionConfirmBtn) {
    decisionConfirmBtn.addEventListener('click', () => {
      if (decisionModalResolver) decisionModalResolver(true);
    });
  }

  if (decisionCancelBtn) {
    decisionCancelBtn.addEventListener('click', () => {
      if (decisionModalResolver) decisionModalResolver(false);
    });
  }

  if (decisionBackdrop) {
    decisionBackdrop.addEventListener('click', (e) => {
      if (e.target === decisionBackdrop && decisionModalResolver) {
        decisionModalResolver(false);
      }
    });
  }

  if (decisionInput) {
    decisionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (decisionModalResolver) decisionModalResolver(true);
      }
    });
  }

  const toggleScheduleAllBtn = document.getElementById('toggle-schedule-all-btn');
  if (toggleScheduleAllBtn) {
    toggleScheduleAllBtn.addEventListener('click', () => {
      showAllScheduleItems = !showAllScheduleItems;
      renderOverview(getMonthSummary(selectedMonth));
    });
  }

  const prevCarouselBtn = document.getElementById('schedule-carousel-prev');
  const nextCarouselBtn = document.getElementById('schedule-carousel-next');
  const scheduleGrid = document.getElementById('due-schedule-grid');

  if (prevCarouselBtn) {
    prevCarouselBtn.addEventListener('click', () => {
      scrollToScheduleSlide(currentScheduleSlide - 1);
    });
  }

  if (nextCarouselBtn) {
    nextCarouselBtn.addEventListener('click', () => {
      scrollToScheduleSlide(currentScheduleSlide + 1);
    });
  }

  if (scheduleGrid) {
    scheduleGrid.addEventListener(
      'scroll',
      () => {
        if (showAllScheduleItems) return;
        const cards = Array.from(scheduleGrid.querySelectorAll('.schedule-kpi-card'));
        if (cards.length === 0) return;
        let closestIdx = 0;
        let minDistance = Infinity;
        cards.forEach((card, idx) => {
          const dist = Math.abs(card.offsetLeft - scheduleGrid.offsetLeft - scheduleGrid.scrollLeft);
          if (dist < minDistance) {
            minDistance = dist;
            closestIdx = idx;
          }
        });
        currentScheduleSlide = closestIdx;
        document.querySelectorAll('#schedule-carousel-dots .schedule-carousel-dot').forEach((dot, idx) => {
          dot.classList.toggle('active', idx === closestIdx);
        });
      },
      { passive: true }
    );
  }

  // Set default dates in forms
  document.querySelectorAll('input[type="date"]').forEach((inp) => {
    if (!inp.value) inp.value = todayISO();
  });
  const debtMonthInput = document.getElementById('debt-start-month');
  if (debtMonthInput && !debtMonthInput.value) {
    debtMonthInput.value = selectedMonth;
  }

  // Inicializa o serviço de autenticação
  authService.init();

  // Tabs do Modal de Autenticação (Entrar vs Criar Conta)
  const tabLogin = document.getElementById('auth-tab-login');
  const tabRegister = document.getElementById('auth-tab-register');
  const formLogin = document.getElementById('form-auth-login');
  const formRegister = document.getElementById('form-auth-register');

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    showAuthStep('login');
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    showAuthStep('register');
  });

  // Preenche o último e-mail usado para evitar erro de autofill em branco no celular
  const loginEmailEl = document.getElementById('login-email');
  try {
    const savedEmail = localStorage.getItem('app_financeiro_last_email');
    if (loginEmailEl && savedEmail && !loginEmailEl.value) {
      loginEmailEl.value = savedEmail;
    }
  } catch (_) {}

  // Form: Login -> Verifica se já marcou "Permanecer"; caso contrário, pede 2FA + "Permanecer conectado?"
  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('login-feedback');
    feedback.textContent = 'Autenticando...';
    feedback.style.color = 'var(--amber)';

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    try {
      if (email) localStorage.setItem('app_financeiro_last_email', email);
    } catch (_) {}

    pendingAuthFlow = true;
    try {
      const { user, profile } = await authService.loginUser(email, password);
      activeUser = user;
      activeProfile = profile;
      feedback.textContent = '';

      const stayPref = localStorage.getItem(`${STAY_CONNECTED_PREFIX}${user.uid}`);
      if (stayPref === 'true') {
        pendingAuthFlow = false;
        sessionStorage.setItem(`${SESSION_VERIFIED_PREFIX}${user.uid}`, 'true');
        unlockAuthenticatedApp(user, profile);
      } else {
        const fb2fa = document.getElementById('auth-2fa-feedback');
        showAuthStep('2fa');
        await dispatchRealVerification('gmail', email, fb2fa, '2fa');
      }
    } catch (err) {
      pendingAuthFlow = false;
      feedback.textContent = `Erro: ${err.message}`;
      feedback.style.color = 'var(--coral)';
    }
  });

  // Form: Registro (Nome, Idade, Telefone/WhatsApp, Gmail e Senha) -> Pede 2FA + "Permanecer conectado?"
  formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('reg-feedback');
    feedback.textContent = 'Criando conta no Firebase...';
    feedback.style.color = 'var(--amber)';

    const name = document.getElementById('reg-name').value.trim();
    const age = parseInt(document.getElementById('reg-age').value, 10);
    const phone = document.getElementById('reg-phone').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    pendingAuthFlow = true;
    try {
      state = getInitialSeedData();
      const { user, profile } = await authService.registerUser({ name, age, phone, email, password }, getInitialSeedData());
      activeUser = user;
      activeProfile = profile;
      feedback.textContent = '';

      const fb2fa = document.getElementById('auth-2fa-feedback');
      showAuthStep('2fa');
      await dispatchRealVerification('gmail', email, fb2fa, '2fa');
    } catch (err) {
      pendingAuthFlow = false;
      feedback.textContent = `Erro: ${err.message}`;
      feedback.style.color = 'var(--coral)';
    }
  });

  // Botão pequeno de texto para reenviar verificação 2FA no Gmail
  document.querySelectorAll('[data-send-2fa]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const fb2fa = document.getElementById('auth-2fa-feedback');
      const dest = (activeUser && activeUser.email) || document.getElementById('login-email').value || '';
      await dispatchRealVerification('gmail', dest, fb2fa, '2fa');
    });
  });

  // Confirmar verificação 2FA realizada no Gmail
  const verify2faBtn = document.getElementById('verify-2fa-btn');
  if (verify2faBtn) {
    verify2faBtn.addEventListener('click', async () => {
      const fb2fa = document.getElementById('auth-2fa-feedback');
      fb2fa.textContent = 'Verificando confirmação do seu Gmail...';
      fb2fa.style.color = 'var(--amber)';

      const emailVerified = await authService.checkFirebaseEmailVerified();
      if (emailVerified) {
        fb2fa.textContent = '';
        showAuthStep('stay');
        return;
      }

      fb2fa.textContent =
        'A mensagem foi enviada e ainda aguarda confirmação no seu Gmail (verifique a Caixa de Entrada ou Spam, clique no link recebido e toque novamente em Confirmar Verificação).';
      fb2fa.style.color = 'var(--coral)';
    });
  }

  const cancel2faBtn = document.getElementById('cancel-2fa-btn');
  if (cancel2faBtn) {
    cancel2faBtn.addEventListener('click', async () => {
      pendingAuthFlow = false;
      await authService.logout();
      showAuthStep('login');
    });
  }

  // Botões "Permanecer conectado?": "Permanecer" vs "Não manter conectado"
  const stayYesBtn = document.getElementById('stay-connected-yes-btn');
  const stayNoBtn = document.getElementById('stay-connected-no-btn');

  if (stayYesBtn) {
    stayYesBtn.addEventListener('click', () => {
      pendingAuthFlow = false;
      if (activeUser) {
        localStorage.setItem(`${STAY_CONNECTED_PREFIX}${activeUser.uid}`, 'true');
        sessionStorage.setItem(`${SESSION_VERIFIED_PREFIX}${activeUser.uid}`, 'true');
        unlockAuthenticatedApp(activeUser, activeProfile);
      }
    });
  }

  if (stayNoBtn) {
    stayNoBtn.addEventListener('click', () => {
      pendingAuthFlow = false;
      if (activeUser) {
        localStorage.setItem(`${STAY_CONNECTED_PREFIX}${activeUser.uid}`, 'false');
        sessionStorage.setItem(`${SESSION_VERIFIED_PREFIX}${activeUser.uid}`, 'true');
        unlockAuthenticatedApp(activeUser, activeProfile);
      }
    });
  }

  // Fluxo "Esqueci minha senha" (envia verificação direto para o Gmail)
  const openForgotBtn = document.getElementById('open-forgot-password-btn');
  const backToLoginBtn = document.getElementById('back-to-login-btn');
  const forgotFeedback = document.getElementById('forgot-feedback');

  if (openForgotBtn) {
    openForgotBtn.addEventListener('click', () => {
      const forgotIdEl = document.getElementById('forgot-identifier');
      if (forgotIdEl) {
        forgotIdEl.value = document.getElementById('login-email').value.trim();
      }
      if (forgotFeedback) forgotFeedback.textContent = '';
      showAuthStep('forgot');
    });
  }

  if (backToLoginBtn) {
    backToLoginBtn.addEventListener('click', () => {
      showAuthStep('login');
    });
  }

  document.querySelectorAll('[data-send-forgot]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const identifier = document.getElementById('forgot-identifier').value.trim();
      if (!identifier) {
        forgotFeedback.textContent = 'Informe seu Gmail primeiro.';
        forgotFeedback.style.color = 'var(--coral)';
        return;
      }
      const record = await authService.lookupAccountByIdentifier(identifier);
      const dest = (record && record.email) || identifier;
      await dispatchRealVerification('gmail', dest, forgotFeedback, 'forgot');
    });
  });

  // Botão Sair da Conta com Modal de Confirmação
  document.getElementById('user-logout-btn').addEventListener('click', async () => {
    const { confirmed } = await openDecisionModal({
      title: 'Sair da Conta',
      message: 'Deseja encerrar sua sessão atual e sair da conta?',
      confirmText: 'Sim, Sair',
      variant: 'warning'
    });
    if (!confirmed) return;
    if (activeUser) {
      sessionStorage.removeItem(`${SESSION_VERIFIED_PREFIX}${activeUser.uid}`);
    }
    await authService.logout();
  });

  // View de Configurações (Hub Principal + Dados do Usuário + Hub de Design + Fontes + Paleta de Cores)
  const openSettingsBtn = document.getElementById('open-settings-btn');
  const settingsForm = document.getElementById('form-user-settings');
  const settingsFeedback = document.getElementById('settings-feedback');
  let settingsSubviewTimer = null;

  const openSettingsSubview = (subviewId) => {
    const currentSub = document.querySelector('#settings-view .settings-subview.active');
    const targetSub = document.getElementById(subviewId);
    if (!targetSub) return;
    if (currentSub === targetSub) return;

    if (settingsSubviewTimer) {
      clearTimeout(settingsSubviewTimer);
      settingsSubviewTimer = null;
    }

    if (currentSub) {
      currentSub.classList.remove('subview-fading-in');
      currentSub.classList.add('subview-fading-out');
      settingsSubviewTimer = setTimeout(() => {
        document.querySelectorAll('#settings-view .settings-subview').forEach((sub) => {
          sub.classList.remove('active', 'subview-fading-out', 'subview-fading-in');
        });
        targetSub.classList.add('active', 'subview-fading-in');
        settingsSubviewTimer = setTimeout(() => {
          targetSub.classList.remove('subview-fading-in');
          settingsSubviewTimer = null;
        }, 240);
      }, 160);
    } else {
      targetSub.classList.add('active', 'subview-fading-in');
    }
  };

  const populateSettingsData = () => {
    const nameInput = document.getElementById('settings-name');
    const ageInput = document.getElementById('settings-age');
    const phoneInput = document.getElementById('settings-phone');
    const emailInput = document.getElementById('settings-email');
    if (nameInput) {
      nameInput.value = (activeProfile && activeProfile.name) || (activeUser && activeUser.displayName) || '';
    }
    if (ageInput) {
      ageInput.value = activeProfile && activeProfile.age != null ? activeProfile.age : '';
    }
    if (phoneInput) {
      phoneInput.value = (activeProfile && activeProfile.phone) || '';
    }
    if (emailInput) {
      emailInput.value = (activeUser && activeUser.email) || '';
    }

    const msgCfg = authService.getMessagingConfig();
    const ejsService = document.getElementById('cfg-emailjs-service');
    const ejsTemplate = document.getElementById('cfg-emailjs-template');
    const ejsKey = document.getElementById('cfg-emailjs-key');
    const waUrl = document.getElementById('cfg-whatsapp-url');
    if (ejsService) ejsService.value = msgCfg.emailjsServiceId || '';
    if (ejsTemplate) ejsTemplate.value = msgCfg.emailjsTemplateId || '';
    if (ejsKey) ejsKey.value = msgCfg.emailjsPublicKey || '';
    if (waUrl) waUrl.value = msgCfg.whatsappWebhookUrl || '';

    if (settingsFeedback) {
      settingsFeedback.textContent = '';
    }
    applyFontSettings(state.fontSettings);
    applyColorSettings(state.colorSettings);
  };

  // Aplica as fontes e cores salvas logo na inicialização
  applyFontSettings(state.fontSettings);
  applyColorSettings(state.colorSettings);

  const settingsDropdown = document.getElementById('settings-view');
  const closeSettingsDropdownBtn = document.getElementById('close-settings-dropdown-btn');

  const closeSettingsDropdown = () => {
    if (!settingsDropdown || !settingsDropdown.classList.contains('open')) return;
    settingsDropdown.classList.remove('open');
    settingsDropdown.setAttribute('aria-hidden', 'true');
    if (openSettingsBtn) {
      openSettingsBtn.classList.remove('active');
      openSettingsBtn.setAttribute('aria-expanded', 'false');
      openSettingsBtn.blur();
    }
  };

  const openSettingsDropdown = () => {
    if (!settingsDropdown) return;
    populateSettingsData();
    openSettingsSubview('settings-hub');
    settingsDropdown.classList.add('open');
    settingsDropdown.setAttribute('aria-hidden', 'false');
    if (openSettingsBtn) {
      openSettingsBtn.classList.add('active');
      openSettingsBtn.setAttribute('aria-expanded', 'true');
    }
  };

  if (openSettingsBtn) {
    openSettingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (settingsDropdown && settingsDropdown.classList.contains('open')) {
        closeSettingsDropdown();
      } else {
        openSettingsDropdown();
      }
    });
  }

  if (closeSettingsDropdownBtn) {
    closeSettingsDropdownBtn.addEventListener('click', closeSettingsDropdown);
  }

  document.addEventListener('click', (e) => {
    if (!settingsDropdown || !settingsDropdown.classList.contains('open')) return;
    if (settingsDropdown.contains(e.target)) return;
    if (openSettingsBtn && openSettingsBtn.contains(e.target)) return;
    const confirmBackdrop = document.getElementById('decision-confirm-backdrop');
    if (confirmBackdrop && confirmBackdrop.contains(e.target)) return;
    closeSettingsDropdown();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && settingsDropdown && settingsDropdown.classList.contains('open')) {
      closeSettingsDropdown();
    }
  });

  // Controles de abertura e fechamento das gavetas deslizantes de formulário (abrem e fecham pela esquerda)
  document.querySelectorAll('[data-open-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFormDrawer(btn.getAttribute('data-open-drawer'));
    });
  });

  document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeFormDrawer();
    });
  });

  const drawerBackdrop = document.getElementById('form-drawer-backdrop');
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === drawerBackdrop) {
        closeFormDrawer();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (decisionModalResolver) {
        decisionModalResolver(false);
        return;
      }
      closeFormDrawer();
    }
  });

  document.querySelectorAll('[data-open-settings-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSub = btn.getAttribute('data-open-settings-sub');
      populateSettingsData();
      openSettingsSubview(targetSub);
    });
  });

  document.querySelectorAll('[data-back-settings-hub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openSettingsSubview('settings-hub');
    });
  });

  if (settingsForm) {
    settingsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('settings-name').value.trim();
      const age = document.getElementById('settings-age').value.trim();
      const phone = document.getElementById('settings-phone')
        ? document.getElementById('settings-phone').value.trim()
        : '';

      authService.saveMessagingConfig({
        emailjsServiceId: (document.getElementById('cfg-emailjs-service')?.value || '').trim(),
        emailjsTemplateId: (document.getElementById('cfg-emailjs-template')?.value || '').trim(),
        emailjsPublicKey: (document.getElementById('cfg-emailjs-key')?.value || '').trim(),
        whatsappWebhookUrl: (document.getElementById('cfg-whatsapp-url')?.value || '').trim()
      });

      if (!name) return;
      settingsFeedback.textContent = 'Salvando alterações...';
      settingsFeedback.style.color = 'var(--amber)';
      try {
        const updated = await authService.updateUserProfile({ name, age, phone });
        activeProfile = updated;
        updateFirebaseStatusBadge();
        settingsFeedback.textContent = 'Dados e configurações salvos com sucesso!';
        settingsFeedback.style.color = 'var(--emerald)';
      } catch (err) {
        settingsFeedback.textContent = `Erro ao salvar: ${err.message}`;
        settingsFeedback.style.color = 'var(--coral)';
      }
    });
  }

  const resetAllBtn = document.getElementById('reset-all-data-btn');
  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', async () => {
      const { confirmed } = await openDecisionModal({
        title: 'Zerar Todos os Dados da Conta',
        message: 'Tem certeza de que deseja apagar todos os lançamentos financeiros (entradas, saídas, cartões, dívidas e cofrinhos) desta conta? Esta ação não pode ser desfeita.',
        confirmText: 'Sim, Zerar Tudo',
        variant: 'danger'
      });
      if (!confirmed) return;
      const currentFonts = { ...DEFAULT_FONT_SETTINGS, ...(state.fontSettings || {}) };
      const currentColors = { ...DEFAULT_COLOR_SETTINGS, ...(state.colorSettings || {}) };
      state = getInitialSeedData();
      state.fontSettings = currentFonts;
      state.colorSettings = currentColors;
      persistAndRender();
      if (settingsFeedback) {
        settingsFeedback.textContent = 'Todos os lançamentos financeiros foram zerados.';
        settingsFeedback.style.color = 'var(--emerald)';
      }
    });
  }

  // Controles de Arraste (Sliders) para Tamanho das Fontes de Texto
  const fontSliderKeys = ['titles', 'body', 'buttons', 'inputs', 'numbers'];
  fontSliderKeys.forEach((key) => {
    const slider = document.getElementById(`font-slider-${key}`);
    if (!slider) return;
    slider.addEventListener('input', () => {
      state.fontSettings = {
        ...DEFAULT_FONT_SETTINGS,
        ...(state.fontSettings || {}),
        [key]: Number(slider.value)
      };
      applyFontSettings(state.fontSettings);
    });
    slider.addEventListener('change', () => {
      persistAndRender();
    });
  });

  const resetFontsBtn = document.getElementById('reset-fonts-btn');
  if (resetFontsBtn) {
    resetFontsBtn.addEventListener('click', async () => {
      const { confirmed } = await openDecisionModal({
        title: 'Restaurar Tamanho das Fontes',
        message: 'Deseja restaurar o tamanho de todas as fontes de texto para o padrão original?',
        confirmText: 'Restaurar Padrão',
        variant: 'warning'
      });
      if (!confirmed) return;
      state.fontSettings = { ...DEFAULT_FONT_SETTINGS };
      applyFontSettings(state.fontSettings);
      persistAndRender();
    });
  }

  // Controles de Paleta de Cores do Aplicativo (Temas Prontos e Seletores Individuais)
  document.querySelectorAll('[data-color-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const presetKey = btn.getAttribute('data-color-preset');
      const preset = COLOR_PRESETS[presetKey] || DEFAULT_COLOR_SETTINGS;
      state.colorSettings = { ...preset };
      applyColorSettings(state.colorSettings);
      persistAndRender();
    });
  });

  const colorPickerKeys = ['accent', 'btnText', 'bgPrimary', 'bgSecondary', 'bgCard', 'bgInput', 'textPrimary', 'textSecondary'];
  colorPickerKeys.forEach((key) => {
    const picker = document.getElementById(`color-picker-${key}`);
    if (!picker) return;
    picker.addEventListener('input', () => {
      state.colorSettings = {
        ...DEFAULT_COLOR_SETTINGS,
        ...(state.colorSettings || {}),
        [key]: picker.value
      };
      applyColorSettings(state.colorSettings);
    });
    picker.addEventListener('change', () => {
      persistAndRender();
    });
  });

  const resetColorsBtn = document.getElementById('reset-colors-btn');
  if (resetColorsBtn) {
    resetColorsBtn.addEventListener('click', async () => {
      const { confirmed } = await openDecisionModal({
        title: 'Restaurar Paleta de Cores',
        message: 'Deseja restaurar todas as cores do aplicativo para o tema Esmeralda Dark padrão?',
        confirmText: 'Restaurar Cores',
        variant: 'warning'
      });
      if (!confirmed) return;
      state.colorSettings = { ...DEFAULT_COLOR_SETTINGS };
      applyColorSettings(state.colorSettings);
      persistAndRender();
    });
  }

  // Sidebar navigation
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-target'));
    });
  });

  // Month Navigation
  document.getElementById('prev-month-btn').addEventListener('click', () => {
    selectedMonth = shiftMonth(selectedMonth, -1);
    renderAll();
  });
  document.getElementById('next-month-btn').addEventListener('click', () => {
    selectedMonth = shiftMonth(selectedMonth, 1);
    renderAll();
  });

  // Pie Chart Mode Toggle (Por Origem vs Por Categoria)
  document.querySelectorAll('[data-pie-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pieMode = btn.getAttribute('data-pie-mode');
      document.querySelectorAll('[data-pie-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      renderAll();
    });
  });

  // Form: Add Credit Card
  document.getElementById('form-add-card').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('card-name').value.trim();
    const limit = parseFloat(document.getElementById('card-limit').value);
    const closingDay = parseInt(document.getElementById('card-closing').value, 10);
    const dueDay = parseInt(document.getElementById('card-due').value, 10);
    const color = document.getElementById('card-color').value;

    if (!name || isNaN(limit)) return;
    state.cards.push({
      id: `card-${Date.now()}`,
      name,
      limit,
      closingDay: closingDay || 5,
      dueDay: dueDay || 12,
      color,
      paidMonths: []
    });
    e.target.reset();
    persistAndRender();
    closeFormDrawer();
  });

  // Toggle installments field when card expense mode is Debit vs Credit
  const cardModeEl = document.getElementById('card-expense-mode');
  const cardInstGroup = document.getElementById('card-installments-group');
  if (cardModeEl && cardInstGroup) {
    const syncCardMode = () => {
      cardInstGroup.style.display = cardModeEl.value === 'debit' ? 'none' : '';
    };
    cardModeEl.addEventListener('change', syncCardMode);
    syncCardMode();
  }

  // Form: Add Card Expense (Crédito ou Débito)
  document.getElementById('form-add-card-expense').addEventListener('submit', (e) => {
    e.preventDefault();
    const cardId = document.getElementById('card-expense-cardId').value;
    const mode = document.getElementById('card-expense-mode')
      ? document.getElementById('card-expense-mode').value
      : 'credit';
    const description = document.getElementById('card-expense-desc').value.trim();
    const amount = parseFloat(document.getElementById('card-expense-amount').value);
    const category = document.getElementById('card-expense-category').value;
    const installments = mode === 'debit' ? 'À vista (Débito)' : document.getElementById('card-expense-installments').value.trim() || '1x';
    const date = document.getElementById('card-expense-date').value || todayISO();

    if (!cardId || !description || isNaN(amount)) return;
    state.cardExpenses.push({
      id: `ce-${Date.now()}`,
      cardId,
      mode,
      description,
      amount,
      category,
      installments,
      date,
      month: selectedMonth
    });
    e.target.reset();
    document.getElementById('card-expense-date').value = todayISO();
    if (cardModeEl && cardInstGroup) cardInstGroup.style.display = '';
    persistAndRender();
    closeFormDrawer();
  });

  // Gerenciador de Categorias de Gastos (em "Saídas" -> "Registrar Gasto")
  const toggleManageCatBtn = document.getElementById('toggle-manage-categories-btn');
  const closeManageCatBtn = document.getElementById('close-manage-categories-btn');
  const catManagerPanel = document.getElementById('category-manager-panel');
  const emojiPickerBtn = document.getElementById('cat-emoji-picker-btn');
  const emojiPalette = document.getElementById('cat-emoji-palette');
  const saveCategoryBtn = document.getElementById('save-category-btn');
  const cancelEditCatBtn = document.getElementById('cancel-edit-category-btn');
  const catNameInput = document.getElementById('cat-name-input');

  if (toggleManageCatBtn && catManagerPanel) {
    toggleManageCatBtn.addEventListener('click', () => {
      const isOpen = catManagerPanel.style.display !== 'none';
      catManagerPanel.style.display = isOpen ? 'none' : 'flex';
      if (!isOpen) {
        resetCategoryFormState();
        renderExpenseCategoriesDropdownAndManager();
      }
    });
  }

  if (closeManageCatBtn && catManagerPanel) {
    closeManageCatBtn.addEventListener('click', () => {
      catManagerPanel.style.display = 'none';
      resetCategoryFormState();
    });
  }

  if (emojiPickerBtn && emojiPalette) {
    emojiPickerBtn.addEventListener('click', () => {
      const isVisible = emojiPalette.style.display !== 'none';
      emojiPalette.style.display = isVisible ? 'none' : 'grid';
    });
  }

  if (cancelEditCatBtn) {
    cancelEditCatBtn.addEventListener('click', () => {
      resetCategoryFormState();
      renderExpenseCategoriesDropdownAndManager();
    });
  }

  const handleSaveExpenseCategory = () => {
    if (!catNameInput) return;
    const rawName = catNameInput.value.trim();
    if (!rawName) {
      catNameInput.focus();
      return;
    }
    const categories = ensureExpenseCategories();
    const emoji = resolveCategoryIconKey(selectedCategoryEmoji);
    let newSelectedValue = rawName;

    if (editingCategoryId) {
      const target = categories.find((c) => c.id === editingCategoryId);
      if (target) {
        const oldLabel = formatCategoryOptionLabel(target);
        const oldNameOnly = target.name;
        target.name = rawName;
        target.emoji = emoji;
        newSelectedValue = formatCategoryOptionLabel(target);
        // Atualiza gastos existentes que usavam o nome antigo da categoria
        state.pixExpenses.forEach((p) => {
          if (p.category === oldLabel || p.category === oldNameOnly) {
            p.category = newSelectedValue;
          }
        });
      }
    } else {
      const newCat = {
        id: `cat-${Date.now()}`,
        name: rawName,
        emoji
      };
      categories.push(newCat);
      newSelectedValue = formatCategoryOptionLabel(newCat);
    }

    resetCategoryFormState();
    persistAndRender();
    const selectEl = document.getElementById('pix-category');
    if (selectEl) {
      selectEl.value = newSelectedValue;
    }
  };

  if (saveCategoryBtn) {
    saveCategoryBtn.addEventListener('click', handleSaveExpenseCategory);
  }

  if (catNameInput) {
    catNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSaveExpenseCategory();
      }
    });
  }

  // Form: Add Pix / Dinheiro Expense
  document.getElementById('form-add-pix').addEventListener('submit', (e) => {
    e.preventDefault();
    const description = document.getElementById('pix-desc').value.trim();
    const recipient = document.getElementById('pix-recipient').value.trim();
    const amount = parseFloat(document.getElementById('pix-amount').value);
    const category = document.getElementById('pix-category').value;
    const date = document.getElementById('pix-date').value || todayISO();

    if (!description || isNaN(amount)) return;
    state.pixExpenses.push({
      id: `pix-${Date.now()}`,
      description,
      recipient,
      amount,
      category,
      date,
      month: selectedMonth
    });
    e.target.reset();
    document.getElementById('pix-date').value = todayISO();
    persistAndRender();
    closeFormDrawer();
  });

  // Income form: toggle recurring (Salário Fixo) vs single-date fields
  const incomeCategoryEl = document.getElementById('income-category');
  const incomeRuleTypeEl = document.getElementById('income-rule-type');
  const incomeRuleDayEl = document.getElementById('income-rule-day');
  const applyIncomeFormMode = () => {
    const isSalary = incomeCategoryEl.value === 'Salário';
    document.getElementById('income-recurring-group').style.display = isSalary ? '' : 'none';
    document.getElementById('income-single-date-group').style.display = isSalary ? 'none' : '';
    const isBusiness = incomeRuleTypeEl.value === 'businessDay';
    document.getElementById('income-rule-day-label').textContent = isBusiness
      ? 'Qual dia útil? (ex: 5)'
      : 'Qual dia do mês? (ex: 20)';
    incomeRuleDayEl.max = isBusiness ? 23 : 31;
    const startEl = document.getElementById('income-start-month');
    if (!startEl.value) startEl.value = selectedMonth;
    const dateEl = document.getElementById('income-date');
    if (!dateEl.value) dateEl.value = todayISO();
  };
  incomeCategoryEl.addEventListener('change', applyIncomeFormMode);
  incomeRuleTypeEl.addEventListener('change', () => {
    incomeRuleDayEl.value = incomeRuleTypeEl.value === 'businessDay' ? 5 : 20;
    applyIncomeFormMode();
  });
  applyIncomeFormMode();

  // Form: Add Income (Entrada / Lucro Bruto)
  document.getElementById('form-add-income').addEventListener('submit', (e) => {
    e.preventDefault();
    const description = document.getElementById('income-desc').value.trim();
    const amount = parseFloat(document.getElementById('income-amount').value);
    const category = incomeCategoryEl.value;

    if (!description || isNaN(amount)) return;

    if (category === 'Salário') {
      const ruleType = incomeRuleTypeEl.value === 'fixedDay' ? 'fixedDay' : 'businessDay';
      const maxDay = ruleType === 'businessDay' ? 23 : 31;
      const day = Math.min(Math.max(parseInt(incomeRuleDayEl.value, 10) || (ruleType === 'businessDay' ? 5 : 20), 1), maxDay);
      const startMonth = document.getElementById('income-start-month').value || selectedMonth;
      state.recurringIncomes = Array.isArray(state.recurringIncomes) ? state.recurringIncomes : [];
      state.recurringIncomes.push({
        id: `ri-${Date.now()}`,
        description,
        amount,
        category: 'Salário',
        ruleType,
        day,
        startMonth,
        skippedMonths: [],
        overrides: {}
      });
    } else {
      const date = document.getElementById('income-date').value || todayISO();
      state.incomes.push({
        id: `inc-${Date.now()}`,
        description,
        amount,
        category,
        date,
        month: selectedMonth
      });
    }
    e.target.reset();
    incomeRuleDayEl.value = 5;
    document.getElementById('income-start-month').value = selectedMonth;
    document.getElementById('income-date').value = todayISO();
    applyIncomeFormMode();
    persistAndRender();
    closeFormDrawer();
  });

  // Form: Add Debt
  document.getElementById('form-add-debt').addEventListener('submit', (e) => {
    e.preventDefault();
    const creditor = document.getElementById('debt-creditor').value.trim();
    const totalAmount = parseFloat(document.getElementById('debt-total').value);
    const paidAmount = parseFloat(document.getElementById('debt-paid').value) || 0;
    const monthlyInstallment = parseFloat(document.getElementById('debt-installment').value) || 0;
    const totalMonths = parseInt(document.getElementById('debt-total-months').value, 10) || 1;
    const startMonth = document.getElementById('debt-start-month').value || selectedMonth;
    const dueDay = parseInt(document.getElementById('debt-due-day').value, 10) || 10;

    if (!creditor || isNaN(totalAmount)) return;
    state.debts.push({
      id: `debt-${Date.now()}`,
      creditor,
      totalAmount,
      paidAmount,
      monthlyInstallment,
      totalMonths,
      startMonth,
      dueDay,
      paidMonths: [],
      status: paidAmount >= totalAmount ? 'Quitada' : 'Ativa',
      includeInCycle: true
    });
    e.target.reset();
    document.getElementById('debt-start-month').value = selectedMonth;
    persistAndRender();
    closeFormDrawer();
  });

  // Form: Add Vault Goal (Criar Caixinha com nome, descrição, mínimo mensal e dia de alerta)
  document.getElementById('form-add-vault-goal').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('vault-goal-name').value.trim();
    const description = document.getElementById('vault-goal-desc').value.trim();
    const minMonthly = parseFloat(document.getElementById('vault-min-monthly').value) || 0;
    const dueDay = parseInt(document.getElementById('vault-due-day').value, 10) || 10;
    const targetAmount = parseFloat(document.getElementById('vault-target-amount').value) || 0;
    const initialBalance = parseFloat(document.getElementById('vault-initial-balance').value) || 0;

    if (!name) return;
    state.vaultGoals = Array.isArray(state.vaultGoals) ? state.vaultGoals : [];
    state.vaultGoals.push({
      id: `vg-${Date.now()}`,
      name,
      description,
      minMonthly,
      dueDay,
      targetAmount,
      initialBalance,
      createdAt: new Date().toISOString()
    });
    e.target.reset();
    document.getElementById('vault-due-day').value = 10;
    document.getElementById('vault-initial-balance').value = 0;
    persistAndRender();
    closeFormDrawer();
  });

  // Form: Vault Movement (Depósito confirmado que desconta do bruto no mês / Resgate manual)
  document.getElementById('form-vault-movement').addEventListener('submit', (e) => {
    e.preventDefault();
    const goalId = document.getElementById('vault-move-goalId').value;
    const type = document.getElementById('vault-move-type').value;
    const amount = parseFloat(document.getElementById('vault-move-amount').value);
    const description = document.getElementById('vault-move-desc').value.trim();
    const date = document.getElementById('vault-move-date').value || todayISO();

    if (!goalId || isNaN(amount) || !description) return;
    state.vaultMovements = Array.isArray(state.vaultMovements) ? state.vaultMovements : [];
    state.vaultMovements.push({
      id: `vm-${Date.now()}`,
      goalId,
      type,
      amount,
      description,
      date,
      month: selectedMonth
    });
    e.target.reset();
    document.getElementById('vault-move-date').value = todayISO();
    persistAndRender();
    closeFormDrawer();
  });

  renderAll();
  setupPWA();
}

function setupPWA() {
  // Registra o Service Worker para habilitar instalação como App (PWA) no Google Chrome
  if ('serviceWorker' in navigator) {
    const registerSW = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
        console.warn('Falha ao registrar Service Worker:', err);
      });
    };
    if (document.readyState === 'complete') {
      registerSW();
    } else {
      window.addEventListener('load', registerSW, { once: true });
    }
  }

  const installBtn = document.getElementById('pwa-install-btn');
  if (!installBtn) return;

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isStandalone) {
    installBtn.style.display = 'none';
    return;
  }

  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installBtn.style.display = 'inline-flex';
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch (_) {
      // Ignora cancelamento
    }
    deferredInstallPrompt = null;
    installBtn.style.display = 'none';
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installBtn.style.display = 'none';
  });
}

document.addEventListener('DOMContentLoaded', initApp);
