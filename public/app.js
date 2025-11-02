document.addEventListener("DOMContentLoaded", () => {
  // ===============================
  // Seletores
  // ===============================
  const selectCampeonato = document.getElementById("select-campeonato");
  const btnCarregar = document.getElementById("btn-carregar");
  const inputPesquisa = document.getElementById("search-input");
  const btnPesquisar = document.getElementById("search-btn");

  const tbodyBrasileirao = document.querySelector("#tabela-brasileirao tbody");
  const containerLibertadores = document.getElementById("libertadores-container");

  // ===============================
  // Função de fetch segura
  // ===============================
  async function fetchData(campeonato) {
    try {
      const res = await fetch(`/api/${campeonato}`);
      if (!res.ok) throw new Error(`Erro ao buscar dados do ${campeonato}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  // ===============================
  // Renderização Brasileirão
  // ===============================
  function renderBrasileirao(data) {
    tbodyBrasileirao.innerHTML = "";
    if (!data || !data.length) {
      tbodyBrasileirao.innerHTML = "<tr><td colspan='10'>Nenhum time encontrado</td></tr>";
      return;
    }

    data.forEach(team => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${team.posicao || ""}</td>
        <td>${team.nome}</td>
        <td>${team.estado || ""}</td>
        <td>${team.estadio || ""}</td>
        <td>${team.pontos || ""}</td>
        <td>${team.jogos || ""}</td>
        <td>${team.vitorias || ""}</td>
        <td>${team.empates || ""}</td>
        <td>${team.derrotas || ""}</td>
        <td>${team.saldo_gols || ""}</td>
      `;
      tbodyBrasileirao.appendChild(tr);
    });
  }

  // ===============================
  // Renderização Libertadores
  // ===============================
  function renderLibertadores(data) {
  containerLibertadores.innerHTML = "";

  if (!data || !data.stages) {
    containerLibertadores.innerHTML = "<p>Nenhum dado da Libertadores encontrado</p>";
    return;
  }

  const { fase_de_grupos, oitavas_de_final, quartas_de_final, semifinais, final } = data.stages;

  // ---------- Fase de Grupos ----------
  const gruposDiv = document.createElement("div");
  gruposDiv.classList.add("libertadores-grupos");
  for (const grupo in fase_de_grupos.groups) {
    const grupoCard = document.createElement("div");
    grupoCard.classList.add("grupo-card");
    grupoCard.innerHTML = `<h3>Grupo ${grupo}</h3>`;
    const ul = document.createElement("ul");
    fase_de_grupos.groups[grupo].forEach(team => {
      const li = document.createElement("li");
      li.textContent = `${team.nome} (${team.estado}) - ${team.estadio}`;
      ul.appendChild(li);
    });
    grupoCard.appendChild(ul);
    gruposDiv.appendChild(grupoCard);
  }
  containerLibertadores.appendChild(gruposDiv);

  // ---------- Mata-mata ----------
  function renderKnockout(stage, title) {
    const stageDiv = document.createElement("div");
    stageDiv.classList.add("libertadores-stage");
    stageDiv.innerHTML = `<h3>${title}</h3>`;
    stage.forEach(match => {
      const p = document.createElement("p");
      p.textContent = `${match.home} vs ${match.away} ${match.date ? `- ${match.date}` : ""} ${match.stadium ? `(${match.stadium})` : ""}`;
      stageDiv.appendChild(p);
    });
    containerLibertadores.appendChild(stageDiv);
  }

  if (oitavas_de_final?.length) renderKnockout(oitavas_de_final, "Oitavas de Final");
  if (quartas_de_final?.length) renderKnockout(quartas_de_final, "Quartas de Final");
  if (semifinais?.length) renderKnockout(semifinais, "Semifinais");
  if (final?.length) renderKnockout(final, "Final");
}

  // ===============================
  // Carregar campeonato selecionado
  // ===============================
  btnCarregar.addEventListener("click", async () => {
    const campeonato = selectCampeonato.value;
    if (!campeonato) return alert("Selecione um campeonato!");

    if (campeonato === "brasileirao") {
      const data = await fetchData("brasileirao");
      renderBrasileirao(data);
    } else if (campeonato === "libertadores") {
      const data = await fetchData("libertadores");
      renderLibertadores(data);
    }
  });

  // ===============================
  // Barra de pesquisa
  // ===============================
  btnPesquisar.addEventListener("click", async () => {
    const searchValue = inputPesquisa.value.trim().toLowerCase();
    if (!searchValue) return;

    // Filtra Brasileirão
    const brasileirao = await fetchData("brasileirao") || [];
    const filteredBrasileirao = brasileirao.filter(team =>
      team.nome.toLowerCase().includes(searchValue)
    );

    // Filtra Libertadores
    const libertadores = await fetchData("libertadores");
    const filteredLibertadores = JSON.parse(JSON.stringify(libertadores)); // clone
    if (filteredLibertadores?.stages?.fase_de_grupos?.groups) {
      for (const grupo in filteredLibertadores.stages.fase_de_grupos.groups) {
        filteredLibertadores.stages.fase_de_grupos.groups[grupo] =
          filteredLibertadores.stages.fase_de_grupos.groups[grupo].filter(team =>
            team.nome.toLowerCase().includes(searchValue)
          );
      }
    }

    ["oitavas_de_final","quartas_de_final","semifinais","final"].forEach(stage => {
      if (filteredLibertadores?.stages?.[stage]) {
        filteredLibertadores.stages[stage] = filteredLibertadores.stages[stage].filter(match =>
          match.home.toLowerCase().includes(searchValue) || match.away.toLowerCase().includes(searchValue)
        );
      }
    });

    renderBrasileirao(filteredBrasileirao);
    renderLibertadores(filteredLibertadores);
  });

  // ===============================
  // Inicializa com os dados
  // ===============================
  (async () => {
    const brasileiraoData = await fetchData("brasileirao");
    renderBrasileirao(brasileiraoData);

    const libertadoresData = await fetchData("libertadores");
    renderLibertadores(libertadoresData);
  })();
});
