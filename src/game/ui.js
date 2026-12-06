import { CATEGORIES, UPGRADES } from './constants.js';
import { HOTBAR_BLOCKS } from './voxels.js';

export function createUI(callbacks) {
  const el = {
    orbCount: document.getElementById('orb-count'),
    scoreVal: document.getElementById('score-val'),
    comboVal: document.getElementById('combo-val'),
    aetherFill: document.getElementById('aether-fill'),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    viewTabs: Array.from(document.querySelectorAll('.view-tab')),
    btnRtx: document.getElementById('btn-rtx'),
    btnFly: document.getElementById('btn-fly'),
    btnFp: document.getElementById('btn-fp'),
    btnSky: document.getElementById('btn-sky'),
    btnSpawnPet: document.getElementById('btn-spawn-pet'),
    btnConnect: document.getElementById('btn-connect'),
    crosshair: document.getElementById('crosshair'),
    hotbar: document.getElementById('hotbar'),
    btnAddNode: document.getElementById('btn-add-node'),
    btnPanelToggle: document.getElementById('btn-panel-toggle'),
    btnAudio: document.getElementById('btn-audio'),
    questToast: document.getElementById('quest-toast'),
    questText: document.getElementById('quest-text'),
    interactPrompt: document.getElementById('interact-prompt'),
    interactText: document.getElementById('interact-text'),
    sidePanel: document.getElementById('side-panel'),
    btnClosePanel: document.getElementById('btn-close-panel'),
    panelSubtitle: document.getElementById('panel-subtitle'),
    panelTitle: document.getElementById('panel-title'),
    panelTabs: Array.from(document.querySelectorAll('.panel-tab')),
    tabQuests: document.getElementById('tab-quests'),
    tabInspector: document.getElementById('tab-inspector'),
    tabUpgrades: document.getElementById('tab-upgrades'),
    categoryBar: document.getElementById('category-bar'),
    startOverlay: document.getElementById('start-overlay'),
    btnStartGame: document.getElementById('btn-start-game'),
    addModal: document.getElementById('add-modal'),
    addOrbForm: document.getElementById('add-orb-form'),
    btnCancelAdd: document.getElementById('btn-cancel-add'),
    newOrbTitle: document.getElementById('new-orb-title'),
    newOrbCat: document.getElementById('new-orb-cat'),
    newOrbNote: document.getElementById('new-orb-note'),
    victoryOverlay: document.getElementById('victory-overlay'),
    victorySummary: document.getElementById('victory-summary'),
    btnContinueFree: document.getElementById('btn-continue-free'),
    btnRestartGame: document.getElementById('btn-restart-game')
  };

  let activePanelTab = 'quests';

  function openPanel(tab = null) {
    el.sidePanel.classList.remove('closed');
    if (tab) setPanelTab(tab);
  }

  function closePanel() {
    el.sidePanel.classList.add('closed');
  }

  function setPanelTab(tab) {
    activePanelTab = tab;
    el.panelTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tab));
    el.tabQuests.classList.toggle('hidden', tab !== 'quests');
    el.tabInspector.classList.toggle('hidden', tab !== 'inspector');
    el.tabUpgrades.classList.toggle('hidden', tab !== 'upgrades');
  }

  el.panelTabs.forEach((btn) => {
    btn.addEventListener('click', () => setPanelTab(btn.dataset.tab));
  });

  el.btnPanelToggle.addEventListener('click', () => {
    if (el.sidePanel.classList.contains('closed')) {
      openPanel();
    } else {
      closePanel();
    }
  });
  el.btnClosePanel.addEventListener('click', closePanel);

  // View tabs
  el.viewTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onChangeView(btn.dataset.view);
    });
  });

  function setActiveView(view) {
    el.viewTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
  }

  // Search
  el.searchInput.addEventListener('input', () => {
    const val = el.searchInput.value;
    el.searchClear.classList.toggle('hidden', !val);
    callbacks.onSearch(val);
  });
  el.searchClear.addEventListener('click', () => {
    el.searchInput.value = '';
    el.searchClear.classList.add('hidden');
    callbacks.onSearch('');
  });

  // Connect mode, RTX toggle & Open-World Sandbox Buttons
  el.btnRtx.addEventListener('click', () => {
    const rtxOn = callbacks.onToggleRtx();
    el.btnRtx.textContent = rtxOn ? 'RTX: ON' : 'RTX: OFF';
    el.btnRtx.classList.toggle('active', rtxOn);
  });
  el.btnFly.addEventListener('click', () => {
    const on = callbacks.onToggleFly();
    el.btnFly.classList.toggle('active', on);
  });
  el.btnFp.addEventListener('click', () => {
    const on = callbacks.onToggleFirstPerson();
    el.btnFp.classList.toggle('active', on);
    el.crosshair.classList.toggle('hidden', !on);
  });
  el.btnSky.addEventListener('click', () => {
    const name = callbacks.onCycleSky();
    el.btnSky.textContent = name.split(' ')[1] || name;
  });
  el.btnSpawnPet.addEventListener('click', callbacks.onSpawnPet);
  el.btnConnect.addEventListener('click', callbacks.onToggleConnect);

  function renderHotbar(selectedIdx) {
    el.hotbar.innerHTML = HOTBAR_BLOCKS.map(
      (b, idx) => `
        <button class="hotbar-slot ${idx === selectedIdx ? 'active' : ''}" data-slot="${idx}">
          <span class="hotbar-num">${idx + 1}</span>
          <span class="hotbar-swatch" style="background:${b.color}"></span>
          <span>${b.name}</span>
        </button>
      `
    ).join('');
    el.hotbar.querySelectorAll('.hotbar-slot').forEach((btn) => {
      btn.addEventListener('click', () => callbacks.onSelectHotbar(Number(btn.dataset.slot)));
    });
  }
  el.btnAudio.addEventListener('click', () => {
    const muted = callbacks.onToggleAudio();
    el.btnAudio.textContent = muted ? '🔇' : '🔊';
  });

  // Add node modal
  el.btnAddNode.addEventListener('click', () => {
    el.addModal.classList.remove('hidden');
    el.newOrbTitle.focus();
  });
  el.btnCancelAdd.addEventListener('click', () => el.addModal.classList.add('hidden'));
  el.addOrbForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el.newOrbTitle.value.trim();
    if (!title) return;
    callbacks.onCreateOrb({
      title,
      category: el.newOrbCat.value,
      excerpt: el.newOrbNote.value.trim() || 'Custom memory orb launched from the Glass Study.'
    });
    el.addOrbForm.reset();
    el.addModal.classList.add('hidden');
  });

  // Start & Victory buttons
  el.btnStartGame.addEventListener('click', () => {
    el.startOverlay.classList.add('hidden');
    callbacks.onStartGame();
  });
  el.btnContinueFree.addEventListener('click', () => {
    el.victoryOverlay.classList.add('hidden');
  });
  el.btnRestartGame.addEventListener('click', () => {
    window.location.reload();
  });

  function renderCategoryBar(orbs, activeCategory) {
    el.categoryBar.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.className = `cat-btn ${activeCategory === 'All' ? 'active' : ''}`;
    allBtn.textContent = `All (${orbs.filter((o) => o.collected).length}/${orbs.length})`;
    allBtn.addEventListener('click', () => callbacks.onSelectCategory('All'));
    el.categoryBar.appendChild(allBtn);

    Object.entries(CATEGORIES).forEach(([name, info]) => {
      const total = orbs.filter((o) => o.category === name).length;
      const done = orbs.filter((o) => o.category === name && o.collected).length;
      const btn = document.createElement('button');
      btn.className = `cat-btn ${activeCategory === name ? 'active' : ''}`;
      btn.innerHTML = `<span class="cat-dot" style="background:${info.hex}"></span><span>${name}</span><span style="opacity:.6">${done}/${total}</span>`;
      btn.addEventListener('click', () => callbacks.onSelectCategory(name));
      el.categoryBar.appendChild(btn);
    });
  }

  function renderQuests(gameState, orbs) {
    const collectedCount = orbs.filter((o) => o.collected).length;
    const maxCatCount = Math.max(
      0,
      ...Object.keys(CATEGORIES).map((c) => orbs.filter((o) => o.category === c && o.collected).length)
    );

    const quests = [
      {
        title: 'First Spark',
        desc: 'Fly or walk to collect your first Memory Orb.',
        cur: Math.min(1, collectedCount),
        max: 1
      },
      {
        title: 'Cluster Harmonizer',
        desc: 'Recover 3 orbs belonging to the same category.',
        cur: Math.min(3, maxCatCount),
        max: 3
      },
      {
        title: 'Synapse Linker',
        desc: 'Use Connect mode to link 2 collected orbs together.',
        cur: Math.min(1, gameState.playerLinks),
        max: 1
      },
      {
        title: 'Void Defender',
        desc: 'Press Shift to banish a Void Wisp with Aether Pulse.',
        cur: Math.min(1, gameState.wispsBanished),
        max: 1
      },
      {
        title: 'Animal Whisperer',
        desc: 'Walk up to any voxel fox, sheep, bee, or wolf and press F to pet.',
        cur: Math.min(1, gameState.animalsPetted),
        max: 1
      },
      {
        title: 'Treasure Hunter',
        desc: 'Find and open the 5 Treasure Chests across the sky islands.',
        cur: Math.min(5, gameState.chestsOpened),
        max: 5
      },
      {
        title: 'Full Mind Awakening',
        desc: `Restore all ${orbs.length} Memory Orbs to illuminate the island.`,
        cur: collectedCount,
        max: orbs.length
      }
    ];

    const nextActive = quests.find((q) => q.cur < q.max);
    el.questText.textContent = nextActive
      ? `${nextActive.title}: ${nextActive.desc} (${nextActive.cur}/${nextActive.max})`
      : 'All quests complete! Enjoy endless Sky Sanctuary exploration.';

    el.tabQuests.innerHTML =
      quests
        .map((q) => {
          const done = q.cur >= q.max;
          const pct = Math.round((q.cur / q.max) * 100);
          return `
            <div class="panel-card quest-item ${done ? 'done' : ''}">
              <div class="quest-row">
                <span>${done ? '✓ ' : ''}${q.title}</span>
                <span>${q.cur}/${q.max}</span>
              </div>
              <p>${q.desc}</p>
              <div class="quest-progress-bar">
                <div class="quest-progress-fill" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join('') +
      `<div class="panel-card">
        <h4>Open-World Sandbox</h4>
        <p>Every block is editable and auto-saved locally. You can reset the 8 islands to default anytime.</p>
        <button id="btn-reset-world" class="upgrade-btn">Reset World Terrain</button>
      </div>`;

    const resetBtn = document.getElementById('btn-reset-world');
    if (resetBtn) resetBtn.addEventListener('click', callbacks.onResetWorld);
  }

  function renderInspector(orb, orbs) {
    if (!orb) {
      el.tabInspector.innerHTML = `
        <div class="panel-card">
          <h4>No Orb Selected</h4>
          <p>Click any floating orb label in the sky, or fly close to an orb and press <kbd>F</kbd> to inspect and tether it.</p>
        </div>
      `;
      return;
    }

    el.panelSubtitle.textContent = `${orb.category} · ${orb.collected ? 'Synced to Study' : 'Drifting in Orbit'}`;
    el.panelTitle.textContent = orb.title;

    const connectedNodes = orb.links
      .map((id) => orbs.find((o) => o.id === id))
      .filter(Boolean);

    el.tabInspector.innerHTML = `
      <div class="panel-card">
        <h4>Memory Excerpt</h4>
        <p>${orb.excerpt}</p>
      </div>
      <div class="panel-card">
        <h4>Connected Paths (${connectedNodes.length})</h4>
        <div class="chip-list" id="inspector-chips">
          ${connectedNodes
            .map((n) => `<button class="node-chip" data-id="${n.id}">${n.title}</button>`)
            .join('')}
        </div>
      </div>
      <div class="panel-card">
        <h4>Actions</h4>
        <button id="insp-focus-btn" class="upgrade-btn">Focus Camera on Orb</button>
        ${
          orb.collected
            ? '<button id="insp-connect-btn" class="upgrade-btn">Start Link From This Orb</button>'
            : '<p style="margin-top:8px">Fly near this orb in 3D space to capture and tether it!</p>'
        }
      </div>
    `;

    el.tabInspector.querySelectorAll('.node-chip').forEach((chip) => {
      chip.addEventListener('click', () => callbacks.onFocusOrbById(chip.dataset.id));
    });
    const focusBtn = document.getElementById('insp-focus-btn');
    if (focusBtn) focusBtn.addEventListener('click', () => callbacks.onFocusOrbById(orb.id));
    const connBtn = document.getElementById('insp-connect-btn');
    if (connBtn) connBtn.addEventListener('click', () => callbacks.onStartConnectFrom(orb));
  }

  function renderUpgrades(gameState) {
    el.tabUpgrades.innerHTML = `
      <div class="panel-card">
        <h4>Available Sparks: <span style="color:#7dd3fc">${gameState.sparks}</span></h4>
        <p>Collect orbs, connect clusters, and banish Void Wisps to earn Sparks for island upgrades.</p>
      </div>
      ${UPGRADES.map((u) => {
        const owned = gameState.upgrades.has(u.id);
        const canBuy = !owned && gameState.sparks >= u.cost;
        return `
          <div class="panel-card ${owned ? 'done' : ''}">
            <div class="quest-row">
              <span>${u.name}</span>
              <span>${owned ? 'Unlocked' : `${u.cost} Sparks`}</span>
            </div>
            <p>${u.desc}</p>
            <button
              class="upgrade-btn"
              data-upgrade="${u.id}"
              ${owned || !canBuy ? 'disabled' : ''}
            >
              ${owned ? 'Active' : canBuy ? `Unlock (${u.cost} Sparks)` : `Need ${u.cost - gameState.sparks} more Sparks`}
            </button>
          </div>
        `;
      }).join('')}
    `;

    el.tabUpgrades.querySelectorAll('[data-upgrade]').forEach((btn) => {
      btn.addEventListener('click', () => callbacks.onBuyUpgrade(btn.dataset.upgrade));
    });
  }

  function updateHUD(gameState, orbs, playerAether) {
    const collected = orbs.filter((o) => o.collected).length;
    el.orbCount.textContent = `${collected} / ${orbs.length} orbs`;
    el.scoreVal.textContent = gameState.score.toLocaleString();
    el.comboVal.textContent = `x${gameState.combo}`;
    el.aetherFill.style.width = `${Math.max(0, Math.min(100, playerAether))}%`;
    el.btnConnect.classList.toggle('active', gameState.connectMode);
  }

  function showInteractPrompt(text) {
    if (!text) {
      el.interactPrompt.classList.add('hidden');
      return;
    }
    el.interactText.textContent = text;
    el.interactPrompt.classList.remove('hidden');
  }

  function showVictory(score) {
    el.victorySummary.textContent = `You restored all Memory Orbs and lit up the floating sanctuary with a final score of ${score.toLocaleString()}!`;
    el.victoryOverlay.classList.remove('hidden');
  }

  return {
    el,
    openPanel,
    closePanel,
    setPanelTab,
    setActiveView,
    renderCategoryBar,
    renderHotbar,
    renderQuests,
    renderInspector,
    renderUpgrades,
    updateHUD,
    showInteractPrompt,
    showVictory
  };
}
