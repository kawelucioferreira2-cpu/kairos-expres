/**
 * Kairós Gestão — Proteção Automática de Dados
 *
 * Por que este arquivo existe: em 01/09/2026 o sistema ficou fora do ar e os
 * dados pareciam perdidos. Eles só foram recuperados porque o Chrome ainda não
 * tinha descartado o LevelDB do domínio antigo. Foi sorte, e sorte não é
 * estratégia.
 *
 * Enquanto os dados morarem apenas no localStorage, limpar o cache, trocar de
 * navegador ou formatar a máquina apaga tudo de uma vez. Este arquivo reduz
 * esse risco de duas formas:
 *
 *   1. Guarda instantâneos rotativos dentro do próprio navegador, para desfazer
 *      um estrago feito dentro do sistema (exclusão errada, importação ruim).
 *   2. Cobra um backup em ARQUIVO quando passa tempo demais sem um, porque só
 *      o arquivo sobrevive à limpeza do navegador.
 *
 * É puramente aditivo: não altera db.js, app.js nem security.js, e se algo
 * falhar aqui o sistema continua funcionando normalmente.
 */
(function () {
  "use strict";

  var PREFIXO = "kairos_gest_";
  var CHAVE_SNAPSHOTS = PREFIXO + "auto_snapshots";
  var CHAVE_ULTIMO_ARQUIVO = PREFIXO + "ultimo_backup_arquivo";

  var MAX_SNAPSHOTS = 5;
  var INTERVALO_SNAPSHOT_MS = 10 * 60 * 1000;   // 10 minutos
  var DIAS_PARA_COBRAR_ARQUIVO = 3;

  function agora() {
    return new Date().toISOString();
  }

  function lerJson(chave, padrao) {
    try {
      var bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch (e) {
      return padrao;
    }
  }

  function estadoAtual() {
    if (!window.db || typeof window.db.exportData !== "function") return null;
    try {
      return window.db.exportData();
    } catch (e) {
      return null;
    }
  }

  /** Guarda um instantâneo, descartando os mais antigos. */
  function salvarSnapshot() {
    var dados = estadoAtual();
    if (!dados) return;

    var lista = lerJson(CHAVE_SNAPSHOTS, []);
    var ultimo = lista[lista.length - 1];

    // Não duplica: se nada mudou desde o último, não ocupa espaço à toa.
    if (ultimo && ultimo.dados === dados) return;

    lista.push({ em: agora(), dados: dados });
    while (lista.length > MAX_SNAPSHOTS) lista.shift();

    try {
      localStorage.setItem(CHAVE_SNAPSHOTS, JSON.stringify(lista));
    } catch (e) {
      // Cota estourada: descarta os antigos e tenta guardar só o atual.
      try {
        localStorage.setItem(
          CHAVE_SNAPSHOTS,
          JSON.stringify([{ em: agora(), dados: dados }])
        );
      } catch (e2) {
        /* sem espaço; o aviso de arquivo abaixo continua valendo */
      }
    }
  }

  function diasDesdeUltimoArquivo() {
    var marca = localStorage.getItem(CHAVE_ULTIMO_ARQUIVO);
    if (!marca) return Infinity;
    var ms = Date.now() - new Date(marca).getTime();
    return ms / (24 * 60 * 60 * 1000);
  }

  /** Baixa o backup em arquivo — a única cópia que sobrevive à limpeza do cache. */
  function baixarArquivo() {
    var dados = estadoAtual();
    if (!dados) return;

    var blob = new Blob([dados], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download =
      "kairos_backup_" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    URL.revokeObjectURL(url);

    localStorage.setItem(CHAVE_ULTIMO_ARQUIVO, agora());
    esconderAviso();
  }

  function esconderAviso() {
    var el = document.getElementById("kairos-aviso-backup");
    if (el) el.remove();
  }

  function mostrarAviso(dias) {
    if (document.getElementById("kairos-aviso-backup")) return;

    var texto =
      dias === Infinity
        ? "Nenhum backup em arquivo foi feito ainda."
        : "Último backup em arquivo: " + Math.floor(dias) + " dia(s) atrás.";

    var barra = document.createElement("div");
    barra.id = "kairos-aviso-backup";
    barra.setAttribute("role", "alert");
    barra.style.cssText =
      "position:fixed;left:0;right:0;bottom:0;z-index:99999;" +
      "background:#7a1f1f;color:#fff;padding:12px 16px;" +
      "font:14px/1.4 system-ui,sans-serif;display:flex;gap:12px;" +
      "align-items:center;justify-content:center;flex-wrap:wrap;" +
      "box-shadow:0 -2px 10px rgba(0,0,0,.35)";

    var msg = document.createElement("span");
    msg.textContent =
      texto + " Os dados vivem só neste navegador — limpar o cache apaga tudo.";

    var botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = "Baixar backup agora";
    botao.style.cssText =
      "background:#fff;color:#7a1f1f;border:0;border-radius:6px;" +
      "padding:8px 14px;font-weight:700;cursor:pointer";
    botao.addEventListener("click", baixarArquivo);

    var depois = document.createElement("button");
    depois.type = "button";
    depois.textContent = "Agora não";
    depois.style.cssText =
      "background:transparent;color:#fff;border:1px solid rgba(255,255,255,.6);" +
      "border-radius:6px;padding:8px 12px;cursor:pointer";
    depois.addEventListener("click", esconderAviso);

    barra.appendChild(msg);
    barra.appendChild(botao);
    barra.appendChild(depois);
    document.body.appendChild(barra);
  }

  function verificar() {
    salvarSnapshot();
    var dias = diasDesdeUltimoArquivo();
    if (dias >= DIAS_PARA_COBRAR_ARQUIVO) mostrarAviso(dias);
  }

  // Fica disponível para o console e para uso futuro pela interface.
  window.kairosBackup = {
    baixarArquivo: baixarArquivo,
    snapshots: function () {
      return lerJson(CHAVE_SNAPSHOTS, []).map(function (s) {
        return s.em;
      });
    },
    restaurarSnapshot: function (indice) {
      var lista = lerJson(CHAVE_SNAPSHOTS, []);
      var alvo = lista[indice];
      if (!alvo) throw new Error("Instantâneo inexistente.");
      if (!window.db || typeof window.db.importData !== "function") {
        throw new Error("Camada de dados indisponível.");
      }
      window.db.importData(alvo.dados);
      location.reload();
    },
  };

  // Espera o db.js e o app.js terminarem de subir antes do primeiro exame.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(verificar, 3000);
    });
  } else {
    setTimeout(verificar, 3000);
  }

  setInterval(salvarSnapshot, INTERVALO_SNAPSHOT_MS);
})();
