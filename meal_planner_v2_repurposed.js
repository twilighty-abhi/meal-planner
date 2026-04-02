const STORAGE_KEY = 'mealPlannerState.v2';
const APP_STATE_KEY = 'mealPlannerAppState.v2';
const EXPORT_FILE_NAME = 'meal-planner-state.json';
const HISTORY_LIMIT = 60;
const DEFAULT_SERVINGS = 2;
const MAX_SNAPSHOTS = 12;
const WEEK_KEYS = ['a', 'b'];

const DRAG_RULES = [
  { container: '.day-card', item: '.meal-slot', axis: 'y' },
  { container: '.reuse-flow', item: '.reuse-card', axis: 'y' },
  { container: '.grocery-items', item: '.grocery-item', axis: 'x' },
  { container: '.tip-list', item: 'li', axis: 'y' },
  { container: '.library-list', item: '.library-meal', axis: 'y' }
];

const EDITABLE_SELECTORS = [
  '.section-label',
  '.note-box',
  '.day-head',
  '.dsub',
  '.meal-type',
  '.meal-name',
  '.meal-note',
  '.meal-tag',
  '.legend-item',
  '.rc-head',
  '.rc-badge',
  '.reuse-step',
  '.card-title',
  '.gs-head',
  '.grocery-item',
  '.tip-list li span',
  '.cl',
  '.cs',
  '.cv'
].join(',');

const DEFAULT_PRICES = {
  eggs: 8,
  chicken: 0.35,
  fish: 0.45,
  rice: 0.08,
  matta_rice: 0.09,
  onion: 3,
  tomato: 3,
  potato: 2,
  mushroom: 0.25,
  curd: 0.16,
  bread: 45,
  banana: 6,
  milk: 28,
  oats: 0.16,
  coconut: 35,
  appam: 12,
  puttu: 12,
  idli: 8,
  atta: 0.07,
  dal: 0.18,
  rajma: 0.2,
  mixed_veg: 0.12
};

const ESTIMATE_KEYWORDS = [
  { key: /egg/i, calories: 220, protein: 14, prepMins: 8, cookMins: 15, cost: 40 },
  { key: /chicken/i, calories: 360, protein: 28, prepMins: 15, cookMins: 35, cost: 130 },
  { key: /fish/i, calories: 300, protein: 24, prepMins: 12, cookMins: 30, cost: 140 },
  { key: /dal|rajma|kadala/i, calories: 250, protein: 11, prepMins: 10, cookMins: 30, cost: 60 },
  { key: /fried rice|rice/i, calories: 330, protein: 8, prepMins: 8, cookMins: 22, cost: 45 },
  { key: /roti|atta/i, calories: 270, protein: 7, prepMins: 10, cookMins: 20, cost: 35 },
  { key: /idli|appam|puttu/i, calories: 280, protein: 6, prepMins: 5, cookMins: 5, cost: 30 },
  { key: /banana|toast|bread/i, calories: 220, protein: 6, prepMins: 3, cookMins: 5, cost: 30 },
  { key: /curd/i, calories: 180, protein: 7, prepMins: 2, cookMins: 3, cost: 25 }
];

const GROCERY_CATALOG = [
  { match: /egg/i, items: [{ key: 'eggs', label: 'eggs', qty: 2, unit: 'pcs', section: 'Protein' }] },
  { match: /chicken/i, items: [{ key: 'chicken', label: 'chicken', qty: 180, unit: 'g', section: 'Protein' }] },
  { match: /fish/i, items: [{ key: 'fish', label: 'fish', qty: 180, unit: 'g', section: 'Protein' }] },
  { match: /rice|fried rice|ghee rice/i, items: [{ key: 'rice', label: 'rice', qty: 120, unit: 'g', section: 'Grains' }] },
  { match: /matta/i, items: [{ key: 'matta_rice', label: 'matta rice', qty: 120, unit: 'g', section: 'Grains' }] },
  { match: /dal|sambar|kadala/i, items: [{ key: 'dal', label: 'toor dal', qty: 70, unit: 'g', section: 'Grains' }] },
  { match: /rajma/i, items: [{ key: 'rajma', label: 'rajma', qty: 80, unit: 'g', section: 'Grains' }] },
  { match: /roti/i, items: [{ key: 'atta', label: 'atta', qty: 90, unit: 'g', section: 'Grains' }] },
  { match: /mushroom/i, items: [{ key: 'mushroom', label: 'mushroom', qty: 120, unit: 'g', section: 'Vegetables' }] },
  { match: /potato/i, items: [{ key: 'potato', label: 'potato', qty: 120, unit: 'g', section: 'Vegetables' }] },
  { match: /banana/i, items: [{ key: 'banana', label: 'banana', qty: 1, unit: 'pcs', section: 'Fruits' }] },
  { match: /bread|toast/i, items: [{ key: 'bread', label: 'bread', qty: 2, unit: 'slices', section: 'Bakery' }] },
  { match: /curd|raita/i, items: [{ key: 'curd', label: 'curd', qty: 80, unit: 'g', section: 'Dairy' }] },
  { match: /idli/i, items: [{ key: 'idli', label: 'idli', qty: 2, unit: 'pcs', section: 'Shop' }] },
  { match: /appam/i, items: [{ key: 'appam', label: 'appam', qty: 2, unit: 'pcs', section: 'Shop' }] },
  { match: /puttu/i, items: [{ key: 'puttu', label: 'puttu', qty: 1, unit: 'pcs', section: 'Shop' }] }
];

const DEFAULT_APP_STATE = {
  version: 2,
  peopleCount: 2,
  weekStartDates: {
    a: '',
    b: ''
  },
  mealMeta: {},
  pantry: {},
  prices: {},
  bought: {},
  library: [],
  batchDone: {},
  snapshots: [],
  syncNotes: ''
};

let state = loadAppState();
let draggedItem = null;
let draggedLibraryMealId = null;
let draggedFromDayCard = null;
let selectedBlock = null;
let selectedDayCard = null;
let selectedGroceryContainer = null;
let saveTimer = null;
let historyStack = [];
let historyIndex = -1;
let isApplyingHistory = false;
let groceryCache = null;

loadPlannerState();
setupEditableBoard();
ensureDataIntegrity();
ensureEditorTools();
ensureFeaturePanel();
initializeHistory();
refreshPlannerIntelligence();

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
  return prefix + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function parseDateInput(value) {
  if (!value) {
    return null;
  }
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some(part => !Number.isFinite(part))) {
    return null;
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function addDays(date, count) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + count);
  return copy;
}

function getSundayOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() - copy.getDay());
  return copy;
}

function formatShortDate(date) {
  return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
}

function formatLongDate(date) {
  return date.toLocaleDateString(undefined, { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' });
}

function isSameDate(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function getDefaultWeekStartDates() {
  const baseSunday = getSundayOfWeek(new Date());
  return {
    a: formatDateInput(baseSunday),
    b: formatDateInput(addDays(baseSunday, 7))
  };
}

function normalizeState(raw) {
  const merged = Object.assign({}, DEFAULT_APP_STATE, raw || {});
  merged.peopleCount = Math.max(1, Math.min(10, toNumber(merged.peopleCount, 2)));
  merged.weekStartDates = merged.weekStartDates || {};
  const defaultDates = getDefaultWeekStartDates();
  WEEK_KEYS.forEach(key => {
    const normalized = parseDateInput(merged.weekStartDates[key]);
    merged.weekStartDates[key] = normalized ? formatDateInput(normalized) : defaultDates[key];
  });
  merged.mealMeta = merged.mealMeta || {};
  merged.pantry = merged.pantry || {};
  merged.prices = merged.prices || {};
  merged.bought = merged.bought || {};
  merged.library = Array.isArray(merged.library) ? merged.library : [];
  merged.batchDone = merged.batchDone || {};
  merged.snapshots = Array.isArray(merged.snapshots) ? merged.snapshots.slice(0, MAX_SNAPSHOTS) : [];
  merged.syncNotes = typeof merged.syncNotes === 'string' ? merged.syncNotes : '';
  return merged;
}

function loadAppState() {
  try {
    const saved = localStorage.getItem(APP_STATE_KEY);
    if (!saved) {
      return deepClone(DEFAULT_APP_STATE);
    }
    return normalizeState(JSON.parse(saved));
  } catch (error) {
    return deepClone(DEFAULT_APP_STATE);
  }
}

function saveAppState() {
  localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
}

function switchPlan(id, el) {
  document.querySelectorAll('.plan').forEach(plan => plan.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
  const target = document.getElementById('plan-' + id);
  if (target) {
    target.classList.add('active');
  }
  if (el) {
    el.classList.add('active');
  }
  clearSelection();
  refreshPlannerIntelligence();
  scheduleSave();
}

window.switchPlan = switchPlan;

function ensureEditorTools() {
  const tools = document.querySelector('.editor-tools');
  if (!tools) {
    return;
  }

  const requiredButtons = [
    { id: 'undo-btn', label: 'undo', onclick: 'undoPlannerChange()' },
    { id: 'redo-btn', label: 'redo', onclick: 'redoPlannerChange()' },
    { id: 'meta-btn', label: 'edit meal meta', onclick: 'editSelectedMealMeta()' },
    { id: 'library-btn', label: 'add selected to library', onclick: 'addSelectedMealToLibrary()' },
    { id: 'leftover-btn', label: 'apply leftovers', onclick: 'autoCreateLeftovers()' },
    { id: 'repeat-btn', label: 'repeat week A to B', onclick: 'repeatWeekAToB()' },
    { id: 'snapshot-btn', label: 'save snapshot', onclick: 'saveSnapshot()' },
    { id: 'print-btn', label: 'print', onclick: 'printPlanner()' },
    { id: 'sync-btn', label: 'generate sync code', onclick: 'generateSyncCode()' },
    { id: 'load-sync-btn', label: 'load sync code', onclick: 'loadSyncCode()' }
  ];

  const statusNode = tools.querySelector('#tool-status');
  const anchorNode = statusNode || null;

  requiredButtons.forEach(button => {
    if (!document.getElementById(button.id)) {
      const node = document.createElement('button');
      node.type = 'button';
      node.id = button.id;
      node.className = 'tool-btn';
      node.textContent = button.label;
      node.setAttribute('onclick', button.onclick);
      if (anchorNode) {
        tools.insertBefore(node, anchorNode);
      } else {
        tools.appendChild(node);
      }
    }
  });

  const input = document.getElementById('import-state-file');
  if (!input) {
    const fileInput = document.createElement('input');
    fileInput.id = 'import-state-file';
    fileInput.className = 'tool-input';
    fileInput.type = 'file';
    fileInput.accept = 'application/json';
    fileInput.setAttribute('onchange', 'importPlannerState(event)');
    tools.appendChild(fileInput);
  }
}

function ensureFeaturePanel() {
  let panel = document.getElementById('planner-pro-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'planner-pro-panel';
    panel.className = 'planner-pro-panel';
  }

  const wrap = document.querySelector('.wrap');
  if (wrap && panel.parentElement !== wrap) {
    wrap.appendChild(panel);
  } else if (wrap) {
    wrap.appendChild(panel);
  }

  renderFeaturePanel();
}

function getActiveWeekPlan() {
  const active = document.querySelector('.plan.active');
  if (active && (active.id === 'plan-a' || active.id === 'plan-b')) {
    return active;
  }
  return document.getElementById('plan-a') || active;
}

function getWeekKeyFromPlan(planNode) {
  if (!planNode) {
    return 'a';
  }
  return planNode.id === 'plan-b' ? 'b' : 'a';
}

function setWeekStartDate(weekKey, dateValue) {
  const parsed = parseDateInput(dateValue);
  if (!parsed) {
    updateStatus('invalid date');
    return;
  }
  state.weekStartDates[weekKey] = formatDateInput(parsed);
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('calendar synced for Week ' + weekKey.toUpperCase());
}

function syncWeekToCurrent(weekKey) {
  const base = new Date();
  const offset = weekKey === 'b' ? 7 : 0;
  state.weekStartDates[weekKey] = formatDateInput(addDays(base, offset));
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('Week ' + weekKey.toUpperCase() + ' synced to calendar');
}

function getWeekdayIndexFromCard(card, fallbackIndex) {
  const day = getDayName(card).slice(0, 3).toLowerCase();
  const dayMap = {
    sun: 0,
    mon: 1,
    tue: 2,
    wed: 3,
    thu: 4,
    fri: 5,
    sat: 6
  };
  return Object.prototype.hasOwnProperty.call(dayMap, day) ? dayMap[day] : fallbackIndex;
}

function applyCalendarToPlan(weekKey, planId) {
  const plan = document.getElementById(planId);
  const start = parseDateInput(state.weekStartDates[weekKey]);
  if (!plan || !start) {
    return;
  }

  const dayGrid = plan.querySelector('.day-grid');
  if (!dayGrid) {
    return;
  }

  const startWeekday = start.getDay();
  const today = new Date();
  const dayCards = [...dayGrid.querySelectorAll('.day-card')];
  const mapped = dayCards.map((card, index) => {
    const cardWeekday = getWeekdayIndexFromCard(card, index % 7);
    const offsetFromStart = (cardWeekday - startWeekday + 7) % 7;
    const date = addDays(start, offsetFromStart);

    card.dataset.calendarDate = formatDateInput(date);
    card.classList.toggle('today-date', isSameDate(date, today));

    const header = card.querySelector('.day-head');
    if (!header) {
      return;
    }

    let badge = header.querySelector('.day-date');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'day-date';
      badge.setAttribute('contenteditable', 'false');
      header.appendChild(badge);
    }

    badge.textContent = formatShortDate(date);
    badge.title = formatLongDate(date);

    return { card, offsetFromStart };
  });

  mapped
    .sort((a, b) => a.offsetFromStart - b.offsetFromStart)
    .forEach(entry => dayGrid.appendChild(entry.card));
}

function applyCalendarSync() {
  applyCalendarToPlan('a', 'plan-a');
  applyCalendarToPlan('b', 'plan-b');
}

function getTodayCalendarInfo() {
  const today = new Date();
  const plans = [
    { key: 'a', id: 'plan-a', label: 'Week A' },
    { key: 'b', id: 'plan-b', label: 'Week B' }
  ];

  for (const planMeta of plans) {
    const start = parseDateInput(state.weekStartDates[planMeta.key]);
    if (!start) {
      continue;
    }

    const planNode = document.getElementById(planMeta.id);
    if (!planNode) {
      continue;
    }
    const days = [...planNode.querySelectorAll('.day-card')];
    for (let index = 0; index < days.length; index += 1) {
      const date = addDays(start, index);
      if (isSameDate(date, today)) {
        const card = days[index];
        const dayName = getDayName(card);
        const mealCount = card.querySelectorAll('.meal-slot').length;
        return {
          weekLabel: planMeta.label,
          dayName,
          dateLabel: formatLongDate(date),
          mealCount
        };
      }
    }
  }

  return null;
}

function getDayName(card) {
  const header = card.querySelector('.day-head');
  if (!header) {
    return 'Day';
  }
  const clone = header.cloneNode(true);
  clone.querySelectorAll('.dsub, .day-date').forEach(node => node.remove());
  return clone.textContent.trim() || 'Day';
}

function getMealTypeRank(slot) {
  const typeText = ((slot.querySelector('.meal-type') || {}).textContent || '').trim().toLowerCase();

  if (typeText.includes('breakfast') || typeText.includes('brunch')) {
    return 100;
  }
  if (typeText.includes('lunch')) {
    return 200;
  }
  if (typeText.includes('dinner')) {
    return 300;
  }
  if (typeText.includes('snack') || typeText.includes('tea')) {
    return 240;
  }

  // Custom slots are kept between lunch and dinner by default.
  return 240;
}

function normalizeDayCardOrder(card) {
  if (!card) {
    return;
  }

  const ranked = [...card.querySelectorAll('.meal-slot')]
    .map((slot, index) => ({ slot, index, rank: getMealTypeRank(slot) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index);

  ranked.forEach(entry => card.appendChild(entry.slot));
}

function normalizeAllDayCardOrders() {
  document.querySelectorAll('#plan-a .day-card, #plan-b .day-card').forEach(card => {
    normalizeDayCardOrder(card);
  });
}

function parseMinutes(value) {
  const match = String(value || '').match(/(\d+)\s*min/i);
  return match ? Number(match[1]) : null;
}

function estimateMetaFromSlot(slot) {
  const mealName = (slot.querySelector('.meal-name') || {}).textContent || '';
  const mealNote = (slot.querySelector('.meal-note') || {}).textContent || '';
  const mealType = ((slot.querySelector('.meal-type') || {}).textContent || '').trim().toLowerCase();
  const source = (mealName + ' ' + mealNote).trim();

  let estimate = {
    prepMins: mealType.includes('breakfast') ? 8 : 12,
    cookMins: mealType.includes('breakfast') ? 12 : 24,
    cost: mealType.includes('breakfast') ? 35 : 70,
    calories: mealType.includes('breakfast') ? 260 : 420,
    protein: mealType.includes('breakfast') ? 8 : 14,
    servings: DEFAULT_SERVINGS,
    cuisine: 'Indian',
    tags: '',
    heavy: false
  };

  ESTIMATE_KEYWORDS.forEach(rule => {
    if (rule.key.test(source)) {
      estimate = {
        prepMins: rule.prepMins,
        cookMins: rule.cookMins,
        cost: rule.cost,
        calories: rule.calories,
        protein: rule.protein,
        servings: DEFAULT_SERVINGS,
        cuisine: 'Indian',
        tags: '',
        heavy: rule.calories >= 520
      };
    }
  });

  const tagText = [...slot.querySelectorAll('.meal-tag')].map(node => node.textContent).join(' ');
  const parsed = parseMinutes(tagText);
  if (parsed) {
    estimate.cookMins = parsed;
  }
  return estimate;
}

function ensureMealId(slot) {
  if (!slot.dataset.mealId) {
    slot.dataset.mealId = makeId('meal');
  }
  return slot.dataset.mealId;
}

function getMealMeta(slot) {
  const id = ensureMealId(slot);
  if (!state.mealMeta[id]) {
    state.mealMeta[id] = estimateMetaFromSlot(slot);
  }
  const meta = state.mealMeta[id];
  meta.prepMins = toNumber(meta.prepMins, 8);
  meta.cookMins = toNumber(meta.cookMins, 20);
  meta.cost = toNumber(meta.cost, 50);
  meta.calories = toNumber(meta.calories, 350);
  meta.protein = toNumber(meta.protein, 12);
  meta.servings = Math.max(1, toNumber(meta.servings, DEFAULT_SERVINGS));
  meta.cuisine = meta.cuisine || 'Indian';
  meta.tags = meta.tags || '';
  meta.heavy = Boolean(meta.heavy);
  return meta;
}

function collectPlanMeals(planNode) {
  if (!planNode) {
    return [];
  }

  const meals = [];
  const dayCards = [...planNode.querySelectorAll('.day-card')];
  dayCards.forEach((card, dayIndex) => {
    const dayName = getDayName(card);
    const slots = [...card.querySelectorAll('.meal-slot')];
    slots.forEach((slot, mealIndex) => {
      const mealTypeNode = slot.querySelector('.meal-type');
      const nameNode = slot.querySelector('.meal-name');
      const noteNode = slot.querySelector('.meal-note');
      const tagNodes = [...slot.querySelectorAll('.meal-tag')];
      const meta = getMealMeta(slot);

      meals.push({
        slot,
        card,
        dayIndex,
        mealIndex,
        dayName,
        mealType: mealTypeNode ? mealTypeNode.textContent.trim() : 'meal',
        name: nameNode ? nameNode.textContent.trim() : 'Meal',
        note: noteNode ? noteNode.textContent.trim() : '',
        tags: tagNodes.map(node => node.textContent.trim()).filter(Boolean),
        meta
      });
    });
  });

  return meals;
}

function ensureDataIntegrity() {
  document.querySelectorAll('.meal-slot').forEach(slot => {
    getMealMeta(slot);
  });

  if (state.library.length === 0) {
    const unique = new Map();
    document.querySelectorAll('.meal-slot').forEach(slot => {
      const name = (slot.querySelector('.meal-name') || {}).textContent || '';
      const mealType = (slot.querySelector('.meal-type') || {}).textContent || 'meal';
      const key = name.trim().toLowerCase();
      if (!key || unique.has(key)) {
        return;
      }
      const meta = getMealMeta(slot);
      unique.set(key, {
        id: makeId('lib'),
        name: name.trim(),
        mealType: mealType.trim(),
        prepMins: meta.prepMins,
        cookMins: meta.cookMins,
        cost: meta.cost,
        calories: meta.calories,
        protein: meta.protein,
        cuisine: meta.cuisine,
        tags: meta.tags
      });
    });
    state.library = [...unique.values()].slice(0, 60);
  }

  saveAppState();
}

function setupEditableBoard() {
  document.querySelectorAll(EDITABLE_SELECTORS).forEach(node => {
    node.setAttribute('contenteditable', 'true');
    node.setAttribute('spellcheck', 'true');
  });
  refreshDraggableItems();
}

function refreshDraggableItems() {
  const selector = DRAG_RULES.map(rule => rule.item).join(',');
  document.querySelectorAll(selector).forEach(item => {
    item.setAttribute('draggable', 'true');
    item.classList.add('dnd-item');
  });
}

function getMatchingRule(container, item) {
  return DRAG_RULES.find(rule => container.matches(rule.container) && item.matches(rule.item));
}

function getDropContainer(target) {
  const selector = DRAG_RULES.map(rule => rule.container).join(',');
  return target.closest(selector);
}

function getAfterElement(container, selector, axis, event) {
  const siblings = [...container.querySelectorAll(selector)].filter(node => node !== draggedItem);
  let closest = null;
  let closestOffset = Number.NEGATIVE_INFINITY;

  siblings.forEach(node => {
    const box = node.getBoundingClientRect();
    const offset = axis === 'x'
      ? event.clientX - box.left - box.width / 2
      : event.clientY - box.top - box.height / 2;

    if (offset < 0 && offset > closestOffset) {
      closestOffset = offset;
      closest = node;
    }
  });

  return closest;
}

function clearDropTargets() {
  document.querySelectorAll('.drop-target').forEach(node => node.classList.remove('drop-target'));
}

function setSelectedBlock(block) {
  if (selectedBlock) {
    selectedBlock.classList.remove('selected-block');
  }
  selectedBlock = block;
  if (selectedBlock) {
    selectedBlock.classList.add('selected-block');
  }
}

function clearSelection() {
  if (selectedBlock) {
    selectedBlock.classList.remove('selected-block');
  }
  if (selectedDayCard) {
    selectedDayCard.classList.remove('selected-zone');
  }
  if (selectedGroceryContainer) {
    selectedGroceryContainer.classList.remove('selected-zone');
  }
  selectedBlock = null;
  selectedDayCard = null;
  selectedGroceryContainer = null;
}

function setSelectedDayCard(card) {
  if (selectedDayCard) {
    selectedDayCard.classList.remove('selected-zone');
  }
  selectedDayCard = card;
  if (selectedDayCard) {
    selectedDayCard.classList.add('selected-zone');
  }
}

function setSelectedGroceryContainer(container) {
  if (selectedGroceryContainer) {
    selectedGroceryContainer.classList.remove('selected-zone');
  }
  selectedGroceryContainer = container;
  if (selectedGroceryContainer) {
    selectedGroceryContainer.classList.add('selected-zone');
  }
}

function updateStatus(message) {
  const status = document.getElementById('tool-status');
  if (!status) {
    return;
  }
  status.textContent = message;
  window.setTimeout(() => {
    if (status.textContent === message) {
      status.textContent = '';
    }
  }, 2100);
}

function getCleanWrapHTML() {
  const wrap = document.querySelector('.wrap');
  const clone = wrap.cloneNode(true);
  clone.querySelectorAll('.selected-block, .selected-zone, .drop-target, .dragging').forEach(node => {
    node.classList.remove('selected-block', 'selected-zone', 'drop-target', 'dragging');
  });
  clone.querySelectorAll('#planner-pro-panel').forEach(node => node.remove());
  const statusNode = clone.querySelector('#tool-status');
  if (statusNode) {
    statusNode.textContent = '';
  }
  return clone.innerHTML;
}

function buildHistoryEntry() {
  return {
    html: getCleanWrapHTML(),
    appState: deepClone(state)
  };
}

function syncHistoryButtons() {
  const undoBtn = document.getElementById('undo-btn');
  const redoBtn = document.getElementById('redo-btn');
  if (undoBtn) {
    undoBtn.disabled = historyIndex <= 0;
  }
  if (redoBtn) {
    redoBtn.disabled = historyIndex >= historyStack.length - 1;
  }
}

function pushHistorySnapshot(force) {
  if (isApplyingHistory) {
    return;
  }

  const entry = buildHistoryEntry();
  const current = historyStack[historyIndex];
  if (!force && current && current.html === entry.html && JSON.stringify(current.appState) === JSON.stringify(entry.appState)) {
    syncHistoryButtons();
    return;
  }

  historyStack = historyStack.slice(0, historyIndex + 1);
  historyStack.push(entry);
  if (historyStack.length > HISTORY_LIMIT) {
    historyStack.shift();
  }
  historyIndex = historyStack.length - 1;
  syncHistoryButtons();
}

function initializeHistory() {
  historyStack = [];
  historyIndex = -1;
  pushHistorySnapshot(true);
}

function applyHistorySnapshot(index) {
  if (index < 0 || index >= historyStack.length) {
    return;
  }
  isApplyingHistory = true;
  const entry = historyStack[index];
  document.querySelector('.wrap').innerHTML = entry.html;
  state = normalizeState(entry.appState);
  isApplyingHistory = false;
  historyIndex = index;

  ensureEditorTools();
  setupEditableBoard();
  clearSelection();
  savePlannerState({ silent: true, pushHistory: false });
  refreshPlannerIntelligence();
  syncHistoryButtons();
}

function scheduleSave() {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => savePlannerState(), 250);
}

function savePlannerState(options) {
  const settings = Object.assign({ silent: false, pushHistory: true }, options || {});
  localStorage.setItem(STORAGE_KEY, getCleanWrapHTML());
  saveAppState();
  if (settings.pushHistory) {
    pushHistorySnapshot(false);
  }
  if (!settings.silent) {
    updateStatus('saved');
  }
}

function loadPlannerState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    document.querySelector('.wrap').innerHTML = saved;
  }
  ensureEditorTools();
}

function resetPlannerState() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(APP_STATE_KEY);
  window.location.reload();
}

function createMealSlotNode(payload) {
  const slot = document.createElement('div');
  slot.className = 'meal-slot';
  slot.innerHTML = [
    '<div class="meal-type">' + escapeHtml(payload.mealType || 'meal') + '</div>',
    '<div class="meal-name">' + escapeHtml(payload.name || 'New meal') + '</div>',
    payload.note ? '<div class="meal-note">' + escapeHtml(payload.note) + '</div>' : '',
    '<span class="meal-tag tag-fresh">' + escapeHtml(payload.tag || 'fresh') + '</span>'
  ].join('');
  slot.dataset.mealId = makeId('meal');
  state.mealMeta[slot.dataset.mealId] = {
    prepMins: toNumber(payload.prepMins, 10),
    cookMins: toNumber(payload.cookMins, 20),
    cost: toNumber(payload.cost, 50),
    calories: toNumber(payload.calories, 350),
    protein: toNumber(payload.protein, 12),
    servings: toNumber(payload.servings, DEFAULT_SERVINGS),
    cuisine: payload.cuisine || 'Indian',
    tags: payload.tags || '',
    heavy: Boolean(payload.heavy)
  };
  return slot;
}

function addMealSlotToActiveDay() {
  const activePlan = getActiveWeekPlan();
  const targetCard = selectedDayCard && selectedDayCard.closest('.plan') === activePlan
    ? selectedDayCard
    : activePlan && activePlan.querySelector('.day-card');

  if (!targetCard) {
    updateStatus('open Week A or Week B first');
    return;
  }

  const slot = createMealSlotNode({
    mealType: 'meal',
    name: 'New meal',
    note: 'edit details',
    tag: 'fresh'
  });

  targetCard.appendChild(slot);
  normalizeDayCardOrder(targetCard);
  setupEditableBoard();
  setSelectedBlock(slot);
  refreshPlannerIntelligence();
  updateStatus('meal slot added');
  scheduleSave();
}

function addGroceryItem() {
  const activePlan = document.querySelector('.plan.active');
  const targetContainer = selectedGroceryContainer && selectedGroceryContainer.closest('.plan') === activePlan
    ? selectedGroceryContainer
    : activePlan && activePlan.querySelector('.grocery-items');

  if (!targetContainer) {
    updateStatus('open Grocery lists first');
    return;
  }

  const chip = document.createElement('span');
  chip.className = 'grocery-item';
  chip.textContent = 'new item';
  targetContainer.appendChild(chip);
  setupEditableBoard();
  setSelectedBlock(chip);
  updateStatus('grocery chip added');
  scheduleSave();
}

function duplicateSelectedBlock() {
  if (!selectedBlock) {
    updateStatus('select a block first');
    return;
  }
  const copy = selectedBlock.cloneNode(true);
  selectedBlock.insertAdjacentElement('afterend', copy);
  if (copy.classList.contains('meal-slot')) {
    const oldId = copy.dataset.mealId;
    copy.dataset.mealId = makeId('meal');
    if (oldId && state.mealMeta[oldId]) {
      state.mealMeta[copy.dataset.mealId] = deepClone(state.mealMeta[oldId]);
    } else {
      state.mealMeta[copy.dataset.mealId] = estimateMetaFromSlot(copy);
    }
  }
  setupEditableBoard();
  setSelectedBlock(copy);
  refreshPlannerIntelligence();
  updateStatus('duplicated');
  scheduleSave();
}

function deleteSelectedBlock() {
  if (!selectedBlock) {
    updateStatus('select a block first');
    return;
  }

  if (selectedBlock.classList.contains('meal-slot')) {
    const id = selectedBlock.dataset.mealId;
    if (id) {
      delete state.mealMeta[id];
    }
  }

  selectedBlock.remove();
  selectedBlock = null;
  refreshPlannerIntelligence();
  updateStatus('deleted');
  scheduleSave();
}

function undoPlannerChange() {
  if (historyIndex <= 0) {
    updateStatus('nothing to undo');
    return;
  }
  applyHistorySnapshot(historyIndex - 1);
  updateStatus('undo');
}

function redoPlannerChange() {
  if (historyIndex >= historyStack.length - 1) {
    updateStatus('nothing to redo');
    return;
  }
  applyHistorySnapshot(historyIndex + 1);
  updateStatus('redo');
}

function exportPlannerState() {
  const payload = {
    type: 'meal-planner-state',
    version: 2,
    savedAt: new Date().toISOString(),
    html: getCleanWrapHTML(),
    appState: state
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = EXPORT_FILE_NAME;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  updateStatus('exported');
}

function triggerImportPlannerState() {
  const input = document.getElementById('import-state-file');
  if (input) {
    input.click();
  }
}

function importPlannerState(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || parsed.type !== 'meal-planner-state' || typeof parsed.html !== 'string') {
        throw new Error('invalid');
      }

      document.querySelector('.wrap').innerHTML = parsed.html;
      state = normalizeState(parsed.appState || {});
      ensureEditorTools();
      setupEditableBoard();
      ensureDataIntegrity();
      ensureFeaturePanel();
      clearSelection();
      initializeHistory();
      savePlannerState({ silent: true, pushHistory: false });
      pushHistorySnapshot(true);
      refreshPlannerIntelligence();
      updateStatus('imported');
    } catch (error) {
      updateStatus('invalid file');
    }
  };
  reader.readAsText(file);
}

function printPlanner() {
  window.print();
}

function editSelectedMealMeta() {
  const slot = selectedBlock && selectedBlock.classList.contains('meal-slot') ? selectedBlock : null;
  if (!slot) {
    updateStatus('select a meal slot first');
    return;
  }

  const meta = getMealMeta(slot);
  const title = (slot.querySelector('.meal-name') || {}).textContent || 'meal';
  const prep = prompt('Prep minutes for ' + title, String(meta.prepMins));
  if (prep === null) {
    return;
  }
  const cook = prompt('Cook minutes', String(meta.cookMins));
  if (cook === null) {
    return;
  }
  const cost = prompt('Cost in INR', String(meta.cost));
  if (cost === null) {
    return;
  }
  const calories = prompt('Calories', String(meta.calories));
  if (calories === null) {
    return;
  }
  const protein = prompt('Protein (g)', String(meta.protein));
  if (protein === null) {
    return;
  }
  const servings = prompt('Servings this meal represents', String(meta.servings));
  if (servings === null) {
    return;
  }
  const cuisine = prompt('Cuisine', meta.cuisine || 'Indian');
  if (cuisine === null) {
    return;
  }
  const tags = prompt('Tags (comma separated)', meta.tags || '');
  if (tags === null) {
    return;
  }

  meta.prepMins = Math.max(0, toNumber(prep, meta.prepMins));
  meta.cookMins = Math.max(0, toNumber(cook, meta.cookMins));
  meta.cost = Math.max(0, toNumber(cost, meta.cost));
  meta.calories = Math.max(0, toNumber(calories, meta.calories));
  meta.protein = Math.max(0, toNumber(protein, meta.protein));
  meta.servings = Math.max(1, toNumber(servings, meta.servings));
  meta.cuisine = cuisine.trim() || 'Indian';
  meta.tags = tags.trim();
  meta.heavy = meta.calories >= 520;

  refreshPlannerIntelligence();
  updateStatus('meal metadata updated');
  scheduleSave();
}

function addSelectedMealToLibrary() {
  const slot = selectedBlock && selectedBlock.classList.contains('meal-slot') ? selectedBlock : null;
  if (!slot) {
    updateStatus('select a meal slot first');
    return;
  }

  const name = ((slot.querySelector('.meal-name') || {}).textContent || '').trim();
  if (!name) {
    updateStatus('meal name is empty');
    return;
  }

  const exists = state.library.some(item => item.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    updateStatus('already in library');
    return;
  }

  const mealType = ((slot.querySelector('.meal-type') || {}).textContent || 'meal').trim();
  const meta = getMealMeta(slot);
  state.library.unshift({
    id: makeId('lib'),
    name,
    mealType,
    prepMins: meta.prepMins,
    cookMins: meta.cookMins,
    cost: meta.cost,
    calories: meta.calories,
    protein: meta.protein,
    cuisine: meta.cuisine,
    tags: meta.tags
  });

  state.library = state.library.slice(0, 120);
  refreshPlannerIntelligence();
  updateStatus('added to library');
  savePlannerState({ silent: true });
}

function upsertMealFromLibrary(libraryId, targetCard) {
  const item = state.library.find(entry => entry.id === libraryId);
  if (!item || !targetCard) {
    return;
  }

  const newSlot = createMealSlotNode({
    mealType: item.mealType,
    name: item.name,
    note: item.tags ? 'tags: ' + item.tags : '',
    tag: item.cookMins <= 12 ? 'quick' : 'fresh',
    prepMins: item.prepMins,
    cookMins: item.cookMins,
    cost: item.cost,
    calories: item.calories,
    protein: item.protein,
    cuisine: item.cuisine,
    tags: item.tags,
    heavy: item.calories >= 520,
    servings: DEFAULT_SERVINGS
  });

  targetCard.appendChild(newSlot);
  setupEditableBoard();
  setSelectedBlock(newSlot);
  refreshPlannerIntelligence();
  scheduleSave();
}

function getSuggestionMeals(kind) {
  const list = state.library.slice();
  if (kind === 'quick') {
    return list.filter(item => toNumber(item.cookMins, 0) + toNumber(item.prepMins, 0) <= 20).slice(0, 6);
  }
  if (kind === 'protein') {
    return list.filter(item => toNumber(item.protein, 0) >= 18).sort((a, b) => b.protein - a.protein).slice(0, 6);
  }
  if (kind === 'budget') {
    return list.filter(item => toNumber(item.cost, 0) <= 55).sort((a, b) => a.cost - b.cost).slice(0, 6);
  }
  return [];
}

function applySuggestion(kind) {
  const activePlan = getActiveWeekPlan();
  const targetCard = selectedDayCard && selectedDayCard.closest('.plan') === activePlan
    ? selectedDayCard
    : activePlan && activePlan.querySelector('.day-card');

  if (!targetCard) {
    updateStatus('open Week A or Week B first');
    return;
  }

  const suggestion = getSuggestionMeals(kind)[0];
  if (!suggestion) {
    updateStatus('no suggestion available');
    return;
  }

  upsertMealFromLibrary(suggestion.id, targetCard);
  updateStatus('suggestion added');
}

function autoCreateLeftovers() {
  const plan = getActiveWeekPlan();
  if (!plan) {
    updateStatus('open Week A or Week B first');
    return;
  }

  const dayCards = [...plan.querySelectorAll('.day-card')];
  let created = 0;

  for (let index = 0; index < dayCards.length - 1; index += 1) {
    const current = dayCards[index];
    const next = dayCards[index + 1];
    const dinnerSlots = [...current.querySelectorAll('.meal-slot')].filter(slot => {
      const typeText = ((slot.querySelector('.meal-type') || {}).textContent || '').toLowerCase();
      return typeText.includes('dinner') || typeText.includes('batch');
    });

    dinnerSlots.forEach(slot => {
      const tagsText = [...slot.querySelectorAll('.meal-tag')].map(node => node.textContent.toLowerCase()).join(' ');
      if (!tagsText.includes('cook extra') && !tagsText.includes('batch')) {
        return;
      }

      const name = ((slot.querySelector('.meal-name') || {}).textContent || '').trim();
      if (!name) {
        return;
      }

      const exists = [...next.querySelectorAll('.meal-slot .meal-name')].some(node => node.textContent.toLowerCase().includes(name.toLowerCase()));
      if (exists) {
        return;
      }

      const sourceMeta = getMealMeta(slot);
      const leftover = createMealSlotNode({
        mealType: 'lunch',
        name: name + ' (leftover)',
        note: 'auto-added from previous day cook extra',
        tag: 'reuse',
        prepMins: 2,
        cookMins: 5,
        cost: Math.max(0, sourceMeta.cost * 0.15),
        calories: Math.max(120, sourceMeta.calories * 0.8),
        protein: Math.max(5, sourceMeta.protein * 0.8),
        cuisine: sourceMeta.cuisine,
        tags: sourceMeta.tags
      });

      next.appendChild(leftover);
      created += 1;
    });
  }

  if (created === 0) {
    updateStatus('no leftovers were needed');
    return;
  }

  setupEditableBoard();
  refreshPlannerIntelligence();
  updateStatus(created + ' leftovers added');
  scheduleSave();
}

function repeatWeekAToB() {
  const planA = document.getElementById('plan-a');
  const planB = document.getElementById('plan-b');
  if (!planA || !planB) {
    updateStatus('week plans missing');
    return;
  }

  const fromCards = [...planA.querySelectorAll('.day-card')];
  const toCards = [...planB.querySelectorAll('.day-card')];
  fromCards.forEach((card, index) => {
    if (!toCards[index]) {
      return;
    }
    const sourceSlots = [...card.querySelectorAll('.meal-slot')];
    const targetCard = toCards[index];
    targetCard.querySelectorAll('.meal-slot').forEach(node => node.remove());
    sourceSlots.forEach(source => {
      const copy = source.cloneNode(true);
      const oldId = source.dataset.mealId;
      const newId = makeId('meal');
      copy.dataset.mealId = newId;
      if (oldId && state.mealMeta[oldId]) {
        state.mealMeta[newId] = deepClone(state.mealMeta[oldId]);
      } else {
        state.mealMeta[newId] = estimateMetaFromSlot(copy);
      }
      targetCard.appendChild(copy);
    });
  });

  setupEditableBoard();
  refreshPlannerIntelligence();
  updateStatus('week A copied to week B');
  scheduleSave();
}

function repeatBreakfastsInActiveWeek() {
  const plan = getActiveWeekPlan();
  if (!plan) {
    updateStatus('open Week A or Week B first');
    return;
  }

  const cards = [...plan.querySelectorAll('.day-card')];
  if (cards.length < 2) {
    return;
  }

  const sourceBreakfast = [...cards[0].querySelectorAll('.meal-slot')].find(slot => {
    const typeText = ((slot.querySelector('.meal-type') || {}).textContent || '').toLowerCase();
    return typeText.includes('breakfast');
  });

  if (!sourceBreakfast) {
    updateStatus('first day has no breakfast slot');
    return;
  }

  const sourceMeta = getMealMeta(sourceBreakfast);
  cards.slice(1).forEach(card => {
    const existing = [...card.querySelectorAll('.meal-slot')].find(slot => {
      const typeText = ((slot.querySelector('.meal-type') || {}).textContent || '').toLowerCase();
      return typeText.includes('breakfast');
    });
    if (existing) {
      existing.remove();
    }
    const clone = sourceBreakfast.cloneNode(true);
    const id = makeId('meal');
    clone.dataset.mealId = id;
    state.mealMeta[id] = deepClone(sourceMeta);
    card.insertAdjacentElement('afterbegin', clone);
  });

  setupEditableBoard();
  refreshPlannerIntelligence();
  updateStatus('breakfast repeated for week');
  scheduleSave();
}

function saveSnapshot() {
  const name = prompt('Snapshot name', 'Snapshot ' + (state.snapshots.length + 1));
  if (name === null) {
    return;
  }

  const snapshot = {
    id: makeId('snap'),
    name: (name || 'Snapshot').trim(),
    savedAt: new Date().toISOString(),
    html: getCleanWrapHTML(),
    appState: deepClone(Object.assign({}, state, { snapshots: [] }))
  };

  state.snapshots.unshift(snapshot);
  state.snapshots = state.snapshots.slice(0, MAX_SNAPSHOTS);
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('snapshot saved');
}

function restoreSnapshot(id) {
  const snapshot = state.snapshots.find(entry => entry.id === id);
  if (!snapshot) {
    return;
  }

  document.querySelector('.wrap').innerHTML = snapshot.html;
  state = normalizeState(Object.assign({}, snapshot.appState, { snapshots: state.snapshots }));
  ensureEditorTools();
  setupEditableBoard();
  ensureDataIntegrity();
  ensureFeaturePanel();
  clearSelection();
  initializeHistory();
  savePlannerState({ silent: true, pushHistory: false });
  pushHistorySnapshot(true);
  refreshPlannerIntelligence();
  updateStatus('snapshot restored');
}

function deleteSnapshot(id) {
  state.snapshots = state.snapshots.filter(entry => entry.id !== id);
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('snapshot deleted');
}

function generateSyncCode() {
  const payload = {
    html: getCleanWrapHTML(),
    appState: state
  };
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const preview = code.slice(0, 1400);
  prompt('Copy this sync code (trimmed preview). For full state use Export JSON.', preview);
  state.syncNotes = 'Sync code generated at ' + new Date().toLocaleString();
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('sync code generated');
}

function loadSyncCode() {
  const value = prompt('Paste sync code');
  if (!value) {
    return;
  }

  try {
    const decoded = decodeURIComponent(escape(atob(value.trim())));
    const parsed = JSON.parse(decoded);
    if (!parsed || typeof parsed.html !== 'string') {
      throw new Error('invalid sync payload');
    }

    document.querySelector('.wrap').innerHTML = parsed.html;
    state = normalizeState(parsed.appState || {});
    ensureEditorTools();
    setupEditableBoard();
    ensureDataIntegrity();
    ensureFeaturePanel();
    initializeHistory();
    savePlannerState({ silent: true, pushHistory: false });
    pushHistorySnapshot(true);
    refreshPlannerIntelligence();
    updateStatus('sync code applied');
  } catch (error) {
    updateStatus('invalid sync code');
  }
}

function getDayStats(meals) {
  const stats = {};
  meals.forEach(meal => {
    if (!stats[meal.dayName]) {
      stats[meal.dayName] = {
        meals: 0,
        prepMins: 0,
        cookMins: 0,
        calories: 0,
        protein: 0,
        cost: 0,
        heavyMeals: 0
      };
    }
    const day = stats[meal.dayName];
    day.meals += 1;
    day.prepMins += toNumber(meal.meta.prepMins, 0);
    day.cookMins += toNumber(meal.meta.cookMins, 0);
    day.calories += toNumber(meal.meta.calories, 0);
    day.protein += toNumber(meal.meta.protein, 0);
    day.cost += toNumber(meal.meta.cost, 0);
    if (meal.meta.heavy || toNumber(meal.meta.calories, 0) >= 520) {
      day.heavyMeals += 1;
    }
  });
  return stats;
}

function getWarnings(meals, dayStats) {
  const warnings = [];
  const nameCount = {};

  meals.forEach(meal => {
    const key = meal.name.toLowerCase();
    nameCount[key] = (nameCount[key] || 0) + 1;
  });

  Object.keys(nameCount).forEach(name => {
    if (nameCount[name] >= 3) {
      warnings.push('Meal repeated too often: ' + name + ' (' + nameCount[name] + ' times)');
    }
  });

  Object.keys(dayStats).forEach(day => {
    const item = dayStats[day];
    if (item.prepMins + item.cookMins > 95) {
      warnings.push(day + ' is overloaded (' + (item.prepMins + item.cookMins) + ' mins)');
    }
    if (item.protein < 30) {
      warnings.push(day + ' has low protein (' + item.protein.toFixed(0) + 'g)');
    }
    if (item.heavyMeals >= 3) {
      warnings.push(day + ' has many heavy meals');
    }
  });

  if (warnings.length === 0) {
    warnings.push('No major conflicts detected in the active week.');
  }
  return warnings;
}

function buildAutoGrocery(meals) {
  const scale = state.peopleCount / DEFAULT_SERVINGS;
  const basket = {};

  meals.forEach(meal => {
    const text = (meal.name + ' ' + meal.note).toLowerCase();
    GROCERY_CATALOG.forEach(rule => {
      if (!rule.match.test(text)) {
        return;
      }

      rule.items.forEach(item => {
        const key = item.key;
        if (!basket[key]) {
          basket[key] = {
            key,
            label: item.label,
            section: item.section,
            unit: item.unit,
            qty: 0,
            pantryQty: toNumber(state.pantry[key], 0),
            buy: Boolean(state.bought[key]),
            price: toNumber(state.prices[key], DEFAULT_PRICES[key] || 10)
          };
        }
        basket[key].qty += item.qty * scale;
      });
    });
  });

  const list = Object.values(basket).map(item => {
    const needed = Math.max(0, item.qty - item.pantryQty);
    const estimatedCost = needed * item.price;
    return Object.assign({}, item, {
      needed,
      estimatedCost
    });
  });

  const bySection = {};
  list.forEach(item => {
    if (!bySection[item.section]) {
      bySection[item.section] = [];
    }
    bySection[item.section].push(item);
  });

  return {
    list,
    bySection,
    totalCost: list.reduce((sum, item) => sum + item.estimatedCost, 0)
  };
}

function getBatchChecklist(meals) {
  const tasks = [];
  meals.forEach(meal => {
    const tagText = meal.tags.join(' ').toLowerCase();
    if (tagText.includes('batch') || tagText.includes('cook extra') || meal.mealType.toLowerCase().includes('batch')) {
      const id = 'batch-' + meal.slot.dataset.mealId;
      tasks.push({
        id,
        label: meal.dayName + ': prep ' + meal.name,
        done: Boolean(state.batchDone[id])
      });
    }
  });
  return tasks;
}

function getMetricCards(meals, dayStats, groceryData) {
  const totals = meals.reduce((acc, meal) => {
    acc.meals += 1;
    acc.calories += toNumber(meal.meta.calories, 0);
    acc.protein += toNumber(meal.meta.protein, 0);
    acc.cookMins += toNumber(meal.meta.cookMins, 0) + toNumber(meal.meta.prepMins, 0);
    acc.cost += toNumber(meal.meta.cost, 0);
    return acc;
  }, { meals: 0, calories: 0, protein: 0, cookMins: 0, cost: 0 });

  const days = Math.max(1, Object.keys(dayStats).length);
  return [
    { label: 'Meals this week', value: totals.meals },
    { label: 'Avg protein/day', value: (totals.protein / days).toFixed(1) + ' g' },
    { label: 'Cook time total', value: totals.cookMins.toFixed(0) + ' min' },
    { label: 'Meal budget total', value: 'Rs ' + totals.cost.toFixed(0) },
    { label: 'Auto grocery total', value: 'Rs ' + groceryData.totalCost.toFixed(0) },
    { label: 'People scaling', value: state.peopleCount + ' people' }
  ];
}

function renderFeaturePanel() {
  const panel = document.getElementById('planner-pro-panel');
  if (!panel) {
    return;
  }

  applyCalendarSync();
  const activePlan = getActiveWeekPlan();
  const activeWeekKey = getWeekKeyFromPlan(activePlan);
  const meals = collectPlanMeals(activePlan);
  const dayStats = getDayStats(meals);
  const warnings = getWarnings(meals, dayStats);
  const groceryData = buildAutoGrocery(meals);
  const checklist = getBatchChecklist(meals);
  const todayInfo = getTodayCalendarInfo();
  const weekALabel = parseDateInput(state.weekStartDates.a) ? formatLongDate(parseDateInput(state.weekStartDates.a)) : 'Not set';
  const weekBLabel = parseDateInput(state.weekStartDates.b) ? formatLongDate(parseDateInput(state.weekStartDates.b)) : 'Not set';
  groceryCache = groceryData;

  const metricCards = getMetricCards(meals, dayStats, groceryData);

  panel.innerHTML = [
    '<div class="pro-grid">',
      '<section class="pro-card">',
        '<div class="pro-card-head">',
          '<h3>Planner insights</h3>',
          '<button class="mini-btn" onclick="refreshPlannerIntelligence()">refresh</button>',
        '</div>',
        '<div class="metric-grid">',
          metricCards.map(card => '<div class="metric-item"><div class="metric-label">' + escapeHtml(card.label) + '</div><div class="metric-value">' + escapeHtml(card.value) + '</div></div>').join(''),
        '</div>',
        '<div class="day-load-list">',
          Object.keys(dayStats).map(day => {
            const item = dayStats[day];
            return '<div class="day-load-item"><span>' + escapeHtml(day) + '</span><span>' + (item.prepMins + item.cookMins).toFixed(0) + ' min, ' + item.protein.toFixed(0) + 'g protein</span></div>';
          }).join('') || '<div class="day-load-item"><span>No active week selected</span></div>',
        '</div>',
      '</section>',
      '<section class="pro-card pro-card-main">',
        '<div class="pro-card-head"><h3>Calendar sync</h3><span class="sub">Active: Week ' + activeWeekKey.toUpperCase() + '</span></div>',
        '<div class="chip-row">',
          '<label class="compact">Week A start <input type="date" id="week-a-date-input" value="' + escapeHtml(state.weekStartDates.a) + '"></label>',
          '<label class="compact">Week B start <input type="date" id="week-b-date-input" value="' + escapeHtml(state.weekStartDates.b) + '"></label>',
        '</div>',
        '<div class="chip-row">',
          '<button class="mini-btn" onclick="syncWeekToCurrent(\'a\')">Week A = this week</button>',
          '<button class="mini-btn" onclick="syncWeekToCurrent(\'b\')">Week B = next week</button>',
        '</div>',
        '<div class="day-load-list">',
          '<div class="day-load-item"><span>Week A start</span><span>' + escapeHtml(weekALabel) + '</span></div>',
          '<div class="day-load-item"><span>Week B start</span><span>' + escapeHtml(weekBLabel) + '</span></div>',
          todayInfo
            ? '<div class="day-load-item"><span>Today in plan</span><span>' + escapeHtml(todayInfo.weekLabel + ' / ' + todayInfo.dayName + ' / ' + todayInfo.dateLabel + ' (' + todayInfo.mealCount + ' meals)') + '</span></div>'
            : '<div class="day-load-item"><span>Today in plan</span><span>Not in mapped weeks</span></div>',
        '</div>',
      '</section>',
      '<section class="pro-card">',
        '<div class="pro-card-head"><h3>Smart suggestions</h3></div>',
        '<div class="chip-row">',
          '<button class="mini-btn" onclick="applySuggestion(\'quick\')">Add quick meal</button>',
          '<button class="mini-btn" onclick="applySuggestion(\'protein\')">Add high protein</button>',
          '<button class="mini-btn" onclick="applySuggestion(\'budget\')">Add budget meal</button>',
          '<button class="mini-btn" onclick="repeatBreakfastsInActiveWeek()">Repeat breakfasts</button>',
        '</div>',
        '<div class="warning-list">',
          warnings.map(item => '<div class="warning-item">' + escapeHtml(item) + '</div>').join(''),
        '</div>',
      '</section>',
      '<section class="pro-card pro-card-library">',
        '<div class="pro-card-head">',
          '<h3>Meal library</h3>',
          '<span class="sub">Drag from library into day cards</span>',
        '</div>',
        '<div class="library-list">',
          state.library.map(item => {
            return '<div class="library-meal dnd-item" draggable="true" data-library-id="' + escapeHtml(item.id) + '"><div class="library-name">' + escapeHtml(item.name) + '</div><div class="library-meta">' + escapeHtml(item.mealType) + ' - ' + toNumber(item.protein, 0) + 'g protein - ' + (toNumber(item.prepMins, 0) + toNumber(item.cookMins, 0)) + ' min</div><button class="mini-btn mini-danger" data-remove-library="' + escapeHtml(item.id) + '">remove</button></div>';
          }).join('') || '<div class="empty">Library is empty. Select a meal slot and click add selected to library.</div>',
        '</div>',
      '</section>',
      '<section class="pro-card pro-card-grocery">',
        '<div class="pro-card-head"><h3>Auto grocery and pantry</h3></div>',
        '<div class="chip-row">',
          '<label class="compact">People <input type="number" min="1" max="10" id="people-count-input" value="' + state.peopleCount + '"></label>',
          '<button class="mini-btn" onclick="clearBoughtItems()">clear bought</button>',
        '</div>',
        '<div class="section-list">',
          Object.keys(groceryData.bySection).map(section => {
            const items = groceryData.bySection[section];
            return '<div class="section-block"><div class="section-title">' + escapeHtml(section) + '</div>' + items.map(item => {
              const checked = item.buy ? 'checked' : '';
              return '<label class="grocery-row"><input type="checkbox" data-bought-key="' + escapeHtml(item.key) + '" ' + checked + '><span>' + escapeHtml(item.label) + '</span><span>' + item.needed.toFixed(1) + ' ' + escapeHtml(item.unit) + '</span><span>Rs ' + item.estimatedCost.toFixed(0) + '</span><button class="mini-btn" data-edit-price="' + escapeHtml(item.key) + '">price</button></label>';
            }).join('') + '</div>';
          }).join('') || '<div class="empty">No grocery items inferred yet.</div>',
        '</div>',
        '<div class="pantry-grid">',
          groceryData.list.map(item => {
            return '<label class="compact">' + escapeHtml(item.label) + ' pantry <input type="number" min="0" step="0.1" data-pantry-key="' + escapeHtml(item.key) + '" value="' + toNumber(state.pantry[item.key], 0) + '"></label>';
          }).join('') || '<div class="empty">Pantry fields appear when groceries are generated.</div>',
        '</div>',
      '</section>',
      '<section class="pro-card pro-card-batch">',
        '<div class="pro-card-head"><h3>Batch checklist</h3></div>',
        '<div class="checklist">',
          checklist.map(task => '<label class="check-item"><input type="checkbox" data-batch-id="' + escapeHtml(task.id) + '" ' + (task.done ? 'checked' : '') + '><span>' + escapeHtml(task.label) + '</span></label>').join('') || '<div class="empty">No batch tasks detected from current week.</div>',
        '</div>',
      '</section>',
      '<section class="pro-card">',
        '<div class="pro-card-head"><h3>Snapshots</h3><span class="sub">Version restore points</span></div>',
        '<div class="snapshot-list">',
          state.snapshots.map(snap => '<div class="snapshot-item"><div><strong>' + escapeHtml(snap.name) + '</strong><div class="sub">' + new Date(snap.savedAt).toLocaleString() + '</div></div><div class="chip-row"><button class="mini-btn" data-restore-snapshot="' + escapeHtml(snap.id) + '">restore</button><button class="mini-btn mini-danger" data-delete-snapshot="' + escapeHtml(snap.id) + '">delete</button></div></div>').join('') || '<div class="empty">No snapshots yet. Use save snapshot.</div>',
        '</div>',
      '</section>',
    '</div>'
  ].join('');

  refreshDraggableItems();
}

function refreshPlannerIntelligence() {
  ensureDataIntegrity();
  normalizeAllDayCardOrders();
  renderFeaturePanel();
  saveAppState();
}

function clearBoughtItems() {
  state.bought = {};
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('bought state cleared');
}

function updatePeopleCount(value) {
  state.peopleCount = Math.max(1, Math.min(10, toNumber(value, state.peopleCount)));
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
}

function editPriceForItem(key) {
  const current = toNumber(state.prices[key], DEFAULT_PRICES[key] || 10);
  const next = prompt('Price per unit for ' + key, String(current));
  if (next === null) {
    return;
  }
  state.prices[key] = Math.max(0, toNumber(next, current));
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
  updateStatus('price updated');
}

function removeLibraryItem(id) {
  state.library = state.library.filter(item => item.id !== id);
  refreshPlannerIntelligence();
  savePlannerState({ silent: true });
}

function handlePanelClick(event) {
  const removeLibrary = event.target.getAttribute('data-remove-library');
  if (removeLibrary) {
    removeLibraryItem(removeLibrary);
    return;
  }

  const restoreId = event.target.getAttribute('data-restore-snapshot');
  if (restoreId) {
    restoreSnapshot(restoreId);
    return;
  }

  const deleteId = event.target.getAttribute('data-delete-snapshot');
  if (deleteId) {
    deleteSnapshot(deleteId);
    return;
  }

  const editPrice = event.target.getAttribute('data-edit-price');
  if (editPrice) {
    editPriceForItem(editPrice);
  }
}

function handlePanelChange(event) {
  const peopleInput = event.target.id === 'people-count-input';
  if (peopleInput) {
    updatePeopleCount(event.target.value);
    return;
  }

  if (event.target.id === 'week-a-date-input') {
    setWeekStartDate('a', event.target.value);
    return;
  }

  if (event.target.id === 'week-b-date-input') {
    setWeekStartDate('b', event.target.value);
    return;
  }

  const boughtKey = event.target.getAttribute('data-bought-key');
  if (boughtKey) {
    state.bought[boughtKey] = event.target.checked;
    savePlannerState({ silent: true });
    return;
  }

  const pantryKey = event.target.getAttribute('data-pantry-key');
  if (pantryKey) {
    state.pantry[pantryKey] = Math.max(0, toNumber(event.target.value, 0));
    refreshPlannerIntelligence();
    savePlannerState({ silent: true });
    return;
  }

  const batchId = event.target.getAttribute('data-batch-id');
  if (batchId) {
    state.batchDone[batchId] = event.target.checked;
    savePlannerState({ silent: true });
  }
}

document.addEventListener('dragstart', event => {
  const selector = DRAG_RULES.map(rule => rule.item).join(',');
  const item = event.target.closest(selector);
  if (!item) {
    return;
  }

  draggedItem = item;
  draggedLibraryMealId = item.dataset.libraryId || null;
  draggedFromDayCard = item.closest('.day-card') || null;
  item.classList.add('dragging');
  setSelectedBlock(item);
});

document.addEventListener('dragend', () => {
  if (draggedItem) {
    draggedItem.classList.remove('dragging');
  }

  if (!draggedLibraryMealId) {
    normalizeAllDayCardOrders();
  }

  clearDropTargets();
  draggedItem = null;
  draggedLibraryMealId = null;
  draggedFromDayCard = null;
  scheduleSave();
});

document.addEventListener('dragover', event => {
  if (!draggedItem) {
    return;
  }

  const libraryDropCard = event.target.closest('.day-card');
  if (draggedLibraryMealId && libraryDropCard) {
    event.preventDefault();
    clearDropTargets();
    libraryDropCard.classList.add('drop-target');
    return;
  }

  const container = getDropContainer(event.target);
  if (!container) {
    return;
  }

  const rule = getMatchingRule(container, draggedItem);
  if (!rule) {
    return;
  }

  event.preventDefault();
  clearDropTargets();
  container.classList.add('drop-target');

  const afterElement = getAfterElement(container, rule.item, rule.axis, event);
  if (afterElement) {
    container.insertBefore(draggedItem, afterElement);
  } else {
    container.appendChild(draggedItem);
  }
});

document.addEventListener('drop', event => {
  if (draggedLibraryMealId) {
    const targetCard = event.target.closest('.day-card');
    if (targetCard) {
      upsertMealFromLibrary(draggedLibraryMealId, targetCard);
      normalizeDayCardOrder(targetCard);
      updateStatus('meal added from library');
    }
  } else {
    const dropCard = event.target.closest('.day-card');
    if (draggedFromDayCard) {
      normalizeDayCardOrder(draggedFromDayCard);
    }
    if (dropCard) {
      normalizeDayCardOrder(dropCard);
    }
  }
  clearDropTargets();
});

document.addEventListener('click', event => {
  handlePanelClick(event);

  const selected = event.target.closest('.meal-slot, .reuse-card, .grocery-item, .tip-list li, .library-meal');
  if (selected) {
    setSelectedBlock(selected);
  }

  const dayCard = event.target.closest('.day-card');
  if (dayCard && !event.target.closest('.meal-slot')) {
    setSelectedDayCard(dayCard);
  }

  const groceryItems = event.target.closest('.grocery-items');
  if (groceryItems) {
    setSelectedGroceryContainer(groceryItems);
  }

  if (!selected && !dayCard && !groceryItems && !event.target.closest('.tool-btn')) {
    clearSelection();
  }
});

document.addEventListener('change', event => {
  handlePanelChange(event);
});

document.addEventListener('keydown', event => {
  const active = document.activeElement;
  const isEditingText = active && active.isContentEditable;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    savePlannerState();
    return;
  }

  if (!isEditingText && (event.ctrlKey || event.metaKey)) {
    const pressed = event.key.toLowerCase();
    if (pressed === 'z') {
      event.preventDefault();
      if (event.shiftKey) {
        redoPlannerChange();
      } else {
        undoPlannerChange();
      }
      return;
    }
    if (pressed === 'y') {
      event.preventDefault();
      redoPlannerChange();
      return;
    }
    if (pressed === 'd' && selectedBlock) {
      event.preventDefault();
      duplicateSelectedBlock();
      return;
    }
    if (pressed === 'p') {
      event.preventDefault();
      printPlanner();
      return;
    }
  }

  if (event.key === 'Delete' && selectedBlock && !isEditingText) {
    deleteSelectedBlock();
  }
});

document.addEventListener('input', event => {
  if (event.target.closest('.wrap')) {
    if (event.target.closest('#planner-pro-panel') && !event.target.isContentEditable) {
      return;
    }

    if (!event.target.isContentEditable) {
      return;
    }

    if (event.target.classList && event.target.classList.contains('meal-name')) {
      const slot = event.target.closest('.meal-slot');
      if (slot) {
        getMealMeta(slot);
      }
    }
    refreshPlannerIntelligence();
    scheduleSave();
  }
});

window.addMealSlotToActiveDay = addMealSlotToActiveDay;
window.addGroceryItem = addGroceryItem;
window.deleteSelectedBlock = deleteSelectedBlock;
window.duplicateSelectedBlock = duplicateSelectedBlock;
window.undoPlannerChange = undoPlannerChange;
window.redoPlannerChange = redoPlannerChange;
window.savePlannerState = savePlannerState;
window.exportPlannerState = exportPlannerState;
window.triggerImportPlannerState = triggerImportPlannerState;
window.importPlannerState = importPlannerState;
window.resetPlannerState = resetPlannerState;
window.editSelectedMealMeta = editSelectedMealMeta;
window.addSelectedMealToLibrary = addSelectedMealToLibrary;
window.autoCreateLeftovers = autoCreateLeftovers;
window.repeatWeekAToB = repeatWeekAToB;
window.repeatBreakfastsInActiveWeek = repeatBreakfastsInActiveWeek;
window.saveSnapshot = saveSnapshot;
window.printPlanner = printPlanner;
window.generateSyncCode = generateSyncCode;
window.loadSyncCode = loadSyncCode;
window.refreshPlannerIntelligence = refreshPlannerIntelligence;
window.applySuggestion = applySuggestion;
window.clearBoughtItems = clearBoughtItems;
window.syncWeekToCurrent = syncWeekToCurrent;