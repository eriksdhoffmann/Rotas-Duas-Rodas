/**
 * Passaporte Rota Biker SC — Gamificação, Carimbos & Vale Café
 * Conecta os 7 Monumentos oficiais Rota Biker em Santa Catarina
 * (https://monumentobikers.com.br/monumentos/) + marcos das Serras 3D/360°,
 * persistindo carimbos, XP, patente e vouchers de café em localStorage.
 */
window.PassaporteBiker = (function () {
  const STORAGE_KEY = "rotas_biker_passaporte_v1";

  const CARIMBOS = [
    {
      id: "mon-24",
      stopIds: ["sc-mon-24", "poco-do-caixao"],
      numero: "#24",
      tipo: "monumento",
      nome: "Poço do Caixão",
      cidade: "Timbé do Sul · SC",
      rodovia: "SC-285 / Serra da Rocinha",
      xp: 200,
      premioCafe: "Café coado na lenha ao chegar do cânion",
      instagram: "https://www.instagram.com/campingpocodocaixao?igsh=ODZhZnZhZXV3b3Ew",
      scene360Id: "sc-mon-24",
      routeId: "sc-estado",
      stopId: "sc-mon-24",
      tSC: 0.0
    },
    {
      id: "mon-3",
      stopIds: ["sc-mon-3", "rdr-mirante-12"],
      numero: "#3",
      tipo: "monumento",
      nome: "Mirante do 12",
      cidade: "Lauro Müller · SC",
      rodovia: "SC-390 · Serra do Rio do Rastro",
      xp: 250,
      premioCafe: "Espresso duplo ou chocolate quente no pé da serra",
      instagram: "https://www.instagram.com/mirantedo12?igsh=Y245YXU0cG0wc2o1",
      scene360Id: "sc390-curvas",
      routeId: "rio-do-rastro",
      stopId: "rdr-mirante-12",
      tSC: 0.08
    },
    {
      id: "stamp-rdr-mirante",
      stopIds: ["rdr-mirante", "sc-rdr-mirante"],
      numero: "SC-390",
      tipo: "serra",
      nome: "Mirante 1.421 m Rio do Rastro",
      cidade: "Bom Jardim da Serra · SC",
      rodovia: "SC-390 · 284 Curvas",
      xp: 150,
      premioCafe: "Café serrano aquecido no deck oficial",
      scene360Id: "sc390-mirante",
      routeId: "rio-do-rastro",
      stopId: "rdr-mirante",
      tSC: 0.14
    },
    {
      id: "stamp-cb-corte",
      stopIds: ["cb-corte-rocha", "sc-cb-corte"],
      numero: "SC-370",
      tipo: "serra",
      nome: "Corte 90 m Corvo Branco",
      cidade: "Grão-Pará / Urubici · SC",
      rodovia: "SC-370 · Paredões",
      xp: 150,
      premioCafe: "Bônus de travessia da fenda de 90 m",
      scene360Id: "sc370-corte",
      routeId: "corvo-branco",
      stopId: "cb-corte-rocha",
      tSC: 0.24
    },
    {
      id: "mon-4",
      stopIds: ["sc-mon-4", "cb-rota-370"],
      numero: "#4",
      tipo: "monumento",
      nome: "Monumento Rota 370",
      cidade: "Urubici · SC",
      rodovia: "SC-370 · Serra do Corvo Branco",
      xp: 250,
      premioCafe: "Café passado artesanal + bolo de pinhão",
      instagram: "https://www.instagram.com/rota370urubici?igsh=MW9hZmFyeDZmMmlzbw==",
      scene360Id: "sc370-urubici",
      routeId: "corvo-branco",
      stopId: "cb-urubici",
      tSC: 0.30
    },
    {
      id: "mon-21",
      stopIds: ["sc-mon-21"],
      numero: "#21",
      tipo: "monumento",
      nome: "Parada Penhasco",
      cidade: "Penha · SC",
      rodovia: "Litoral Norte · Rota Atlântica",
      xp: 200,
      premioCafe: "Café gelado ou espresso vista mar",
      instagram: "https://www.instagram.com/penhascocervejaria?igsh=dTh6cHRsdngzcDh1&utm_source=qr",
      scene360Id: "sc-mon-21",
      routeId: "sc-estado",
      stopId: "sc-mon-21",
      tSC: 0.56
    },
    {
      id: "mon-6",
      stopIds: ["sc-mon-6"],
      numero: "#6",
      tipo: "monumento",
      nome: "Parada Rota Bike Café",
      cidade: "Rio dos Cedros · SC",
      rodovia: "Vale Europeu · Região dos Lagos",
      xp: 250,
      premioCafe: "Cappuccino cremoso oficial da parada",
      instagram: "https://www.instagram.com/rotabikecafe?igsh=MXMzeG9td3V2MDZqbw==",
      scene360Id: "sc-mon-6",
      routeId: "sc-estado",
      stopId: "sc-mon-6",
      tSC: 0.69
    },
    {
      id: "mon-7",
      stopIds: ["sc-mon-7"],
      numero: "#7",
      tipo: "monumento",
      nome: "Container da Serra",
      cidade: "Doutor Pedrinho · SC",
      rodovia: "SC-477 · Caminho das Cachoeiras",
      xp: 250,
      premioCafe: "Espresso da serra + pausa para fotos",
      instagram: "https://www.instagram.com/containerdaserra?igsh=MXEwd2E0OWV3em45Ng==",
      scene360Id: "sc-mon-7",
      routeId: "sc-estado",
      stopId: "sc-mon-7",
      tSC: 0.74
    },
    {
      id: "stamp-df-mirante",
      stopIds: ["df-mirante", "sc-df-mirante"],
      numero: "SC-418",
      tipo: "serra",
      nome: "Mirante Dona Francisca",
      cidade: "Joinville / Campo Alegre · SC",
      rodovia: "SC-418 · Serra do Mar",
      xp: 150,
      premioCafe: "Café colonial tradicional da serra",
      scene360Id: "sc418-mirante",
      routeId: "dona-francisca",
      stopId: "df-mirante",
      tSC: 0.80
    },
    {
      id: "mon-26",
      stopIds: ["sc-mon-26"],
      numero: "#26",
      tipo: "monumento",
      nome: "Restaurante Portal Grill",
      cidade: "Porto União · SC",
      rodovia: "BR-280 · Planalto Norte",
      xp: 300,
      premioCafe: "Café reforçado de conclusão do circuito SC",
      instagram: "https://www.instagram.com/restaurante.portalgrilloficial?igsh=MTltbXkzM21yNmV3aA==",
      scene360Id: "sc-mon-26",
      routeId: "sc-estado",
      stopId: "sc-mon-26",
      tSC: 1.0
    }
  ];

  const CAFE_TIERS = [
    {
      id: "cafe-espresso",
      minStamps: 2,
      minXp: 350,
      icone: "☕",
      titulo: "Vale 1 Café Espresso Cortesia",
      desc: "Desbloqueado ao carimbar 2 pontos da Rota Biker SC.",
      codigo: "SC-ESPRESSO-2R"
    },
    {
      id: "cafe-serrano",
      minStamps: 4,
      minXp: 750,
      icone: "🥐",
      titulo: "Combo Café Serrano + Cuca",
      desc: "Conquistado com 4 carimbos entre serras e monumentos.",
      codigo: "SC-SERRANO-4R"
    },
    {
      id: "cafe-ouro",
      minStamps: 7,
      minXp: 1400,
      icone: "🏅",
      titulo: "Passaporte Ouro SC · Café & Adesivo",
      desc: "Para quem cruzou o litoral, o vale e os cânions catarinenses.",
      codigo: "SC-OURO-7R"
    },
    {
      id: "cafe-lenda",
      minStamps: 10,
      minXp: 2100,
      icone: "👑",
      titulo: "Lenda Rota Biker SC · Circuito Completo",
      desc: "Todos os 7 monumentos e as 3 serras icônicas carimbados!",
      codigo: "SC-LENDA-10R"
    }
  ];

  let state = loadState();
  let callbacks = {
    onNavigateStop: () => {},
    onStateChange: () => {}
  };

  function defaultState() {
    return {
      stamps: {},
      visited360: [],
      redeemedRewards: {},
      riderName: "Motociclista SC",
      bonusXp: 0
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore storage quota
    }
  }

  function computeMetrics() {
    const stampIds = Object.keys(state.stamps);
    const totalStamps = stampIds.length;
    const monumentosCount = CARIMBOS.filter(
      (c) => c.tipo === "monumento" && state.stamps[c.id]
    ).length;
    const xpFromStamps = stampIds.reduce((sum, id) => {
      const entry = CARIMBOS.find((c) => c.id === id);
      return sum + (entry ? entry.xp : 150);
    }, 0);
    const xpFrom360 = (state.visited360 ? state.visited360.length : 0) * 50;
    const totalXp = xpFromStamps + xpFrom360 + (state.bonusXp || 0);

    let rank = "Piloto Iniciante";
    if (totalStamps >= 10) rank = "👑 Lenda Rota Biker SC";
    else if (totalStamps >= 7) rank = "🏅 Explorador Ouro SC";
    else if (totalStamps >= 4) rank = "⛰️ Mestre das Serras";
    else if (totalStamps >= 2) rank = "☕ Biker Estradeiro";

    const unlockedCoffees = CAFE_TIERS.filter(
      (tier) => totalStamps >= tier.minStamps || totalXp >= tier.minXp
    );
    return {
      totalStamps,
      maxStamps: CARIMBOS.length,
      monumentosCount,
      maxMonumentos: 7,
      totalXp,
      xpFrom360,
      rank,
      unlockedCoffees
    };
  }

  function findStampForStop(parada) {
    if (!parada) return null;
    if (parada.stampId) {
      return CARIMBOS.find((c) => c.id === parada.stampId) || null;
    }
    return CARIMBOS.find((c) => c.stopIds.includes(parada.id)) || null;
  }

  function stampPoint(stampId, via = "manual") {
    const item = CARIMBOS.find((c) => c.id === stampId);
    if (!item) return { added: false, item: null };

    const already = Boolean(state.stamps[stampId]);
    if (!already) {
      state.stamps[stampId] = {
        stampedAt: new Date().toISOString(),
        via
      };
      saveState();
      renderAll();
      callbacks.onStateChange(getSnapshot());
    }
    return { added: !already, item, metrics: computeMetrics() };
  }

  function stampByStop(parada, via = "rota") {
    const item = findStampForStop(parada);
    if (!item) return { added: false, item: null };
    return stampPoint(item.id, via);
  }

  function record360Visit(sceneId) {
    if (!sceneId) return false;
    if (!Array.isArray(state.visited360)) state.visited360 = [];
    let changed = false;
    if (!state.visited360.includes(sceneId)) {
      state.visited360.push(sceneId);
      changed = true;
    }
    // Se a cena 360 corresponde diretamente a um carimbo de serra ou monumento, carimba por exploração 360
    const matching = CARIMBOS.find((c) => c.scene360Id === sceneId);
    if (matching && !state.stamps[matching.id]) {
      state.stamps[matching.id] = {
        stampedAt: new Date().toISOString(),
        via: "tour-360"
      };
      changed = true;
    }
    if (changed) {
      saveState();
      renderAll();
      callbacks.onStateChange(getSnapshot());
    }
    return changed;
  }

  function redeemCoffee(tierId) {
    state.redeemedRewards[tierId] = new Date().toISOString();
    saveState();
    renderAll();
    callbacks.onStateChange(getSnapshot());
  }

  function resetProgress() {
    state = defaultState();
    saveState();
    renderAll();
    callbacks.onStateChange(getSnapshot());
  }

  function isStamped(stampId) {
    return Boolean(state.stamps[stampId]);
  }

  function getSnapshot() {
    return {
      state,
      carimbos: CARIMBOS,
      tiers: CAFE_TIERS,
      metrics: computeMetrics()
    };
  }

  function renderTopBadge() {
    const btn = document.getElementById("btnOpenPassport");
    if (!btn) return;
    const m = computeMetrics();
    const cafes = m.unlockedCoffees.length;
    btn.innerHTML = `☕ <span class="passport-badge-text">Passaporte ${m.totalStamps}/${m.maxStamps}</span> <span class="passport-xp-pill">${m.totalXp} XP</span>`;
    btn.classList.toggle("has-coffee", cafes > 0);
    btn.title = `${m.rank} · ${m.monumentosCount}/7 Monumentos Rota Biker · ${cafes} vale(s) café`;
  }

  function renderModalContent() {
    const container = document.getElementById("passportBody");
    if (!container) return;

    const m = computeMetrics();
    const pct = Math.round((m.totalStamps / m.maxStamps) * 100);

    const summaryHtml = `
      <div class="pass-hero">
        <div class="pass-hero-stats">
          <div>
            <span class="pass-kicker">Passaporte Oficial Duas Rodas · SC</span>
            <h4>${m.rank}</h4>
          </div>
          <div class="pass-score-box">
            <strong>${m.totalXp} XP</strong>
            <small>${m.monumentosCount}/7 Monumentos · ${m.totalStamps}/${m.maxStamps} Carimbos</small>
          </div>
        </div>
        <div class="pass-progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="pass-progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <h5 class="pass-section-title">☕ Recompensas de Café Desbloqueadas</h5>
      <div class="cafe-tiers-grid">
        ${CAFE_TIERS.map((tier) => {
          const unlocked = m.totalStamps >= tier.minStamps || m.totalXp >= tier.minXp;
          const redeemed = Boolean(state.redeemedRewards[tier.id]);
          return `
            <div class="cafe-tier-card ${unlocked ? "is-unlocked" : "is-locked"} ${redeemed ? "is-redeemed" : ""}">
              <div class="cafe-tier-icon">${tier.icone}</div>
              <div class="cafe-tier-info">
                <strong>${tier.titulo}</strong>
                <small>${tier.desc}</small>
                <div class="cafe-tier-foot">
                  <span class="cafe-code">${unlocked ? tier.codigo : `Faltam ${Math.max(0, tier.minStamps - m.totalStamps)} carimbo(s)`}</span>
                  ${
                    unlocked
                      ? redeemed
                        ? `<span class="cafe-status-tag">✓ Café Resgatado</span>`
                        : `<button type="button" class="btn-redeem-cafe" data-tier-id="${tier.id}">Resgatar Café</button>`
                      : ""
                  }
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <h5 class="pass-section-title">🏷️ Carimbos dos 7 Monumentos Rota Biker + Serras SC</h5>
      <div class="stamps-grid">
        ${CARIMBOS.map((c) => {
          const done = Boolean(state.stamps[c.id]);
          return `
            <article class="stamp-card ${done ? "is-stamped" : ""}" data-stamp-id="${c.id}">
              <div class="stamp-card-head">
                <span class="stamp-num">${c.numero}</span>
                <span class="stamp-xp">+${c.xp} XP</span>
              </div>
              <strong>${c.nome}</strong>
              <small>${c.cidade} · ${c.rodovia}</small>
              <p class="stamp-cafe-note">☕ ${c.premioCafe}</p>
              <div class="stamp-card-actions">
                ${
                  done
                    ? `<span class="stamp-done-seal">✓ CARIMBADO</span>`
                    : `<button type="button" class="btn-stamp-now" data-stamp-action="${c.id}">Carimbar Agora</button>`
                }
                <button type="button" class="btn-stamp-go" data-go-route="${c.routeId}" data-go-stop="${c.stopId}">🏍️ Ir ao Ponto</button>
                ${
                  c.instagram
                    ? `<a class="btn-stamp-ig" href="${c.instagram}" target="_blank" rel="noopener">↗ IG</a>`
                    : ""
                }
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;

    container.innerHTML = summaryHtml;

    container.querySelectorAll("[data-tier-id]").forEach((btn) => {
      btn.addEventListener("click", () => redeemCoffee(btn.dataset.tierId));
    });
    container.querySelectorAll("[data-stamp-action]").forEach((btn) => {
      btn.addEventListener("click", () => stampPoint(btn.dataset.stampAction, "passaporte"));
    });
    container.querySelectorAll("[data-go-route]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal();
        callbacks.onNavigateStop(btn.dataset.goRoute, btn.dataset.goStop);
      });
    });
  }

  function renderAll() {
    renderTopBadge();
    const modal = document.getElementById("passportModal");
    if (modal && modal.classList.contains("is-open")) {
      renderModalContent();
    }
  }

  function openModal() {
    const modal = document.getElementById("passportModal");
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    renderModalContent();
  }

  function closeModal() {
    const modal = document.getElementById("passportModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function init(opts = {}) {
    callbacks.onNavigateStop = opts.onNavigateStop || callbacks.onNavigateStop;
    callbacks.onStateChange = opts.onStateChange || callbacks.onStateChange;

    const btnOpen = document.getElementById("btnOpenPassport");
    if (btnOpen) btnOpen.addEventListener("click", openModal);

    const btnClose = document.getElementById("btnClosePassport");
    if (btnClose) btnClose.addEventListener("click", closeModal);

    const btnReset = document.getElementById("btnResetPassport");
    if (btnReset) btnReset.addEventListener("click", resetProgress);

    const modal = document.getElementById("passportModal");
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    }

    renderAll();
  }

  return {
    init,
    openModal,
    closeModal,
    stampPoint,
    stampByStop,
    record360Visit,
    findStampForStop,
    isStamped,
    getSnapshot,
    resetProgress,
    CARIMBOS,
    CAFE_TIERS
  };
})();
