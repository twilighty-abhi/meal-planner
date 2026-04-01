const STORAGE_KEY = 'mealPlannerState.v1';
const EXPORT_FILE_NAME = 'meal-planner-state.json';
const HISTORY_LIMIT = 120;
const DRAG_RULES = [
  { container: '.day-card', item: '.meal-slot', axis: 'y' },
  { container: '.reuse-flow', item: '.reuse-card', axis: 'y' },
  { container: '.grocery-items', item: '.grocery-item', axis: 'x' },
  { container: '.tip-list', item: 'li', axis: 'y' }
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

let draggedItem = null;
let selectedBlock = null;
let selectedDayCard = null;
let selectedGroceryContainer = null;
let saveTimer = null;
let historyStack = [];
let historyIndex = -1;
let isApplyingHistory = false;

loadPlannerState();

function switchPlan(id,el){
  document.querySelectorAll('.plan').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('plan-'+id).classList.add('active');
  el.classList.add('active');
  clearSelection();
  scheduleSave();
}

function setupEditableBoard(){
  document.querySelectorAll(EDITABLE_SELECTORS).forEach(node => {
    node.setAttribute('contenteditable', 'true');
    node.setAttribute('spellcheck', 'true');
  });
  refreshDraggableItems();
}

function refreshDraggableItems(){
  const selector = DRAG_RULES.map(rule => rule.item).join(',');
  document.querySelectorAll(selector).forEach(item => {
    item.setAttribute('draggable', 'true');
    item.classList.add('dnd-item');
  });
}

function getMatchingRule(container, item){
  return DRAG_RULES.find(rule => container.matches(rule.container) && item.matches(rule.item));
}

function getDropContainer(target){
  const selector = DRAG_RULES.map(rule => rule.container).join(',');
  return target.closest(selector);
}

function getAfterElement(container, selector, axis, event){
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

function clearDropTargets(){
  document.querySelectorAll('.drop-target').forEach(node => node.classList.remove('drop-target'));
}

function setSelectedBlock(block){
  if (selectedBlock) {
    selectedBlock.classList.remove('selected-block');
  }
  selectedBlock = block;
  if (selectedBlock) {
    selectedBlock.classList.add('selected-block');
  }
}

function clearSelection(){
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

function setSelectedDayCard(card){
  if (selectedDayCard) {
    selectedDayCard.classList.remove('selected-zone');
  }
  selectedDayCard = card;
  if (selectedDayCard) {
    selectedDayCard.classList.add('selected-zone');
  }
}

function setSelectedGroceryContainer(container){
  if (selectedGroceryContainer) {
    selectedGroceryContainer.classList.remove('selected-zone');
  }
  selectedGroceryContainer = container;
  if (selectedGroceryContainer) {
    selectedGroceryContainer.classList.add('selected-zone');
  }
}

function updateStatus(message){
  const status = document.getElementById('tool-status');
  if (!status) {
    return;
  }
  status.textContent = message;
  window.setTimeout(() => {
    if (status.textContent === message) {
      status.textContent = '';
    }
  }, 1800);
}

function scheduleSave(){
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(savePlannerState, 250);
}

function getCleanWrapHTML(){
  const wrap = document.querySelector('.wrap');
  const clone = wrap.cloneNode(true);
  clone.querySelectorAll('.selected-block, .selected-zone, .drop-target, .dragging').forEach(node => {
    node.classList.remove('selected-block', 'selected-zone', 'drop-target', 'dragging');
  });
  const statusNode = clone.querySelector('#tool-status');
  if (statusNode) {
    statusNode.textContent = '';
  }
  return clone.innerHTML;
}

function syncHistoryButtons(){
  const undoBtn = document.getElementById('undo-btn');
  const redoBtn = document.getElementById('redo-btn');
  if (undoBtn) {
    undoBtn.disabled = historyIndex <= 0;
  }
  if (redoBtn) {
    redoBtn.disabled = historyIndex >= historyStack.length - 1;
  }
}

function ensureEditorTools(){
  const tools = document.querySelector('.editor-tools');
  if (!tools) {
    return;
  }

  const statusNode = tools.querySelector('#tool-status');
  const noteNode = tools.querySelector('.tool-note');
  const anchorNode = noteNode || statusNode || null;
  const requiredButtons = [
    { id: 'undo-btn', label: 'undo', onclick: 'undoPlannerChange()' },
    { id: 'redo-btn', label: 'redo', onclick: 'redoPlannerChange()' },
    { id: 'duplicate-btn', label: 'duplicate selected', onclick: 'duplicateSelectedBlock()' },
    { id: 'export-btn', label: 'export json', onclick: 'exportPlannerState()' },
    { id: 'import-btn', label: 'import json', onclick: 'triggerImportPlannerState()' }
  ];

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

  if (!document.getElementById('import-state-file')) {
    const input = document.createElement('input');
    input.id = 'import-state-file';
    input.className = 'tool-input';
    input.type = 'file';
    input.accept = 'application/json';
    input.addEventListener('change', importPlannerState);
    tools.appendChild(input);
  }

  if (!noteNode) {
    const hint = document.createElement('span');
    hint.className = 'tool-note';
    hint.textContent = 'Click text to edit. Drag cards/chips/meal slots across categories.';
    tools.appendChild(hint);
  }

  if (!statusNode) {
    const status = document.createElement('span');
    status.id = 'tool-status';
    status.className = 'tool-status';
    tools.appendChild(status);
  }
}

function pushHistorySnapshot(snapshot, force){
  if (isApplyingHistory) {
    return;
  }

  const nextSnapshot = snapshot || getCleanWrapHTML();
  const currentSnapshot = historyStack[historyIndex];
  if (!force && currentSnapshot === nextSnapshot) {
    syncHistoryButtons();
    return;
  }

  historyStack = historyStack.slice(0, historyIndex + 1);
  historyStack.push(nextSnapshot);

  if (historyStack.length > HISTORY_LIMIT) {
    historyStack.shift();
  }

  historyIndex = historyStack.length - 1;
  syncHistoryButtons();
}

function initializeHistory(){
  historyStack = [];
  historyIndex = -1;
  pushHistorySnapshot(getCleanWrapHTML(), true);
}

function applyHistorySnapshot(index){
  if (index < 0 || index >= historyStack.length) {
    return;
  }

  isApplyingHistory = true;
  document.querySelector('.wrap').innerHTML = historyStack[index];
  isApplyingHistory = false;
  historyIndex = index;

  ensureEditorTools();
  clearSelection();
  setupEditableBoard();
  localStorage.setItem(STORAGE_KEY, historyStack[index]);
  syncHistoryButtons();
}

function undoPlannerChange(){
  if (historyIndex <= 0) {
    updateStatus('nothing to undo');
    return;
  }
  applyHistorySnapshot(historyIndex - 1);
  updateStatus('undo');
}

function redoPlannerChange(){
  if (historyIndex >= historyStack.length - 1) {
    updateStatus('nothing to redo');
    return;
  }
  applyHistorySnapshot(historyIndex + 1);
  updateStatus('redo');
}

function savePlannerState(){
  const snapshot = getCleanWrapHTML();
  localStorage.setItem(STORAGE_KEY, snapshot);
  pushHistorySnapshot(snapshot);
  updateStatus('saved');
}

function loadPlannerState(){
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    document.querySelector('.wrap').innerHTML = saved;
  }
  ensureEditorTools();
}

function resetPlannerState(){
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}

function addMealSlotToActiveDay(){
  const activePlan = document.querySelector('.plan.active');
  const targetCard = selectedDayCard && selectedDayCard.closest('.plan') === activePlan
    ? selectedDayCard
    : activePlan && activePlan.querySelector('.day-card');

  if (!targetCard) {
    updateStatus('open Week A or Week B first');
    return;
  }

  const slot = document.createElement('div');
  slot.className = 'meal-slot';
  slot.innerHTML = '<div class="meal-type">meal</div><div class="meal-name">New meal</div><div class="meal-note">edit details</div><span class="meal-tag tag-fresh">fresh</span>';
  targetCard.appendChild(slot);
  setupEditableBoard();
  setSelectedBlock(slot);
  updateStatus('meal slot added');
  scheduleSave();
}

function addGroceryItem(){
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

function duplicateSelectedBlock(){
  if (!selectedBlock) {
    updateStatus('select a block first');
    return;
  }
  const copy = selectedBlock.cloneNode(true);
  selectedBlock.insertAdjacentElement('afterend', copy);
  setupEditableBoard();
  setSelectedBlock(copy);
  updateStatus('duplicated');
  scheduleSave();
}

function exportPlannerState(){
  const payload = {
    type: 'meal-planner-state',
    version: 1,
    savedAt: new Date().toISOString(),
    html: getCleanWrapHTML()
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

function triggerImportPlannerState(){
  const input = document.getElementById('import-state-file');
  if (input) {
    input.click();
  }
}

function importPlannerState(event){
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
        throw new Error('invalid state');
      }

      document.querySelector('.wrap').innerHTML = parsed.html;
      ensureEditorTools();
      clearSelection();
      setupEditableBoard();
      initializeHistory();
      savePlannerState();
      updateStatus('imported');
    } catch (error) {
      updateStatus('invalid file');
    }
  };
  reader.readAsText(file);
}

function deleteSelectedBlock(){
  if (!selectedBlock) {
    updateStatus('select a block first');
    return;
  }
  selectedBlock.remove();
  selectedBlock = null;
  updateStatus('deleted');
  scheduleSave();
}

document.addEventListener('dragstart', event => {
  const selector = DRAG_RULES.map(rule => rule.item).join(',');
  const item = event.target.closest(selector);
  if (!item) {
    return;
  }
  draggedItem = item;
  item.classList.add('dragging');
  setSelectedBlock(item);
});

document.addEventListener('dragend', () => {
  if (draggedItem) {
    draggedItem.classList.remove('dragging');
  }
  clearDropTargets();
  draggedItem = null;
  scheduleSave();
});

document.addEventListener('dragover', event => {
  if (!draggedItem) {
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

document.addEventListener('drop', () => {
  clearDropTargets();
});

document.addEventListener('click', event => {
  const selected = event.target.closest('.meal-slot, .reuse-card, .grocery-item, .tip-list li');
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
  }

  if (event.key === 'Delete' && selectedBlock && !isEditingText) {
    deleteSelectedBlock();
  }
});

document.addEventListener('input', event => {
  if (event.target.closest('.wrap')) {
    scheduleSave();
  }
});

setupEditableBoard();
initializeHistory();
syncHistoryButtons();
