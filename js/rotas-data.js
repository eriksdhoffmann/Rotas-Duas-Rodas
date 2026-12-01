/**
 * Banco de Dados Geoespacial e Mototurístico — Rotas Duas Rodas SC
 * Integra:
 *  - Circuito Estadual SC (GLB real sc_terreno.glb + Contornos SHP + 7 Monumentos Rota Biker)
 *  - Serra do Rio do Rastro (SC-390 · 2 GLBs reais: 4209607 Lauro Müller + 4202503 Bom Jardim da Serra)
 *  - Serra do Corvo Branco (SC-370 · 2 GLBs reais: 4206108 Grão-Pará + 4218905 Urubici)
 *  - Serra Dona Francisca (SC-418 · Traçado OSRM real Joinville ↔ Campo Alegre)
 *  - Tour Virtual 360° Google Street View real + Motor WebGL 360° (Padrão Rio da Luz)
 *  - Passaporte Rota Biker SC (Carimbos + XP + Recompensas de Café)
 */
window.ROTAS_DUAS_RODAS = {
  meta: {
    titulo: "Rotas Duas Rodas SC — Mapa 3D GLB/SHP, Motocicleta, Monumentos & Café 360°",
    regiao: "Santa Catarina, Brasil",
    centroSC: [-27.45, -49.65]
  },

  categoriasParada: {
    monumento: { label: "Monumento Biker", cor: "#ff5a1f", icone: "🏆" },
    mirante: { label: "Mirante", cor: "#10b981", icone: "⛰️" },
    parada: { label: "Café & Parada", cor: "#f59e0b", icone: "☕" },
    apoio: { label: "Posto & Apoio", cor: "#38bdf8", icone: "⛽" },
    tecnico: { label: "Trecho Técnico", cor: "#ef4444", icone: "🏍️" }
  },

  rotas: [
    {
      id: "sc-estado",
      codigo: "SC · 360",
      mode: "state-glb",
      nome: "Mapa SC",
      nomeCompleto: "Circuito Estadual SC · Monumentos Rota Biker",
      trecho: "Timbé do Sul ↔ Serras ↔ Litoral ↔ Vale Europeu ↔ Porto União",
      avaliacao: "4.9 ★ (7 Monumentos Oficiais SC)",
      distanciaKm: 785,
      tempoMedio: "2 a 3 dias (Circuito Estadual)",
      altitudeMin: 12,
      altitudeMax: 1470,
      curvas: 492,
      dificuldade: "Panorâmica — Conecta os 7 Monumentos Rota Biker por asfalto e serras",
      piso: "Rodovias estaduais e federais conectando Sul, Serra Geral, Litoral Norte, Vale Europeu e Planalto Norte",
      motosIdeais: ["Big Trail", "Sport Touring", "Custom", "Naked", "Trail"],
      alertaClima: "Rota estadual completa ligando serras acima de 1.400 m ao litoral. Use o Passaporte em cada parada para ganhar vale-café.",
      corRota: "#ff5a1f",
      tema3D: {
        skyTop: 0x0b1620,
        skyBottom: 0x1a3040,
        fogColor: 0x0f1d28,
        fogDensity: 0.0009
      },
      resumo: "Visualização Kibiji sobre o terreno 3D real de Santa Catarina (sc_terreno.glb) com contornos SHP das regiões turísticas, rastro luminoso progressivo e a motinha percorrendo os 7 Monumentos Rota Biker.",
      paradas: [
        {
          id: "sc-mon-24",
          stampId: "mon-24",
          monumentoNumero: "#24",
          t: 0.005,
          km: 0,
          altitude: 165,
          nome: "Monumento #24 · Pousada e Camping Poço do Caixão",
          categoria: "monumento",
          coords: [-28.8141693, -49.8813927],
          resumo: "Ponto inicial no Extremo Sul catarinense, às portas da Serra da Rocinha em Timbé do Sul (SC-285).",
          oQueTem: "Carimbo oficial #24 do Passaporte Rota Biker, camping estruturado, chalés e café coado para viajantes.",
          dicaPiloto: "Excelente ponto para iniciar a subida estadual rumo à Serra do Rio do Rastro.",
          instagram: "https://www.instagram.com/campingpocodocaixao?igsh=ODZhZnZhZXV3b3Ew",
          scene360Id: "sc-mon-24"
        },
        {
          id: "sc-mon-3",
          stampId: "mon-3",
          monumentoNumero: "#3",
          t: 0.1079,
          km: 84,
          altitude: 440,
          nome: "Monumento #3 · Mirante do 12 (Lauro Müller)",
          categoria: "monumento",
          coords: [-28.3848397, -49.4850811],
          resumo: "Primeiro monumento oficial Rota Biker dentro do corredor da Serra do Rio do Rastro (SC-390).",
          oQueTem: "Carimbo #3 oficial, bar & café de motociclistas no pé da serra, estacionamento amplo e vista inicial dos paredões.",
          dicaPiloto: "Carimbe seu passaporte aqui antes de encarar as 284 curvas da SC-390.",
          instagram: "https://www.instagram.com/mirantedo12?igsh=Y245YXU0cG0wc2o1",
          scene360Id: "sc390-curvas",
          drillRouteId: "rio-do-rastro"
        },
        {
          id: "sc-rdr-mirante",
          stampId: "stamp-rdr-mirante",
          t: 0.1184,
          km: 98,
          altitude: 1421,
          nome: "Serra do Rio do Rastro · Mirante 1.421 m",
          categoria: "mirante",
          coords: [-28.3930069, -49.5491106],
          resumo: "Passagem pela fronteira entre os 2 GLBs (Lauro Müller ↔ Bom Jardim da Serra) no deck das 284 curvas.",
          oQueTem: "Café panorâmico, artesanato serrano e Tour 360° real no deck oficial.",
          dicaPiloto: "Clique em 'Abrir 2 GLBs da Serra' para entrar no relevo detalhado da SC-390.",
          scene360Id: "sc390-mirante",
          drillRouteId: "rio-do-rastro"
        },
        {
          id: "sc-mon-4",
          stampId: "mon-4",
          monumentoNumero: "#4",
          t: 0.2086,
          km: 192,
          altitude: 925,
          nome: "Monumento #4 · Rota 370 (Urubici)",
          categoria: "monumento",
          coords: [-27.9987446, -49.5544447],
          resumo: "Ponto oficial Rota Biker em Urubici conectando o planalto à descida da Serra do Corvo Branco.",
          oQueTem: "Carimbo oficial #4, ponto de encontro motociclista, cafés artesanais e suporte de rota.",
          dicaPiloto: "Daqui a motinha cruza o GLB de Urubici direto para os paredões de 90 m de Grão-Pará.",
          instagram: "https://www.instagram.com/rota370urubici?igsh=MW9hZmFyeDZmMmlzbw==",
          scene360Id: "sc370-urubici",
          drillRouteId: "corvo-branco"
        },
        {
          id: "sc-cb-corte",
          stampId: "stamp-cb-corte",
          t: 0.2349,
          km: 215,
          altitude: 1320,
          nome: "Serra do Corvo Branco · Corte 90 m (2 GLBs)",
          categoria: "mirante",
          coords: [-28.0564457, -49.3669334],
          resumo: "Fenda monumental de arenito dividindo os GLBs de Urubici e Grão-Pará na SC-370.",
          oQueTem: "360° real de moto no corte de rocha, mirante e café serrano no topo.",
          dicaPiloto: "Explore o recorte detalhado em 2 GLBs clicando no botão da Serra do Corvo Branco.",
          scene360Id: "sc370-corte",
          drillRouteId: "corvo-branco"
        },
        {
          id: "sc-mon-21",
          stampId: "mon-21",
          monumentoNumero: "#21",
          t: 0.5491,
          km: 472,
          altitude: 18,
          nome: "Monumento #21 · Parada Penhasco (Penha)",
          categoria: "monumento",
          coords: [-26.8112913, -48.6664038],
          resumo: "Parada oficial no Litoral Norte catarinense combinando brisa oceânica, vista costeira e cultura estradeira.",
          oQueTem: "Carimbo oficial #21, cervejaria artesanal, café expresso e estacionamento amplo para grupos.",
          dicaPiloto: "Ideal para almoçar no litoral antes de seguir para o Vale Europeu e Serra Dona Francisca.",
          instagram: "https://www.instagram.com/penhascocervejaria?igsh=dTh6cHRsdngzcDh1&utm_source=qr",
          scene360Id: "sc-mon-21"
        },
        {
          id: "sc-df-mirante",
          stampId: "stamp-df-mirante",
          t: 0.6445,
          km: 562,
          altitude: 740,
          nome: "Serra Dona Francisca · Mirante SC-418",
          categoria: "mirante",
          coords: [-26.1941122, -49.0335237],
          resumo: "Subida fluida pela Mata Atlântica acima de Joinville rumo ao Planalto Norte.",
          oQueTem: "Deck de observação, estacionamento de motos e cafés coloniais logo após a serra.",
          dicaPiloto: "Excelente ligação entre o Litoral Norte e os pontos do Vale Europeu.",
          scene360Id: "sc418-mirante",
          drillRouteId: "dona-francisca"
        },
        {
          id: "sc-mon-6",
          stampId: "mon-6",
          monumentoNumero: "#6",
          t: 0.7487,
          km: 642,
          altitude: 310,
          nome: "Monumento #6 · Parada Rota Bike Café (Rio dos Cedros)",
          categoria: "monumento",
          coords: [-26.672074, -49.3214022],
          resumo: "Templo do motociclismo no Vale Europeu, famoso pelo café especial e recepção biker no caminho dos lagos.",
          oQueTem: "Carimbo #6 oficial, cafés especiais, lanches artesanais, música e ponto de resgate de vale-café.",
          dicaPiloto: "Aproveite para trocar seu cupom de café neste ponto clássico de Rio dos Cedros.",
          instagram: "https://www.instagram.com/rotabikecafe?igsh=MXMzeG9td3V2MDZqbw==",
          scene360Id: "sc-mon-6"
        },
        {
          id: "sc-mon-7",
          stampId: "mon-7",
          monumentoNumero: "#7",
          t: 0.7825,
          km: 676,
          altitude: 540,
          nome: "Monumento #7 · Container da Serra (Doutor Pedrinho)",
          categoria: "monumento",
          coords: [-26.6254623, -49.5165773],
          resumo: "Ponto descolado cercado por cachoeiras e serras verdes em Doutor Pedrinho.",
          oQueTem: "Carimbo #7, deck de madeira, café na pressão e acesso rápido a trilhas e mirantes.",
          dicaPiloto: "Fica a apenas 30 minutos da Parada Rota Bike Café — perfeito para combo de dois carimbos.",
          instagram: "https://www.instagram.com/containerdaserra?igsh=MXEwd2E0OWV3em45Ng==",
          scene360Id: "sc-mon-7"
        },
        {
          id: "sc-mon-26",
          stampId: "mon-26",
          monumentoNumero: "#26",
          t: 0.995,
          km: 785,
          altitude: 755,
          nome: "Monumento #26 · Restaurante Portal Grill (Porto União)",
          categoria: "monumento",
          coords: [-26.2742813, -51.0541948],
          resumo: "Meta final do circuito estadual no Planalto Norte Catarinense, na divisa histórica das Gêmeas do Iguaçu.",
          oQueTem: "Carimbo final #26 do Passaporte Rota Biker SC, gastronomia completa e estacionamento moto.",
          dicaPiloto: "Carimbando este último monumento você completa todos os 7 pontos oficiais de SC!",
          instagram: "https://www.instagram.com/restaurante.portalgrilloficial?igsh=MTltbXkzM21yNmV3aA==",
          scene360Id: "sc-mon-26"
        }
      ]
    },

    {
      id: "rio-do-rastro",
      codigo: "SC-390",
      mode: "serra-2glb",
      muns: ["4209607", "4202503"],
      gisPathKey: "rioDoRastro",
      nome: "Rio do Rastro",
      nomeCompleto: "Serra do Rio do Rastro (2 GLBs Reais)",
      trecho: "Lauro Müller (4209607) ↔ Bom Jardim da Serra (4202503)",
      avaliacao: "4.9 ★ (9.1K)",
      distanciaKm: 35,
      tempoMedio: "1h 15min (ritmo turístico)",
      altitudeMin: 220,
      altitudeMax: 1460,
      curvas: 284,
      dificuldade: "Alta — Curvas técnicas em concreto e rampas fortes",
      piso: "Concreto rígido na subida da serra + asfalto no planalto (Ortofoto + DEM real em 2 GLBs)",
      motosIdeais: ["Big Trail", "Naked", "Sport Touring", "Custom", "Esportiva"],
      alertaClima: "Neblina frequente após 15h e vento forte no mirante. Saia cedo e carimbe no Monumento #3.",
      corRota: "#f59e0b",
      tema3D: {
        skyTop: 0x13202c,
        skyBottom: 0xd98a54,
        fogColor: 0x263544,
        fogDensity: 0.0012
      },
      overviewAnchor: { x: -12, z: 38 },
      gpsPath: [
        [-28.3938, -49.3972],
        [-28.3848397, -49.4850811],
        [-28.3958, -49.5419],
        [-28.3930069, -49.5491106],
        [-28.4108965, -49.5659085],
        [-28.3385, -49.6244]
      ],
      resumo: "Modelo 3D costurando os 2 GLBs oficiais de Lauro Müller e Bom Jardim da Serra. São 284 curvas reais na escarpa da Serra Geral conectando o Monumento #3 Mirante do 12 ao Mirante 1.421 m e Cânion da Ronda.",
      paradas: [
        {
          id: "rdr-lauro-muller",
          t: 0.02,
          km: 0,
          altitude: 220,
          nome: "Base Lauro Müller · Posto & Check-up",
          categoria: "apoio",
          coords: [-28.3938, -49.3972],
          resumo: "Último grande ponto de abastecimento e calibragem de pneus antes da subida da SC-390.",
          oQueTem: "Posto 24h, calibrador digital, loja de conveniência, café espresso e borracharia próxima.",
          dicaPiloto: "Encha o tanque e cheque a pressão dos pneus frios antes da escalada.",
          scene360Id: "sc390-lauro-muller"
        },
        {
          id: "rdr-mirante-12",
          stampId: "mon-3",
          monumentoNumero: "#3",
          t: 0.2748,
          km: 9.5,
          altitude: 440,
          nome: "Monumento #3 · Mirante do 12 (Carimbo Oficial)",
          categoria: "monumento",
          coords: [-28.3848397, -49.4850811],
          resumo: "Marco #3 oficial do Rota Biker na entrada da Serra do Rio do Rastro, ponto certo de café e encontro de grupos.",
          oQueTem: "Carimbo Passaporte #3, café quente, adesivagem e acesso à Cascata da Barrinha logo adiante.",
          dicaPiloto: "Parada obrigatória para registrar seu passaporte antes da sequência de grampos.",
          instagram: "https://www.instagram.com/mirantedo12?igsh=Y245YXU0cG0wc2o1",
          scene360Id: "sc390-curvas"
        },
        {
          id: "rdr-curvas-concreto",
          t: 0.4796,
          km: 16,
          altitude: 940,
          nome: "Serpentina de Concreto · Curvas em Grampo",
          categoria: "tecnico",
          coords: [-28.3958, -49.5419],
          resumo: "Trecho mais técnico da SC-390 com grampos de 180° visíveis diretamente na ortofoto dos GLBs.",
          oQueTem: "Recuos de emergência e iluminação cênica noturna ao longo dos paredões basálticos.",
          dicaPiloto: "Use 2ª marcha nas curvas fechadas e freio motor na descida.",
          scene360Id: "sc390-curvas"
        },
        {
          id: "rdr-mirante",
          stampId: "stamp-rdr-mirante",
          t: 0.5916,
          km: 24,
          altitude: 1421,
          nome: "Mirante da Serra do Rio do Rastro (Divisa 2 GLBs)",
          categoria: "mirante",
          coords: [-28.3930069, -49.5491106],
          resumo: "Fronteira exata onde o GLB de Lauro Müller encontra Bom Jardim da Serra no topo da escarpa a 1.421 m.",
          oQueTem: "Estacionamento amplo para motos, café panorâmico, lojas de artesanato e Tour 360° oficial.",
          dicaPiloto: "Engate 1ª marcha ao estacionar e clique no 360° para girar a vista sobre as 284 curvas.",
          scene360Id: "sc390-mirante"
        },
        {
          id: "rdr-canion-ronda",
          t: 0.6636,
          km: 28,
          altitude: 1460,
          nome: "Mirante Cânion da Ronda & Parque Eólico",
          categoria: "mirante",
          coords: [-28.4108965, -49.5659085],
          resumo: "Extensão no planalto de Bom Jardim da Serra junto às grandes torres eólicas e cânions.",
          oQueTem: "Borda vertical de cânion, acesso fácil de moto e vista aberta 360°.",
          dicaPiloto: "Atenção aos ventos laterais próximos às torres eólicas.",
          scene360Id: "sc390-canion"
        },
        {
          id: "rdr-bom-jardim",
          t: 0.98,
          km: 35,
          altitude: 1245,
          nome: "Bom Jardim da Serra · Cafés & Pousadas",
          categoria: "parada",
          coords: [-28.33852, -49.6244],
          resumo: "Portal serrano com gastronomia de inverno, truta, pinhão e saída para Urubici / Corvo Branco.",
          oQueTem: "Postos, cafés coloniais, hotéis e conexão direta com a SC-370.",
          dicaPiloto: "Excelente parada para almoço antes de seguir em direção ao Corvo Branco.",
          scene360Id: "sc390-mirante"
        }
      ]
    },

    {
      id: "corvo-branco",
      codigo: "SC-370",
      mode: "serra-2glb",
      muns: ["4206108", "4218905"],
      gisPathKey: "corvoBranco",
      nome: "Corvo Branco",
      nomeCompleto: "Serra do Corvo Branco (2 GLBs Reais)",
      trecho: "Grão-Pará (4206108) ↔ Urubici (4218905)",
      avaliacao: "4.8 ★ (18.1K)",
      distanciaKm: 28,
      tempoMedio: "1h 05min (com paradas)",
      altitudeMin: 110,
      altitudeMax: 1470,
      curvas: 96,
      dificuldade: "Média-Alta — Rampas íngremes + fenda estreita de 90 m",
      piso: "Asfalto novo e concreto na garganta (Ortofoto + DEM real unindo Grão-Pará e Urubici)",
      motosIdeais: ["Big Trail", "Trail", "Naked", "Custom", "Touring"],
      alertaClima: "Pista estreita entre os paredões de 90 m — buzine antes da entrada. Carimbe o Monumento #4 em Urubici!",
      corRota: "#10b981",
      tema3D: {
        skyTop: 0x102229,
        skyBottom: 0x7aa39d,
        fogColor: 0x22363c,
        fogDensity: 0.0011
      },
      overviewAnchor: { x: -4, z: 22 },
      gpsPath: [
        [-28.1852, -49.2148],
        [-28.0582, -49.3645],
        [-28.0564457, -49.3669334],
        [-28.0548, -49.3702],
        [-27.9987446, -49.5544447],
        [-28.0155, -49.5918]
      ],
      resumo: "Une exatamente os 2 GLBs reais de Grão-Pará (4206108) e Urubici (4218905). A motinha sobe o vale de Grão-Pará pela SC-370 real, vence a Ferradura, cruza o Corte de 90 m com foto 360° e chega ao Monumento #4 Rota 370.",
      paradas: [
        {
          id: "cb-grao-para",
          t: 0.02,
          km: 0,
          altitude: 110,
          nome: "Grão-Pará · Posto & Início da Subida",
          categoria: "apoio",
          coords: [-28.1852, -49.2148],
          resumo: "Ponto inicial no vale do Braço do Norte para abastecer, calibrar pneus e conferir a condição da SC-370.",
          oQueTem: "Posto de combustível, padaria local, água gelada e oficina mecânica.",
          dicaPiloto: "A subida a partir de Grão-Pará permite enxergar a muralha da serra crescendo à sua frente.",
          scene360Id: "sc370-subida"
        },
        {
          id: "cb-ferradura",
          t: 0.455,
          km: 12,
          altitude: 790,
          nome: "Curva da Ferradura · Rampas em Ziguezague",
          categoria: "tecnico",
          coords: [-28.0582, -49.3645],
          resumo: "Sequência dramática de curvas acima de 18% rasgada diretamente na encosta de Grão-Pará.",
          oQueTem: "Visão aérea da estrada na ortofoto real de Grão-Pará rumo à fenda.",
          dicaPiloto: "Mantenha distância segura da moto da frente nas rampas curtas.",
          scene360Id: "sc370-subida"
        },
        {
          id: "cb-corte-rocha",
          stampId: "stamp-cb-corte",
          t: 0.4724,
          km: 14,
          altitude: 1320,
          nome: "Corte Serra do Corvo Branco (Paredões 90 m · Divisa 2 GLBs)",
          categoria: "mirante",
          coords: [-28.0564457, -49.3669334],
          resumo: "Fenda esculpida na rocha arenítica com 360° real capturado de moto — marca a passagem exata entre os GLBs de Grão-Pará e Urubici.",
          oQueTem: "Recuo no topo, vista interna dos paredões monumentais e acesso ao Tour 360° direto de moto.",
          dicaPiloto: "Reduza para 1ª marcha dentro do corte estreito e explore o 360° em alta resolução!",
          scene360Id: "sc370-corte"
        },
        {
          id: "cb-altos-corvo",
          t: 0.495,
          km: 16,
          altitude: 1470,
          nome: "Altos do Corvo Branco · Mirante & Café",
          categoria: "mirante",
          coords: [-28.0548, -49.3702],
          resumo: "Deck panorâmico no lado de Urubici com passarelas de vidro sobre o vale percorrido.",
          oQueTem: "Estacionamento de motos, café quente, banheiros e vista panorâmica.",
          dicaPiloto: "Parada clássica para respirar e apreciar a serra antes de acelerar rumo a Urubici.",
          scene360Id: "sc370-corte"
        },
        {
          id: "cb-urubici",
          stampId: "mon-4",
          monumentoNumero: "#4",
          t: 0.891,
          km: 24,
          altitude: 925,
          nome: "Monumento #4 · Rota 370 Urubici (Carimbo Oficial)",
          categoria: "monumento",
          coords: [-27.9987446, -49.5544447],
          resumo: "Monumento oficial Rota Biker #4 em Urubici, na chegada da SC-370 com café, pontos de apoio e conexão ao centro.",
          oQueTem: "Carimbo oficial #4 no passaporte, cafés artesanais, gastronomia serrana e encontro biker.",
          dicaPiloto: "Garanta seu carimbo #4 aqui e depois siga até a Rua dos Cafés no centro de Urubici.",
          instagram: "https://www.instagram.com/rota370urubici?igsh=MW9hZmFyeDZmMmlzbw==",
          scene360Id: "sc370-urubici"
        }
      ]
    },

    {
      id: "dona-francisca",
      codigo: "SC-418",
      mode: "serra-procedural",
      gisPathKey: "donaFrancisca",
      nome: "Dona Francisca",
      nomeCompleto: "Serra Dona Francisca (SC-418 Real)",
      trecho: "Joinville (Pirabeiraba) ↔ Campo Alegre",
      avaliacao: "4.7 ★ (5.5K)",
      distanciaKm: 44,
      tempoMedio: "1h 10min (ritmo fluido)",
      altitudeMin: 25,
      altitudeMax: 870,
      curvas: 112,
      dificuldade: "Moderada — Curvas fluidas na Mata Atlântica",
      piso: "Asfalto bem conservado com faixas duplas em subidas",
      motosIdeais: ["Esportiva", "Naked", "Custom", "Big Trail", "Scooter 250+"],
      alertaClima: "Movimento intenso de motos aos sábados e domingos pela manhã.",
      corRota: "#38bdf8",
      tema3D: {
        skyTop: 0x12263a,
        skyBottom: 0x6ea8c9,
        fogColor: 0x2a4557,
        fogDensity: 0.0014,
        terrainLow: [0.11, 0.34, 0.21],
        terrainMid: [0.15, 0.40, 0.24],
        terrainHigh: [0.24, 0.43, 0.27],
        rockColor: [0.30, 0.35, 0.32]
      },
      overviewAnchor: { x: 24, z: -38 },
      gpsPath: [
        [-26.20788, -48.90257],
        [-26.1941122, -49.0335237],
        [-26.2040, -49.1150],
        [-26.19343, -49.26613]
      ],
      resumo: "Traçado real da SC-418 ligando Joinville a Campo Alegre pela Mata Atlântica, com curvas rápidas e cafés coloniais.",
      paradas: [
        {
          id: "df-pirabeiraba",
          t: 0.02,
          km: 0,
          altitude: 25,
          nome: "Pirabeiraba · Ponto de Encontro & Posto",
          categoria: "apoio",
          coords: [-26.20788, -48.90257],
          resumo: "Tradicional ponto de partida dos motoclubes de Joinville antes de subir a SC-418.",
          oQueTem: "Posto, conveniência, calibrador e acesso rápido pela BR-101.",
          dicaPiloto: "Excelente café da manhã cedo nos fins de semana.",
          scene360Id: "sc418-mirante"
        },
        {
          id: "df-curvas-mata",
          t: 0.2609,
          km: 12,
          altitude: 420,
          nome: "Curvas na Mata Atlântica",
          categoria: "tecnico",
          coords: [-26.17585, -49.00528],
          resumo: "Sequência fluida de média velocidade abraçada pela vegetação nativa.",
          oQueTem: "Terceira faixa em pontos de subida e temperatura agradável.",
          dicaPiloto: "Cuidado com folhas úmidas na sombra após chuva.",
          scene360Id: "sc418-mirante"
        },
        {
          id: "df-mirante",
          stampId: "stamp-df-mirante",
          t: 0.358,
          km: 17,
          altitude: 740,
          nome: "Mirante Serra Dona Francisca (km 16)",
          categoria: "mirante",
          coords: [-26.1941122, -49.0335237],
          resumo: "Deck sobre o vale de Joinville com vista das curvas da SC-418 lá embaixo.",
          oQueTem: "Estacionamento para motos, mirante revitalizado e caldo de cana.",
          dicaPiloto: "Chegue cedo para fotos do mar de nuvens no vale.",
          scene360Id: "sc418-mirante"
        },
        {
          id: "df-cafe-colonial",
          t: 0.6025,
          km: 28,
          altitude: 820,
          nome: "Café Colonial & Recanto da Serra",
          categoria: "parada",
          coords: [-26.2040, -49.1150],
          resumo: "Parada germânica com cucas, strudel e café passado na hora.",
          oQueTem: "Mesas externas, estacionamento plano e hospitalidade biker.",
          dicaPiloto: "Combine com a Estrada Bonita no retorno.",
          scene360Id: "sc418-campo-alegre"
        },
        {
          id: "df-campo-alegre",
          t: 0.98,
          km: 44,
          altitude: 870,
          nome: "Campo Alegre · Calçadão & Cascata Paraíso",
          categoria: "mirante",
          coords: [-26.19343, -49.26613],
          resumo: "Destino serrano de clima europeu famoso por cafés coloniais e cascatas.",
          oQueTem: "Restaurantes, postos e praça arborizada.",
          dicaPiloto: "Ótimo fechamento de domingo no Planalto Norte.",
          scene360Id: "sc418-campo-alegre"
        }
      ]
    }
  ],

  cenas360: {
    "sc390-mirante": {
      id: "sc390-mirante",
      rotaId: "rio-do-rastro",
      codigoRota: "SC-390",
      titulo: "Mirante da Serra do Rio do Rastro (SC-390)",
      shortTitle: "SC-390 · Mirante",
      subtitulo: "Altitude 1.421 m · Divisa dos 2 GLBs (Lauro Müller + Bom Jardim)",
      temaPano: "rio_do_rastro",
      google360: { lat: -28.3930069, lng: -49.5491106, heading: 55, pitch: -5 },
      initialYaw: 15,
      initialPitch: -8,
      fichaLocal: {
        categoria: "Mirante Principal · SC-390",
        titulo: "Mirante da Serra do Rio do Rastro (1.421 m)",
        subtitulo: "A vista mais icônica do mototurismo no Brasil",
        descricao: "Do deck principal no alto da SC-390 você enxerga toda a serpentina descendo a Serra Geral em direção ao vale de Lauro Müller.",
        dica: "Chegue antes das 11h para evitar neblina e engate 1ª marcha ao estacionar no piso inclinado."
      },
      labels3D: [
        { yaw: 12, pitch: -14, texto: "SC-390 · 284 Curvas", subtexto: "Concreto rígido · 12% rampa" },
        { yaw: -48, pitch: 8, texto: "Escarpa da Serra Geral", subtexto: "Basalto · Coluna White" }
      ],
      hotspots: [
        {
          id: "hs-rdr-curvas",
          type: "info",
          yaw: 10,
          pitch: -20,
          titulo: "Estratégia nas 284 Curvas",
          subtitulo: "Pilotagem Técnica · SC-390",
          categoria: "Técnica de Moto",
          descricao: "Alterne grampos fechados de 180° usando freio motor na descida para preservar pastilhas.",
          dica: "Mantenha a moto em 1ª ou 2ª marcha e evite ultrapassagens cegas.",
          corDiagrama: "#f59e0b"
        },
        {
          id: "hs-rdr-go-canion",
          type: "scene",
          yaw: 125,
          pitch: -4,
          targetScene: "sc390-canion",
          titulo: "Seguir para o Cânion da Ronda →",
          subtitulo: "Tour 360° · 1.460 m"
        }
      ]
    },

    "sc390-curvas": {
      id: "sc390-curvas",
      rotaId: "rio-do-rastro",
      codigoRota: "SC-390",
      titulo: "Monumento #3 Mirante do 12 & Curvas SC-390",
      shortTitle: "SC-390 · #3 Mirante do 12",
      subtitulo: "Lauro Müller · Subida da Serra do Rio do Rastro",
      temaPano: "rio_do_rastro_curvas",
      google360: { lat: -28.3848397, lng: -49.4850811, heading: 265, pitch: 2 },
      initialYaw: -10,
      initialPitch: -6,
      fichaLocal: {
        categoria: "Monumento #3 · SC-390",
        titulo: "Mirante do 12 & Curvas de Concreto",
        subtitulo: "Carimbo oficial #3 do Passaporte Rota Biker SC",
        descricao: "Ponto oficial Rota Biker em Lauro Müller, abrindo acesso à serpentina histórica da Serra do Rio do Rastro.",
        dica: "Visite este 360° ou passe com a moto pelo ponto para carimbar o Monumento #3 no seu passaporte."
      },
      labels3D: [
        { yaw: -12, pitch: -16, texto: "Monumento #3 · Mirante do 12", subtexto: "Lauro Müller · Carimbo Oficial" },
        { yaw: 42, pitch: 14, texto: "Topo do Mirante (1.421 m)", subtexto: "Subida SC-390" }
      ],
      hotspots: [
        {
          id: "hs-rdr-back-mirante",
          type: "scene",
          yaw: 44,
          pitch: 8,
          targetScene: "sc390-mirante",
          titulo: "Subir até o Mirante da Serra →",
          subtitulo: "Tour 360° · 1.421 m"
        }
      ]
    },

    "sc390-canion": {
      id: "sc390-canion",
      rotaId: "rio-do-rastro",
      codigoRota: "SC-390",
      titulo: "Mirante Cânion da Ronda & Parque Eólico",
      shortTitle: "SC-390 · Cânion Ronda",
      subtitulo: "Altitude 1.460 m · Bom Jardim da Serra",
      temaPano: "canion_ronda",
      google360: { lat: -28.4108965, lng: -49.5659085, heading: 115, pitch: -4 },
      initialYaw: 20,
      initialPitch: -2,
      fichaLocal: {
        categoria: "Planalto & Cânion · SC-390",
        titulo: "Mirante Cânion da Ronda e Parque Eólico",
        subtitulo: "Campos de altitude e paredões vertiginosos",
        descricao: "A apenas 3 km do Mirante do Rio do Rastro, o Cânion da Ronda entrega vista dos paredões da Serra Geral com torres eólicas.",
        dica: "Cuidado com rajadas de vento lateral perto da borda."
      },
      labels3D: [
        { yaw: 24, pitch: -10, texto: "Borda do Cânion da Ronda", subtexto: "Paredões verticais" }
      ],
      hotspots: [
        {
          id: "hs-ronda-back",
          type: "scene",
          yaw: -140,
          pitch: -4,
          targetScene: "sc390-mirante",
          titulo: "Voltar ao Mirante da SC-390 ←",
          subtitulo: "Tour 360° · 1.421 m"
        }
      ]
    },

    "sc390-lauro-muller": {
      id: "sc390-lauro-muller",
      rotaId: "rio-do-rastro",
      codigoRota: "SC-390",
      titulo: "Base Lauro Müller · Acesso à SC-390",
      shortTitle: "SC-390 · Lauro Müller",
      subtitulo: "Altitude 220 m · Ponto de Abastecimento",
      temaPano: "rio_do_rastro_curvas",
      google360: { lat: -28.3938, lng: -49.3972, heading: 250, pitch: 0 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Base & Apoio · SC-390",
        titulo: "Lauro Müller — Portal da Serra do Rio do Rastro",
        subtitulo: "Abastecimento e preparação",
        descricao: "Ponto no pé da serra para completar o tanque antes de subir 1.200 metros de desnível.",
        dica: "Prefira subir pela manhã para maior visibilidade."
      },
      labels3D: [
        { yaw: 0, pitch: 6, texto: "Rumo à Serra do Rio do Rastro", subtexto: "284 curvas à frente" }
      ],
      hotspots: [
        {
          id: "hs-lm-go",
          type: "scene",
          yaw: 10,
          pitch: 2,
          targetScene: "sc390-curvas",
          titulo: "Subir para o Monumento #3 & Curvas →",
          subtitulo: "Tour 360° · SC-390"
        }
      ]
    },

    "sc370-corte": {
      id: "sc370-corte",
      rotaId: "corvo-branco",
      codigoRota: "SC-370",
      titulo: "Serra do Corvo Branco · Visão de Moto (Paredões 90 m)",
      shortTitle: "SC-370 · Corte 90m 🏍️",
      subtitulo: "Altitude 1.320 m · 360° Real de Moto na Divisa Grão-Pará / Urubici",
      temaPano: "corvo_branco",
      google360: {
        lat: -28.0564457,
        lng: -49.3669334,
        heading: 215,
        pitch: 5,
        directMapsUrl: "https://www.google.com/maps/place/Serra+do+Corvo+Branco/@-28.0564457,-49.3669334,1096a,90y,220.36h,95.12t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgIDZtJCcEg!2e10!3e11!7i5760!8i2880"
      },
      initialYaw: 0,
      initialPitch: 6,
      fichaLocal: {
        categoria: "Ponto Icônico · SC-370",
        titulo: "Corte da Serra do Corvo Branco (Paredões de 90 m)",
        subtitulo: "360° em alta resolução capturado diretamente de moto",
        descricao: "Dois paredões verticais de arenito com 90 metros de altura rasgados na montanha ligando Grão-Pará a Urubici.",
        dica: "Pista estreita em sentido alternado: reduza para 1ª marcha e buzine antes de entrar."
      },
      labels3D: [
        { yaw: -22, pitch: 22, texto: "Paredão Arenítico · 90 m", subtexto: "Maior corte em rocha do Brasil" },
        { yaw: 22, pitch: 22, texto: "Divisa 2 GLBs", subtexto: "Grão-Pará ↔ Urubici" }
      ],
      hotspots: [
        {
          id: "hs-cb-go-urubici",
          type: "scene",
          yaw: 175,
          pitch: 4,
          targetScene: "sc370-urubici",
          titulo: "Ir ao Monumento #4 Rota 370 (Urubici) →",
          subtitulo: "Carimbo Oficial Passaporte"
        }
      ]
    },

    "sc370-subida": {
      id: "sc370-subida",
      rotaId: "corvo-branco",
      codigoRota: "SC-370",
      titulo: "Subida da Serra do Corvo Branco · Ferradura (Grão-Pará)",
      shortTitle: "SC-370 · Ferradura",
      subtitulo: "Altitude 790 m · Encosta do GLB Grão-Pará",
      temaPano: "corvo_branco_altos",
      google360: { lat: -28.0582, lng: -49.3645, heading: 210, pitch: 4 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Trecho Técnico · SC-370",
        titulo: "Subida em Ziguezague do Corvo Branco",
        subtitulo: "Inclinação acima de 18% rumo aos paredões",
        descricao: "Trecho dramático na encosta de Grão-Pará antes de atingir a fenda de 90 metros.",
        dica: "Mantenha distância segura da moto da frente nas rampas curtas."
      },
      labels3D: [
        { yaw: 0, pitch: 12, texto: "Corte de 90 m Acima", subtexto: "Rampa 18%" }
      ],
      hotspots: [
        {
          id: "hs-ferr-go",
          type: "scene",
          yaw: 5,
          pitch: 6,
          targetScene: "sc370-corte",
          titulo: "Subir ao Corte de 90 m →",
          subtitulo: "Tour 360° · 1.320 m"
        }
      ]
    },

    "sc370-urubici": {
      id: "sc370-urubici",
      rotaId: "corvo-branco",
      codigoRota: "SC-370",
      titulo: "Monumento #4 Rota 370 · Urubici",
      shortTitle: "SC-370 · #4 Rota 370",
      subtitulo: "Carimbo Oficial Passaporte Rota Biker SC · Urubici",
      temaPano: "corvo_branco_altos",
      google360: { lat: -27.9987446, lng: -49.5544447, heading: 140, pitch: 0 },
      initialYaw: 12,
      initialPitch: -2,
      fichaLocal: {
        categoria: "Monumento #4 · Rota Biker SC",
        titulo: "Rota 370 · Urubici",
        subtitulo: "Ponto de carimbo oficial e café serrano",
        descricao: "Parada oficial da rede Monumento Bikers em Urubici na rota da SC-370, conectando o planalto ao Corvo Branco.",
        dica: "Visite este ponto no 3D ou 360° para carimbar o #4 e acumular +250 XP para seu vale café."
      },
      labels3D: [
        { yaw: 12, pitch: -4, texto: "Monumento #4 · Rota 370", subtexto: "Urubici · Carimbo + Café" }
      ],
      hotspots: [
        {
          id: "hs-u370-corte",
          type: "scene",
          yaw: -135,
          pitch: 4,
          targetScene: "sc370-corte",
          titulo: "Voltar ao Corte 90 m ←",
          subtitulo: "Tour 360° de Moto"
        }
      ]
    },

    "sc418-mirante": {
      id: "sc418-mirante",
      rotaId: "dona-francisca",
      codigoRota: "SC-418",
      titulo: "Mirante da Serra Dona Francisca (SC-418, km 16)",
      shortTitle: "SC-418 · Mirante",
      subtitulo: "Altitude 740 m · Joinville / Campo Alegre",
      temaPano: "dona_francisca",
      google360: { lat: -26.1941122, lng: -49.0335237, heading: 115, pitch: -4 },
      initialYaw: 10,
      initialPitch: -8,
      fichaLocal: {
        categoria: "Mirante & Encontro · SC-418",
        titulo: "Mirante da Serra Dona Francisca (km 16)",
        subtitulo: "Ponto clássico dos motociclistas do Norte SC",
        descricao: "Deck panorâmico sobre a Mata Atlântica revelando toda a descida em curvas da SC-418 rumo a Joinville.",
        dica: "Aos fins de semana pela manhã é comum admirar o mar de nuvens no vale."
      },
      labels3D: [
        { yaw: 8, pitch: -16, texto: "Curvas da SC-418", subtexto: "Asfalto fluido na Mata Atlântica" }
      ],
      hotspots: [
        {
          id: "hs-df-go-campo",
          type: "scene",
          yaw: 145,
          pitch: 2,
          targetScene: "sc418-campo-alegre",
          titulo: "Seguir para Campo Alegre →",
          subtitulo: "Tour 360° · Planalto Norte"
        }
      ]
    },

    "sc418-campo-alegre": {
      id: "sc418-campo-alegre",
      rotaId: "dona-francisca",
      codigoRota: "SC-418",
      titulo: "Campo Alegre · Planalto Norte Serrano",
      shortTitle: "SC-418 · Campo Alegre",
      subtitulo: "Altitude 870 m · Cafés Coloniais",
      temaPano: "campo_alegre",
      google360: { lat: -26.1932, lng: -49.2662, heading: 250, pitch: 0 },
      initialYaw: 0,
      initialPitch: -2,
      fichaLocal: {
        categoria: "Parada & Gastronomia · SC-418",
        titulo: "Campo Alegre — Paraíso da Serra",
        subtitulo: "Destino de café colonial e almoço biker",
        descricao: "No Planalto Norte, Campo Alegre recebe grupos com cafés coloniais germânicos e praças arborizadas.",
        dica: "Ótimo fechamento antes de descer para Joinville ou seguir rumo ao Vale Europeu."
      },
      labels3D: [
        { yaw: 45, pitch: -6, texto: "Cafés Coloniais", subtexto: "Planalto Norte" }
      ],
      hotspots: [
        {
          id: "hs-df-back-mirante",
          type: "scene",
          yaw: -150,
          pitch: -4,
          targetScene: "sc418-mirante",
          titulo: "Voltar ao Mirante da SC-418 ←",
          subtitulo: "Tour 360° · 740 m"
        }
      ]
    },

    "sc-mon-24": {
      id: "sc-mon-24",
      rotaId: "sc-estado",
      codigoRota: "MON #24",
      titulo: "Monumento #24 · Poço do Caixão (Timbé do Sul)",
      shortTitle: "#24 · Poço do Caixão",
      subtitulo: "Extremo Sul SC · Acesso Serra da Rocinha",
      temaPano: "canion_ronda",
      google360: { lat: -28.8141693, lng: -49.8813927, heading: 80, pitch: 0 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Monumento Biker #24",
        titulo: "Pousada e Camping Poço do Caixão",
        subtitulo: "Timbé do Sul · Santa Catarina",
        descricao: "Ponto oficial Rota Biker #24 no Extremo Sul catarinense, em meio aos cânions de Timbé do Sul.",
        dica: "Carimbe o Passaporte aqui ao iniciar seu circuito estadual."
      },
      labels3D: [{ yaw: 0, pitch: 4, texto: "Monumento #24 · Poço do Caixão", subtexto: "Carimbo +200 XP" }],
      hotspots: []
    },

    "sc-mon-21": {
      id: "sc-mon-21",
      rotaId: "sc-estado",
      codigoRota: "MON #21",
      titulo: "Monumento #21 · Parada Penhasco (Penha)",
      shortTitle: "#21 · Parada Penhasco",
      subtitulo: "Litoral Norte · Rota Costeira SC",
      temaPano: "dona_francisca",
      google360: { lat: -26.8112913, lng: -48.6664038, heading: 120, pitch: 0 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Monumento Biker #21",
        titulo: "Parada Penhasco",
        subtitulo: "Penha · Santa Catarina",
        descricao: "Monumento oficial Rota Biker #21 no Litoral Norte catarinense.",
        dica: "Ponto perfeito de descanso costeiro entre a serra e o Vale Europeu."
      },
      labels3D: [{ yaw: 0, pitch: 4, texto: "Monumento #21 · Penhasco", subtexto: "Penha · Carimbo +200 XP" }],
      hotspots: []
    },

    "sc-mon-6": {
      id: "sc-mon-6",
      rotaId: "sc-estado",
      codigoRota: "MON #6",
      titulo: "Monumento #6 · Parada Rota Bike Café (Rio dos Cedros)",
      shortTitle: "#6 · Rota Bike Café",
      subtitulo: "Vale Europeu · Região dos Lagos",
      temaPano: "campo_alegre",
      google360: { lat: -26.672074, lng: -49.3214022, heading: 95, pitch: 0 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Monumento Biker #6",
        titulo: "Parada Rota Bike Café",
        subtitulo: "Rio dos Cedros · Vale Europeu",
        descricao: "Monumento #6 consagrado como parada oficial de cafés especiais e encontros duas rodas.",
        dica: "Use seu voucher de café ao carimbar este ponto!"
      },
      labels3D: [{ yaw: 0, pitch: 4, texto: "Monumento #6 · Rota Bike Café", subtexto: "Carimbo +250 XP" }],
      hotspots: []
    },

    "sc-mon-7": {
      id: "sc-mon-7",
      rotaId: "sc-estado",
      codigoRota: "MON #7",
      titulo: "Monumento #7 · Container da Serra (Doutor Pedrinho)",
      shortTitle: "#7 · Container da Serra",
      subtitulo: "SC-477 · Caminho das Cachoeiras",
      temaPano: "dona_francisca",
      google360: { lat: -26.6254623, lng: -49.5165773, heading: 180, pitch: 0 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Monumento Biker #7",
        titulo: "Container da Serra",
        subtitulo: "Doutor Pedrinho · SC",
        descricao: "Ponto oficial #7 encravado nas curvas arborizadas de Doutor Pedrinho.",
        dica: "Excelente parada para café antes de subir o Planalto Norte."
      },
      labels3D: [{ yaw: 0, pitch: 4, texto: "Monumento #7 · Container", subtexto: "Carimbo +250 XP" }],
      hotspots: []
    },

    "sc-mon-26": {
      id: "sc-mon-26",
      rotaId: "sc-estado",
      codigoRota: "MON #26",
      titulo: "Monumento #26 · Restaurante Portal Grill (Porto União)",
      shortTitle: "#26 · Portal Grill",
      subtitulo: "Planalto Norte · Meta do Circuito Estadual",
      temaPano: "campo_alegre",
      google360: { lat: -26.2742813, lng: -51.0541948, heading: 60, pitch: 0 },
      initialYaw: 0,
      initialPitch: 0,
      fichaLocal: {
        categoria: "Monumento Biker #26",
        titulo: "Restaurante Portal Grill",
        subtitulo: "Porto União · Santa Catarina",
        descricao: "Último monumento ao norte/oeste do circuito estadual de SC.",
        dica: "Ao carimbar #26 você fecha os 7 Monumentos oficiais do estado!"
      },
      labels3D: [{ yaw: 0, pitch: 4, texto: "Monumento #26 · Portal Grill", subtexto: "Carimbo +300 XP" }],
      hotspots: []
    }
  }
};
