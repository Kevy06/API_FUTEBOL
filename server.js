const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = 3000;

// ===============================
// Servir arquivos estáticos
// ===============================
app.use(express.static(path.join(__dirname, "public")));

// ===============================
// Função segura para ler JSON
// ===============================
function readJSON(file) {
  const filePath = path.join(__dirname, "data", file);
  try {
    console.log(`Lendo arquivo: ${filePath}`);
    const content = fs.readFileSync(filePath, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error(`Erro ao ler/parsing JSON: ${filePath}`, err);
    throw new Error(`Não foi possível ler o arquivo ${file}`);
  }
}

// ===============================
// Mapeamento de estados e estádios
// ===============================
const estadosEstadios = {
  "Palmeiras": { estado: "SP", estadio: "Allianz Parque" },
  "Flamengo": { estado: "RJ", estadio: "Maracanã" },
  "Cruzeiro": { estado: "MG", estadio: "Mineirão" },
  "Mirassol": { estado: "SP", estadio: "Estádio Municipal José Maria de Campos Maia" },
  "Bahia": { estado: "BA", estadio: "Arena Fonte Nova" },
  "Botafogo": { estado: "RJ", estadio: "Estádio Nilton Santos" },
  "Fluminense": { estado: "RJ", estadio: "Maracanã" },
  "São Paulo": { estado: "SP", estadio: "Morumbi" },
  "Corinthians": { estado: "SP", estadio: "Neo Química Arena" },
  "Fortaleza": { estado: "CE", estadio: "Castelão" },
  "Internacional": { estado: "RS", estadio: "Beira-Rio" },
  "Grêmio": { estado: "RS", estadio: "Arena do Grêmio" },
  "Red Bull Bragantino": { estado: "SP", estadio: "Estádio Nabi Abi Chedid" },
  "Vasco da Gama": { estado: "RJ", estadio: "São Januário" },
  "Ceará": { estado: "CE", estadio: "Castelão" },
  "Sport": { estado: "PE", estadio: "Ilha do Retiro" },
  "Juventude": { estado: "RS", estadio: "Alfredo Jaconi" },
  "Santos": { estado: "SP", estadio: "Vila Belmiro" },
  "Vitória": { estado: "BA", estadio: "Barradão" },
  "Athletico-PR": { estado: "PR", estadio: "Arena da Baixada" }
};

// ===============================
// Endpoint Brasileirão
// ===============================
app.get("/api/brasileirao", (req, res) => {
  try {
    const brasileirao = readJSON("brasileirao.json");

    const simplified = brasileirao.teams.map(team => ({
      nome: team.name,
      estado: estadosEstadios[team.name]?.estado || "",
      estadio: estadosEstadios[team.name]?.estadio || "",
      posicao: team.position,
      pontos: team.points,
      jogos: team.played,
      vitorias: team.wins,
      empates: team.draws,
      derrotas: team.losses,
      saldo_gols: team.goal_diff,
      cartoes_amarelos: team.yellow_cards,
      cartoes_vermelhos: team.red_cards
    }));

    res.json(simplified);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao ler o JSON do Brasileirão" });
  }
});

// ===============================
// Endpoint Libertadores
// ===============================
app.get("/api/libertadores", (req, res) => {
  try {
    const libertadores = readJSON("libertadores.json");

    // Fase de grupos: adiciona estado, estádio e grupo
    if (libertadores.stages?.fase_de_grupos?.groups) {
      const grupos = libertadores.stages.fase_de_grupos.groups;
      for (const grupo in grupos) {
        grupos[grupo] = grupos[grupo].map(teamName => ({
          nome: teamName,
          estado: estadosEstadios[teamName]?.estado || "",
          estadio: estadosEstadios[teamName]?.estadio || "",
          grupo: grupo
        }));
      }
    }

    // Retorna JSON completo, incluindo mata-mata
    res.json(libertadores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao ler o JSON da Libertadores" });
  }
});

// ===============================
// Inicia servidor
// ===============================
app.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
});
