/**
 * Controlador Principal — Rotas Duas Rodas SC
 * Orquestra: Mapa 3D GLB/SHP + Motocicleta 3D + Serras 2-GLBs + Tour 360° + Chat Copiloto + Passaporte Café
 */
(function () {
  const DATA = window.ROTAS_DUAS_RODAS;
  let activeRouteId = "sc-estado";
  let activeFilter = "all";
  let activeStopId = null;
  let leafletMap = null;
  let leafletLayerGroup = null;

  function getRoute(id) {
    return DATA.rotas.find((r) => r.id === id) || DATA.rotas[0];
  }

  function showToast(html, durationMs = 3600) {
    const toast = document.getElementById("approachToast");
    if (!toast) return;
    toast.innerHTML = html;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-visible"), durationMs);
  }

  function hookEngine360Passport() {
    if (!window.Engine360) return;
    const origOpen = window.Engine360.open;
    const origLoad = window.Engine360.loadScene;
    window.Engine360.open = function (sceneId) {
      if (window.PassaporteBiker && sceneId) {
        window.PassaporteBiker.record360Visit(sceneId);
        if (window.TerrainMoto3D && window.TerrainMoto3D.refreshStopBeacons) {
          window.TerrainMoto3D.refreshStopBeacons();
        }
      }
      return origOpen.call(window.Engine360, sceneId);
    };
    window.Engine360.loadScene = function (sceneId) {
      if (window.PassaporteBiker && sceneId) {
        window.PassaporteBiker.record360Visit(sceneId);
        if (window.TerrainMoto3D && window.TerrainMoto3D.refreshStopBeacons) {
          window.TerrainMoto3D.refreshStopBeacons();
        }
      }
      return origLoad.call(window.Engine360, sceneId);
    };
  }

  function renderElevationSVG(route) {
    const pts = route.paradas;
    const w = 290;
    const h = 58;
    const padX = 8;
    const padY = 8;
    const minA = route.altitudeMin;
    const maxA = Math.max(route.altitudeMax, minA + 100);

    const coords = pts.map((p) => {
      const x = padX + p.t * (w - padX * 2);
      const y = h - padY - ((p.altitude - minA) / (maxA - minA)) * (h - padY * 2);
      return [x, y, p];
    });

    const lineD = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${coords[coords.length - 1][0].toFixed(1)},${h - padY} L${coords[0][0].toFixed(1)},${h - padY} Z`;

    const dots = coords
      .map(
        ([x, y, p]) =>
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${route.corRota}" stroke="#13171a" stroke-width="1.5"><title>${p.nome} (${p.altitude} m)</title></circle>`
      )
      .join("");

    return `
      <svg viewBox="0 0 ${w} ${h}" class="elev-svg" aria-label="Perfil altimétrico da rota">
        <defs>
          <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${route.corRota}" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="${route.corRota}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <path d="${areaD}" fill="url(#elevFill)"/>
        <path d="${lineD}" fill="none" stroke="${route.corRota}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${dots}
      </svg>
    `;
  }

  function renderRoutePanel(route) {
    document.getElementById("routeCodeBadge").textContent = route.codigo;
    document.getElementById("routeCodeBadge").style.backgroundColor = route.corRota;
    document.getElementById("routeTitle").textContent = route.nomeCompleto || route.nome;
    document.getElementById("routeSubtitle").textContent = `${route.trecho} · ${route.avaliacao}`;
    document.getElementById("routeSummary").textContent = route.resumo;

    document.getElementById("statDist").textContent = `${route.distanciaKm} km`;
    document.getElementById("statAlt").textContent = `${route.altitudeMax} m`;
    document.getElementById("statCurves").textContent = `${route.curvas}`;
    document.getElementById("routePiso").textContent = route.piso;
    document.getElementById("routeAlert").textContent = route.alertaClima;
    document.getElementById("elevationChart").innerHTML = renderElevationSVG(route);

    renderStopsList(route);
  }

  function renderStopsList(route) {
    const listEl = document.getElementById("stopsList");
    listEl.innerHTML = "";

    const filtered = route.paradas.filter(
      (p) => activeFilter === "all" || p.categoria === activeFilter
    );

    const pb = window.PassaporteBiker;
    filtered.forEach((parada) => {
      const cat = DATA.categoriasParada[parada.categoria] || DATA.categoriasParada.mirante;
      const stamped = pb && parada.stampId ? pb.isStamped(parada.stampId) : false;
      const item = document.createElement("button");
      item.type = "button";
      item.className = "stop-item" + (parada.id === activeStopId ? " is-active" : "") + (stamped ? " is-stamped" : "");
      item.dataset.stopId = parada.id;

      const stampTag = parada.stampId
        ? stamped
          ? `<span class="stop-stamp-pill is-done">✓ Carimbado</span>`
          : `<span class="stop-stamp-pill">🏷️ Vale Café</span>`
        : "";

      item.innerHTML = `
        <span class="stop-item-icon" style="color:${cat.cor}">${cat.icone}</span>
        <span class="stop-item-text">
          <strong>${parada.nome} ${stampTag}</strong>
          <small>Km ${parada.km} · ${parada.altitude} m · ${cat.label}</small>
        </span>
      `;
      item.addEventListener("click", () => {
        focusStop(route.id, parada.id, true);
      });
      listEl.appendChild(item);
    });
  }

  function refreshStopCardStampUI(parada) {
    const pb = window.PassaporteBiker;
    const stampMeta = pb ? pb.findStampForStop(parada) : null;
    const metaEl = document.getElementById("stopCardMonumentMeta");
    const btnStamp = document.getElementById("btnStopStamp");

    if (!stampMeta) {
      metaEl.hidden = true;
      btnStamp.hidden = true;
      return;
    }

    const done = pb.isStamped(stampMeta.id);
    metaEl.hidden = false;
    metaEl.classList.toggle("is-done", done);
    metaEl.innerHTML = `
      <div class="monument-meta-row">
        <strong>${stampMeta.tipo === "monumento" ? `🏆 Monumento Rota Biker ${stampMeta.numero}` : `⛰️ Marco Oficial ${stampMeta.numero}`}</strong>
        <span>${done ? "✓ Carimbado no Passaporte" : `+${stampMeta.xp} XP`}</span>
      </div>
      <div class="monument-meta-cafe">☕ ${stampMeta.premioCafe}</div>
      ${
        stampMeta.instagram
          ? `<a class="monument-ig-link" href="${stampMeta.instagram}" target="_blank" rel="noopener">↗ Instagram Oficial do Ponto</a>`
          : ""
      }
    `;

    btnStamp.hidden = false;
    btnStamp.textContent = done ? "✓ Ponto Carimbado" : "🏷️ Carimbar + Café";
    btnStamp.classList.toggle("is-done", done);
    btnStamp.onclick = () => {
      const res = pb.stampPoint(stampMeta.id, "cartao");
      refreshStopCardStampUI(parada);
      renderStopsList(getRoute(activeRouteId));
      window.TerrainMoto3D.refreshStopBeacons();
      if (res.added) {
        showToast(`🏆 <strong>${stampMeta.nome}</strong> carimbado! +${stampMeta.xp} XP · Total: ${res.metrics.totalStamps}/10`);
      }
    };
  }

  function openStopCard(parada, route) {
    activeStopId = parada.id;
    const cat = DATA.categoriasParada[parada.categoria] || DATA.categoriasParada.mirante;
    const card = document.getElementById("stopDetailCard");

    document.getElementById("stopCardCat").textContent = `${cat.icone} ${cat.label} · Km ${parada.km} · ${parada.altitude} m`;
    document.getElementById("stopCardCat").style.color = cat.cor;
    document.getElementById("stopCardTitle").textContent = parada.nome;
    document.getElementById("stopCardSummary").textContent = parada.resumo;
    document.getElementById("stopCardInfra").textContent = parada.oQueTem;
    document.getElementById("stopCardTip").textContent = parada.dicaPiloto;

    refreshStopCardStampUI(parada);

    const btn360 = document.getElementById("btnStopOpen360");
    btn360.onclick = () => {
      window.Engine360.open(parada.scene360Id);
      refreshStopCardStampUI(parada);
    };

    const btnDrill = document.getElementById("btnStopDrillSerra");
    if (parada.drillRouteId && parada.drillRouteId !== activeRouteId) {
      const targetRoute = getRoute(parada.drillRouteId);
      btnDrill.hidden = false;
      btnDrill.textContent = targetRoute.mode === "serra-2glb" ? `⛰️ 2 GLBs ${targetRoute.nome}` : `🌲 Abrir ${targetRoute.nome}`;
      btnDrill.onclick = () => selectRoute(parada.drillRouteId, true);
    } else {
      btnDrill.hidden = true;
    }

    const btnResume = document.getElementById("btnStopResumeRide");
    btnResume.onclick = () => {
      card.hidden = true;
      window.TerrainMoto3D.setPlaying(true);
      updatePlayBtn(true);
    };

    card.hidden = false;
    window.TerrainMoto3D.highlightStopPin(parada.id);

    document.querySelectorAll(".stop-item").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.stopId === parada.id);
    });
    void route;
  }

  function focusStop(routeId, stopId, pauseMoto = true) {
    if (routeId !== activeRouteId) {
      selectRoute(routeId, false);
    }
    const route = getRoute(routeId);
    const parada = route.paradas.find((p) => p.id === stopId) || route.paradas[0];
    setTimeout(() => {
      window.TerrainMoto3D.jumpToProgress(parada.t, !pauseMoto);
      updatePlayBtn(!pauseMoto);
      openStopCard(parada, route);
    }, routeId !== activeRouteId ? 240 : 0);
  }

  function selectRoute(routeId, autoPlay = true) {
    activeRouteId = routeId;
    activeStopId = null;
    activeFilter = "all";
    document.querySelectorAll(".filter-chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.filter === "all");
    });

    const route = getRoute(routeId);

    document.querySelectorAll(".route-nav-btn[data-route-id]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.routeId === routeId);
    });
    document.getElementById("btnOverviewSC").classList.remove("is-active");
    document.getElementById("stopDetailCard").hidden = true;
    document.getElementById("hudBar").classList.remove("is-hidden");

    window.TerrainMoto3D.loadRoute(routeId, 0.02, false);
    window.TerrainMoto3D.setPlaying(autoPlay);
    updatePlayBtn(autoPlay);
    renderRoutePanel(route);
  }

  function enterOverviewSC() {
    activeRouteId = "sc-estado";
    const route = getRoute("sc-estado");
    document.querySelectorAll(".route-nav-btn[data-route-id]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.routeId === "sc-estado");
    });
    document.getElementById("btnOverviewSC").classList.add("is-active");
    document.getElementById("stopDetailCard").hidden = true;
    document.getElementById("hudBar").classList.remove("is-hidden");
    renderRoutePanel(route);
    window.TerrainMoto3D.showOverviewSC();
    setCameraUI("orbit");
  }

  function updatePlayBtn(isPlaying) {
    const btn = document.getElementById("btnPlayPause");
    btn.textContent = isPlaying ? "⏸ Pausar" : "▶ Pilotar";
    btn.classList.toggle("is-playing", isPlaying);
  }

  function setCameraUI(mode) {
    window.TerrainMoto3D.setCameraMode(mode);
    document.querySelectorAll(".cam-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.cam === mode);
    });
  }

  function showApproachToast(parada) {
    const cat = DATA.categoriasParada[parada.categoria] || DATA.categoriasParada.mirante;
    const pb = window.PassaporteBiker;
    let suffix = "";
    if (pb && parada.stampId) {
      const res = pb.stampByStop(parada, "moto-passagem");
      if (res.added) {
        renderStopsList(getRoute(activeRouteId));
        window.TerrainMoto3D.refreshStopBeacons();
        const cafes = res.metrics.unlockedCoffees.length;
        suffix = ` · 🏷️ <strong>Carimbado +${res.item.xp} XP!</strong>${cafes > 0 ? ` ☕(${cafes} Café)` : ""}`;
      }
    }
    showToast(`<span>${cat.icone} Passando por <strong>${parada.nome.split(" · ")[0]}</strong> (${parada.altitude} m)${suffix}</span>`);
  }

  function openSatelliteMap() {
    const modal = document.getElementById("map2DModal");
    modal.classList.add("is-open");

    if (!window.L) return;
    if (!leafletMap) {
      leafletMap = L.map("leafletMapContainer", { zoomControl: true }).setView(DATA.meta.centroSC, 8);
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Satélite Esri · Rotas Duas Rodas SC",
        maxZoom: 18
      }).addTo(leafletMap);
      L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 18,
        opacity: 0.85
      }).addTo(leafletMap);
      leafletLayerGroup = L.layerGroup().addTo(leafletMap);
    }

    leafletLayerGroup.clearLayers();
    const activeRoute = getRoute(activeRouteId);
    const GIS = window.SC_GIS_DATA;

    // Desenha traçado real de cada rota (scTour + 3 serras)
    DATA.rotas.forEach((rota) => {
      const isCurrent = rota.id === activeRouteId;
      let latLngs = rota.gpsPath || [];
      if (rota.id === "sc-estado" && GIS && GIS.paths.scTour) {
        latLngs = GIS.paths.scTour.map(([lo, la]) => [la, lo]);
      } else if (rota.gisPathKey && GIS && GIS.paths[rota.gisPathKey]) {
        latLngs = GIS.paths[rota.gisPathKey].map(([lo, la]) => [la, lo]);
      }
      if (latLngs.length > 1) {
        L.polyline(latLngs, {
          color: rota.corRota,
          weight: isCurrent ? 5 : 3,
          opacity: isCurrent ? 0.95 : 0.65
        }).addTo(leafletLayerGroup);
      }

      rota.paradas.forEach((p) => {
        if (!p.coords) return;
        const cat = DATA.categoriasParada[p.categoria] || DATA.categoriasParada.mirante;
        const marker = L.circleMarker(p.coords, {
          radius: isCurrent ? 7 : 5,
          fillColor: cat.cor,
          color: "#ffffff",
          weight: 2,
          fillOpacity: 0.95
        }).addTo(leafletLayerGroup);

        marker.bindPopup(`
          <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:190px;">
            <div style="font-size:11px;font-weight:700;color:${cat.cor};text-transform:uppercase;">${rota.codigo} · ${cat.label}</div>
            <div style="font-size:14px;font-weight:800;margin:3px 0 4px;">${p.nome}</div>
            <div style="font-size:12px;color:#475569;margin-bottom:8px;">Km ${p.km} · ${p.altitude} m</div>
            <button type="button" onclick="window.__jumpFromMap2D('${rota.id}','${p.id}')"
              style="width:100%;padding:6px 10px;border:0;border-radius:6px;background:#0f172a;color:#fff;font-weight:700;cursor:pointer;">
              🏍️ Levar Moto 3D até aqui
            </button>
          </div>
        `);
      });
    });

    setTimeout(() => {
      leafletMap.invalidateSize();
      const targetCoords = activeRoute.paradas.filter((p) => p.coords).map((p) => p.coords);
      if (targetCoords.length > 1) {
        leafletMap.fitBounds(L.latLngBounds(targetCoords), { padding: [36, 36] });
      }
    }, 120);
  }

  window.__jumpFromMap2D = function (routeId, stopId) {
    document.getElementById("map2DModal").classList.remove("is-open");
    focusStop(routeId, stopId, true);
  };

  function handleChatAction(act) {
    if (act.type === "route") {
      selectRoute(act.routeId, true);
    } else if (act.type === "stop") {
      focusStop(act.routeId, act.stopId, true);
    } else if (act.type === "tour360") {
      window.Engine360.open(act.sceneId);
    } else if (act.type === "overview") {
      enterOverviewSC();
    } else if (act.type === "camera") {
      setCameraUI(act.mode);
    } else if (act.type === "passport") {
      window.PassaporteBiker.openModal();
    }
  }

  function init() {
    const navBar = document.getElementById("routeNavBar");
    DATA.rotas.forEach((rota) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "route-nav-btn";
      btn.dataset.routeId = rota.id;
      const glbTag = rota.mode === "serra-2glb" ? " · 2 GLBs" : rota.mode === "state-glb" ? " · GLB+SHP" : "";
      btn.title = `${rota.nomeCompleto || rota.nome}${glbTag}`;
      btn.innerHTML = `
        <span class="highway-shield" style="--shield-color:${rota.corRota}">${rota.codigo}</span>
        <span class="route-nav-name">${rota.nome}</span>
      `;
      btn.addEventListener("click", () => selectRoute(rota.id, true));
      navBar.appendChild(btn);
    });

    document.getElementById("btnOverviewSC").addEventListener("click", enterOverviewSC);

    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter;
        document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        renderStopsList(getRoute(activeRouteId));
      });
    });

    document.getElementById("btnPlayPause").addEventListener("click", () => {
      const next = !window.TerrainMoto3D.isPlaying();
      window.TerrainMoto3D.setPlaying(next);
      updatePlayBtn(next);
    });

    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        window.TerrainMoto3D.setSpeed(parseFloat(btn.dataset.speed));
      });
    });

    const scrubber = document.getElementById("routeScrubber");
    scrubber.addEventListener("input", () => {
      const t = parseFloat(scrubber.value) / 1000;
      window.TerrainMoto3D.jumpToProgress(t, window.TerrainMoto3D.isPlaying());
    });

    document.querySelectorAll(".cam-btn").forEach((btn) => {
      btn.addEventListener("click", () => setCameraUI(btn.dataset.cam));
    });

    document.getElementById("btnOpenNearest360").addEventListener("click", () => {
      const nearest = window.TerrainMoto3D.getNearestStop();
      const route = getRoute(activeRouteId);
      const sceneId = (nearest && nearest.scene360Id) || route.paradas[0].scene360Id;
      window.Engine360.open(sceneId);
    });

    document.getElementById("btnOpenMap2D").addEventListener("click", openSatelliteMap);
    document.getElementById("btnCloseMap2D").addEventListener("click", () => {
      document.getElementById("map2DModal").classList.remove("is-open");
    });

    document.getElementById("btnCloseStopCard").addEventListener("click", () => {
      document.getElementById("stopDetailCard").hidden = true;
    });

    const leftDrawer = document.getElementById("routeDrawer");
    document.getElementById("btnToggleRouteDrawer").addEventListener("click", () => {
      leftDrawer.classList.toggle("is-collapsed");
    });

    const chatDrawer = document.getElementById("chatDrawer");
    document.getElementById("btnToggleChat").addEventListener("click", () => {
      chatDrawer.classList.toggle("is-open");
    });
    document.getElementById("btnCloseChat").addEventListener("click", () => {
      chatDrawer.classList.remove("is-open");
    });

    // Em telas mobile (< 780px), recolhe o chat na abertura para mostrar o mapa 3D livremente
    if (window.innerWidth <= 780) {
      chatDrawer.classList.remove("is-open");
      leftDrawer.classList.add("is-collapsed");
    }

    window.PassaporteBiker.init({
      onNavigateStop: (rId, sId) => focusStop(rId, sId, true),
      onStateChange: () => {
        renderStopsList(getRoute(activeRouteId));
        window.TerrainMoto3D.refreshStopBeacons();
      }
    });

    window.Engine360.init();
    hookEngine360Passport();
    window.ChatCopiloto.init(handleChatAction);

    const loadingBanner = document.getElementById("glbLoadingBanner");
    const loadingText = document.getElementById("glbLoadingText");

    window.TerrainMoto3D.init({
      containerId: "viewport3D",
      markersLayerId: "pins3DLayer",
      onLoadingChange: (isLoading, msg) => {
        if (!loadingBanner) return;
        loadingBanner.hidden = !isLoading;
        if (loadingText && msg) loadingText.textContent = msg;
      },
      onTelemetry: ({ progress, altitudeM, speedKmh, kmAtual, leanDeg }) => {
        scrubber.value = Math.round(progress * 1000);
        document.getElementById("telAlt").textContent = `${altitudeM} m`;
        document.getElementById("telSpeed").textContent = `${speedKmh} km/h`;
        document.getElementById("telKm").textContent = `${kmAtual} km`;
        document.getElementById("telLean").textContent = `${leanDeg}°`;
      },
      onStopClick: (parada, route) => {
        updatePlayBtn(false);
        openStopCard(parada, route);
      },
      onRouteSelectFromOverview: (routeId) => {
        selectRoute(routeId, true);
      },
      onStopApproach: (parada) => {
        showApproachToast(parada);
        window.TerrainMoto3D.highlightStopPin(parada.id);
      }
    });

    // Inicia no Circuito Estadual SC (sc_terreno.glb + contornos SHP + motinha Kibiji + 7 Monumentos)
    selectRoute("sc-estado", true);
    setCameraUI("chase");
  }

  window.addEventListener("DOMContentLoaded", init);
})();
