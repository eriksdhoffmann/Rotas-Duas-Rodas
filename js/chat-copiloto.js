/**
 * Copiloto Duas Rodas — Chat Interativo conectado ao Mapa 3D GLB/SHP, Tour 360° & Passaporte Café
 * Responde dúvidas de mototurismo em Santa Catarina e executa ações diretas no mapa 3D.
 */
window.ChatCopiloto = (function () {
  let messagesEl, inputEl, formEl;
  let actionsHandler = () => {};

  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function appendMessage(role, htmlText, actions = []) {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg chat-msg-${role}`;
    bubble.innerHTML = `<div class="chat-msg-body">${htmlText}</div>`;

    if (actions.length > 0) {
      const bar = document.createElement("div");
      bar.className = "chat-actions";
      actions.forEach((act) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chat-action-btn";
        btn.textContent = act.label;
        btn.addEventListener("click", () => actionsHandler(act));
        bar.appendChild(btn);
      });
      bubble.appendChild(bar);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function answerQuery(rawText) {
    const q = normalize(rawText);
    const rotas = window.ROTAS_DUAS_RODAS.rotas;
    const findRoute = (id) => rotas.find((r) => r.id === id) || rotas[0];
    const rdr = findRoute("rio-do-rastro");
    const cb = findRoute("corvo-branco");
    const df = findRoute("dona-francisca");

    // 1. Passaporte Rota Biker / 7 Monumentos / Café
    if (
      q.includes("monumento") ||
      q.includes("passaporte") ||
      q.includes("carimbo") ||
      q.includes("cafe") ||
      q.includes("biker") ||
      q.includes("voucher")
    ) {
      if (q.includes("rastro") || q.includes("390")) {
        return {
          text: `<strong>Monumentos &amp; Cafés na Serra do Rio do Rastro (SC-390):</strong><br>
          • <strong>#3 Mirante do 12 (Lauro Müller):</strong> Monumento oficial na subida — garante carimbo +250 XP para seu café!<br>
          • <strong>Mirante 1.421 m (Divisa dos 2 GLBs):</strong> Deck oficial + café panorâmico no encontro de Lauro Müller com Bom Jardim da Serra.<br>
          • <strong>Cânion da Ronda &amp; Bom Jardim:</strong> Campos de altitude e cafés de inverno.`,
          actions: [
            { type: "stop", routeId: "rio-do-rastro", stopId: "rdr-mirante-12", label: "🏆 Monumento #3 (Carimbar)" },
            { type: "stop", routeId: "rio-do-rastro", stopId: "rdr-mirante", label: "⛰️ Mirante 1.421 m" },
            { type: "passport", label: "☕ Abrir Passaporte & Vale Café" }
          ]
        };
      }
      return {
        text: `<strong>Circuito Oficial · 7 Monumentos Rota Biker em Santa Catarina:</strong><br>
        • <strong>#24</strong> Poço do Caixão (Timbé do Sul)<br>
        • <strong>#3</strong> Mirante do 12 (Lauro Müller · SC-390)<br>
        • <strong>#4</strong> Rota 370 (Urubici · SC-370)<br>
        • <strong>#21</strong> Parada Penhasco (Penha)<br>
        • <strong>#6</strong> Parada Rota Bike Café (Rio dos Cedros)<br>
        • <strong>#7</strong> Container da Serra (Doutor Pedrinho)<br>
        • <strong>#26</strong> Portal Grill (Porto União)<br>
        Conforme a motinha roda pelo mapa GLB + SHP de SC (ou quando você abre o 360°), cada ponto carimba seu passaporte e libera <strong>Vale Café</strong>!`,
        actions: [
          { type: "route", routeId: "sc-estado", label: "🗺️ Ver Moto no Mapa SC (SHP+GLB)" },
          { type: "passport", label: "☕ Abrir Passaporte & Café" },
          { type: "stop", routeId: "corvo-branco", stopId: "cb-urubici", label: "🏆 Monumento #4 (Urubici)" }
        ]
      };
    }

    // 2. Mapa SC GLB + SHP (estilo Kibiji)
    if (q.includes("shp") || q.includes("estado") || q.includes("kibiji") || q.includes("mapa sc") || q.includes("brasil") || q.includes("circuit")) {
      return {
        text: `No modo <strong>Mapa Estadual SC (GLB + SHP)</strong>, o relevo 3D real de Santa Catarina recebe os contornos SHP das 15 Regiões Turísticas e dos municípios de serra. A motinha percorre o traçado OSRM real ligando os <strong>7 Monumentos Rota Biker</strong> com rastro luminoso estilo Kibiji!`,
        actions: [
          { type: "route", routeId: "sc-estado", label: "🏍️ Seguir Moto no Mapa SC" },
          { type: "overview", label: "🛰️ Vista Aérea de SC" },
          { type: "passport", label: "🏆 Ver Passaporte Café" }
        ]
      };
    }

    // 3. Serra do Corvo Branco (2 GLBs: Grão-Pará + Urubici)
    if (q.includes("corvo") || q.includes("370") || q.includes("urubici") || q.includes("grao") || q.includes("paredao")) {
      return {
        text: `<strong>Serra do Corvo Branco (${cb.codigo}) — 2 GLBs Costurados:</strong> Relevo oficial unindo <strong>Grão-Pará (4206108)</strong> + <strong>Urubici (4218905)</strong>.<br>
        • Passa pela Ferradura (Grão-Pará), cruza o <strong>Corte de 90 m</strong> na divisa exata dos 2 GLBs com 360° real de moto e chega ao <strong>Monumento #4 Rota 370</strong> em Urubici.`,
        actions: [
          { type: "route", routeId: "corvo-branco", label: "⛰️ Abrir 2 GLBs Corvo Branco" },
          { type: "stop", routeId: "corvo-branco", stopId: "cb-corte-rocha", label: "📍 Corte 90 m (Divisa 2 GLBs)" },
          { type: "tour360", sceneId: "sc370-corte", label: "🌐 Abrir Tour 360° de Moto" }
        ]
      };
    }

    // 4. Serra do Rio do Rastro (2 GLBs: Lauro Müller + Bom Jardim)
    if (q.includes("rastro") || q.includes("390") || q.includes("lauro") || q.includes("bom jardim")) {
      return {
        text: `<strong>Serra do Rio do Rastro (${rdr.codigo}) — 2 GLBs Costurados:</strong> Une <strong>Lauro Müller (4209607)</strong> e <strong>Bom Jardim da Serra (4202503)</strong>.<br>
        • Suba pelo <strong>Monumento #3 Mirante do 12</strong>, encare os grampos de concreto na ortofoto real e chegue ao <strong>Mirante 1.421 m</strong> + Cânion da Ronda.`,
        actions: [
          { type: "route", routeId: "rio-do-rastro", label: "⛰️ Abrir 2 GLBs Rio do Rastro" },
          { type: "stop", routeId: "rio-do-rastro", stopId: "rdr-mirante-12", label: "🏆 Monumento #3 (Lauro Müller)" },
          { type: "tour360", sceneId: "sc390-mirante", label: "🌐 Abrir Tour 360° Mirante" }
        ]
      };
    }

    // 5. Serra Dona Francisca
    if (q.includes("francisca") || q.includes("418") || q.includes("joinville") || q.includes("campo alegre")) {
      return {
        text: `<strong>Serra Dona Francisca (${df.codigo}):</strong> Curvas fluidas na Mata Atlântica ligando Joinville a Campo Alegre pelo traçado OSRM real.<br>
        • Destaque para o <strong>Mirante SC-418 (740 m)</strong> com carimbo de passaporte e cafés coloniais no topo.`,
        actions: [
          { type: "route", routeId: "dona-francisca", label: "🌲 Pilotar na SC-418 em 3D" },
          { type: "stop", routeId: "dona-francisca", stopId: "df-mirante", label: "📍 Mirante Dona Francisca" },
          { type: "tour360", sceneId: "sc418-mirante", label: "🌐 Tour 360°" }
        ]
      };
    }

    // 6. Tour 360° ou Câmera
    if (q.includes("360") || q.includes("tour") || q.includes("foto")) {
      return {
        text: `O <strong>Tour Virtual 360°</strong> está conectado aos dois GLBs das serras e aos 7 Monumentos Rota Biker: visitar qualquer cena 360° carimba o ponto no seu Passaporte + bônus XP!`,
        actions: [
          { type: "tour360", sceneId: "sc370-corte", label: "🌐 360° Corvo Branco (Moto)" },
          { type: "tour360", sceneId: "sc390-mirante", label: "🌐 360° Rio do Rastro" },
          { type: "tour360", sceneId: "sc418-mirante", label: "🌐 360° Dona Francisca" }
        ]
      };
    }

    // Padrão
    return {
      text: `Posso levar sua motinha 3D pelo <strong>Mapa Estadual de SC (GLB + SHP)</strong> conectando os <strong>7 Monumentos Rota Biker</strong>, abrir as Serras em <strong>2 GLBs reais costurados</strong> ou mostrar seus carimbos de <strong>Vale Café</strong>:`,
      actions: [
        { type: "route", routeId: "sc-estado", label: "🗺️ Mapa SC (GLB + SHP)" },
        { type: "route", routeId: "corvo-branco", label: "⛰️ Corvo Branco (2 GLBs)" },
        { type: "route", routeId: "rio-do-rastro", label: "⛰️ Rio do Rastro (2 GLBs)" },
        { type: "passport", label: "☕ Passaporte Café" }
      ]
    };
  }

  function sendUserQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    appendMessage("user", clean);
    const reply = answerQuery(clean);
    setTimeout(() => {
      appendMessage("bot", reply.text, reply.actions);
    }, 160);
  }

  function init(onAction) {
    actionsHandler = onAction || actionsHandler;
    messagesEl = document.getElementById("chatMessages");
    inputEl = document.getElementById("chatInput");
    formEl = document.getElementById("chatForm");

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = inputEl.value;
      inputEl.value = "";
      sendUserQuery(val);
    });

    document.querySelectorAll(".chat-quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        sendUserQuery(chip.dataset.prompt || chip.textContent);
      });
    });

    appendMessage(
      "bot",
      `Bora rodar por Santa Catarina! Você está vendo o <strong>Mapa 3D Estadual (GLB + contornos SHP)</strong> estilo Kibiji conectando os <strong>7 Monumentos Rota Biker</strong> e os <strong>2 GLBs reais</strong> das Serras. Passe pelos pontos ou abra o 360° para carimbar seu passaporte e ganhar <strong>Vale Café</strong>!`,
      [
        { type: "route", routeId: "corvo-branco", label: "⛰️ Serra Corvo Branco (2 GLBs)" },
        { type: "route", routeId: "rio-do-rastro", label: "⛰️ Rio do Rastro (2 GLBs)" },
        { type: "passport", label: "☕ Passaporte & Café" }
      ]
    );
  }

  return { init, sendUserQuery, appendMessage };
})();
