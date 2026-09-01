/**
 * Kairós Gestão — Dados compartilhados entre operadores (Supabase)
 *
 * O PROBLEMA QUE ISTO RESOLVE
 *
 * Até aqui os dados viviam só no localStorage, que é por navegador e por
 * aparelho. Dois balconistas em máquinas diferentes tinham bases separadas: o
 * que um vendia o outro não via. Num sistema de LIMITE DE CRÉDITO isso não é
 * incômodo, é erro de dinheiro — o mesmo motoboy poderia estourar o limite duas
 * vezes no mesmo dia sem ninguém perceber.
 *
 * COMO FUNCIONA
 *
 * O localStorage continua sendo a memória de trabalho do aplicativo, e o
 * Supabase passa a ser a fonte compartilhada. Ao entrar, puxa; ao gravar,
 * empurra. Nada em db.js, app.js ou security.js foi alterado: os seis setters
 * de baixo nível são embrulhados aqui depois que db.js sobe.
 *
 * PRIVACIDADE
 *
 * São CPF, endereço e saldo devedor de pessoas reais. A chave publicável que
 * aparece aqui NÃO abre nada sozinha: as tabelas exigem sessão autenticada E
 * estar cadastrado em gestao_operadores. Sem login, o banco recusa leitura e
 * escrita — isso foi verificado com a chave pública contra todas as tabelas.
 *
 * CONFLITO
 *
 * Resolução por registro, o último a gravar vence. Para uma loja com poucos
 * operadores é adequado. Duas pessoas editando o MESMO motoboy no mesmo
 * instante ainda podem se sobrescrever.
 */
(function () {
  "use strict";

  var URL_SUPABASE = "https://briqlgsqiznepacatqrz.supabase.co";
  var CHAVE_PUBLICA =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" +
    ".eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyaXFsZ3NxaXpuZXBhY2F0cXJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYwODc3NTksImV4cCI6MjEwMTY2Mzc1OX0" +
    ".rgVPU0dBtpLAM55u1n5ObM7_U9YSVaaJhtm69APy5Ig";

  var ATRASO_ENVIO_MS = 1500;
  var sb = null;
  var enviando = null;

  // ---------------------------------------------------------------- mapeamento
  // Um lugar só para a tradução entre o objeto do aplicativo (camelCase) e a
  // coluna do banco (snake_case). Campo não mapeado vai para "extras" e volta
  // de lá, então nada se perde no caminho de ida nem no de volta.
  var COLECOES = {
    motoboys: {
      tabela: "gestao_motoboys",
      campos: {
        id: "id", nome: "nome", apelido: "apelido", whatsapp: "whatsapp",
        placa: "placa", modeloMoto: "modelo_moto", cpf: "cpf", email: "email",
        endereco: "endereco", limiteCredito: "limite_credito",
        saldoDevedor: "saldo_devedor", dataCadastro: "data_cadastro",
        ativo: "ativo", observacao: "observacao",
      },
      ler: "getMotoboys", gravar: "setMotoboys",
    },
    products: {
      tabela: "gestao_products",
      campos: {
        id: "id", codigo: "codigo", nome: "nome", categoria: "categoria",
        precoCusto: "preco_custo", precoVenda: "preco_venda",
        precoMotoboy: "preco_motoboy", estoque: "estoque",
        estoqueMinimo: "estoque_minimo", unidade: "unidade",
      },
      ler: "getProducts", gravar: "setProducts",
    },
    sales: {
      tabela: "gestao_sales",
      campos: {
        id: "id", motoboyId: "motoboy_id", motoboyNome: "motoboy_nome",
        motoboyApelido: "motoboy_apelido", motoboyPlaca: "motoboy_placa",
        motoboyWhatsapp: "motoboy_whatsapp", tipoPreco: "tipo_preco",
        tipoPagamento: "tipo_pagamento", formaPagamento: "forma_pagamento",
        itens: "itens", subtotal: "subtotal", desconto: "desconto",
        total: "total", observacoes: "observacoes", data: "data", status: "status",
      },
      ler: "getSales", gravar: "setSales",
    },
    payments: {
      tabela: "gestao_payments",
      campos: {
        id: "id", data: "data", motoboyId: "motoboy_id",
        motoboyNome: "motoboy_nome", valor: "valor",
        formaPagamento: "forma_pagamento", observacao: "observacao",
      },
      ler: "getPayments", gravar: "setPayments",
    },
  };

  function paraBanco(obj, campos) {
    var linha = {};
    var usados = Object.keys(campos);
    for (var js in campos) {
      if (obj[js] !== undefined) linha[campos[js]] = obj[js];
    }
    var extras = {};
    for (var k in obj) if (usados.indexOf(k) === -1) extras[k] = obj[k];
    linha.extras = extras;
    linha.atualizado_em = new Date().toISOString();
    return linha;
  }

  function doBanco(linha, campos) {
    var obj = {};
    for (var js in campos) {
      var col = campos[js];
      if (linha[col] !== undefined && linha[col] !== null) obj[js] = linha[col];
    }
    if (linha.extras && typeof linha.extras === "object") {
      for (var k in linha.extras) obj[k] = linha.extras[k];
    }
    return obj;
  }

  // -------------------------------------------------------------------- visual
  function tela(titulo, corpo) {
    var d = document.getElementById("kairos-sync-tela");
    if (!d) {
      d = document.createElement("div");
      d.id = "kairos-sync-tela";
      d.style.cssText =
        "position:fixed;inset:0;z-index:999999;background:#0f172a;color:#fff;" +
        "display:flex;align-items:center;justify-content:center;" +
        "font:15px/1.5 system-ui,sans-serif";
      document.body.appendChild(d);
    }
    d.innerHTML =
      '<div style="max-width:380px;width:90%;text-align:center">' +
      '<h2 style="margin:0 0 8px;font-size:20px">' + titulo + "</h2>" + corpo +
      "</div>";
    return d;
  }

  function fecharTela() {
    var d = document.getElementById("kairos-sync-tela");
    if (d) d.remove();
  }

  function aviso(texto, cor) {
    var b = document.getElementById("kairos-sync-aviso");
    if (!b) {
      b = document.createElement("div");
      b.id = "kairos-sync-aviso";
      b.style.cssText =
        "position:fixed;right:12px;bottom:12px;z-index:99998;padding:8px 12px;" +
        "border-radius:6px;font:13px system-ui,sans-serif;color:#fff;" +
        "box-shadow:0 2px 8px rgba(0,0,0,.3)";
      document.body.appendChild(b);
    }
    b.style.background = cor || "#166534";
    b.textContent = texto;
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.remove(); }, 4000);
  }

  // ---------------------------------------------------------------------- login
  /**
   * O login NAO bloqueia o sistema.
   *
   * Sincronizar e uma melhoria; nao pode virar impedimento. Se o operador nao
   * entrar — ou se o Supabase estiver fora —, o sistema segue funcionando com
   * os dados do proprio navegador, exatamente como antes. Uma tela de login
   * travando o balcao seria trocar um problema por outro.
   */
  function pedirLogin(erro) {
    var d = tela(
      "Kairós Gestão",
      '<p style="opacity:.8;margin:0 0 16px">Entre para trabalhar com os dados ' +
      "compartilhados entre os operadores.</p>" +
      (erro ? '<p style="color:#fca5a5;margin:0 0 12px">' + erro + "</p>" : "") +
      '<input id="ks-email" type="email" placeholder="e-mail" autocomplete="username" ' +
      'style="width:100%;padding:10px;margin:0 0 8px;border-radius:6px;border:0">' +
      '<input id="ks-senha" type="password" placeholder="senha" autocomplete="current-password" ' +
      'style="width:100%;padding:10px;margin:0 0 12px;border-radius:6px;border:0">' +
      '<button id="ks-entrar" style="width:100%;padding:10px;border:0;border-radius:6px;' +
      'background:#f59e0b;color:#0f172a;font-weight:700;cursor:pointer">Entrar</button>' +
      '<button id="ks-offline" style="width:100%;padding:9px;margin-top:10px;' +
      "background:transparent;color:#cbd5e1;border:1px solid #475569;border-radius:6px;" +
      'cursor:pointer">Continuar sem sincronizar</button>' +
      '<p style="opacity:.55;font-size:12px;margin:12px 0 0">Sem sincronizar, os dados ' +
      "ficam só neste navegador e não são vistos pelos outros operadores.</p>"
    );

    var entrar = function () {
      var email = d.querySelector("#ks-email").value.trim();
      var senha = d.querySelector("#ks-senha").value;
      if (!email || !senha) return;

      tela("Entrando…", '<p style="opacity:.8">Verificando credenciais.</p>');
      sb.auth.signInWithPassword({ email: email, password: senha }).then(function (r) {
        if (r.error) { pedirLogin(r.error.message); return; }
        iniciarSessao();
      });
    };

    d.querySelector("#ks-entrar").addEventListener("click", entrar);
    d.querySelector("#ks-senha").addEventListener("keydown", function (e) {
      if (e.key === "Enter") entrar();
    });
    d.querySelector("#ks-offline").addEventListener("click", function () {
      fecharTela();
      aviso("Modo local: dados só neste navegador", "#92400e");
    });
  }

  // ----------------------------------------------------------------- puxar
  function puxar() {
    var tarefas = Object.keys(COLECOES).map(function (nome) {
      var c = COLECOES[nome];
      return sb.from(c.tabela).select("*").then(function (r) {
        if (r.error) throw new Error(c.tabela + ": " + r.error.message);
        return { nome: nome, linhas: r.data || [] };
      });
    });

    return Promise.all(tarefas).then(function (resultados) {
      var mudou = false;

      resultados.forEach(function (res) {
        var c = COLECOES[res.nome];
        var vindos = res.linhas.map(function (l) { return doBanco(l, c.campos); });
        var atuais = window.db[c.ler]() || [];

        // Banco vazio na primeira vez: preserva o que existe localmente, para
        // que o primeiro envio suba os dados em vez de apagá-los.
        if (vindos.length === 0 && atuais.length > 0) return;

        if (JSON.stringify(vindos) !== JSON.stringify(atuais)) {
          window.db[c.gravar](vindos);
          mudou = true;
        }
      });

      return sb.from("gestao_settings").select("dados").eq("id", 1).maybeSingle()
        .then(function (r) {
          if (!r.error && r.data && r.data.dados) {
            var atual = window.db.getSettings();
            if (JSON.stringify(r.data.dados) !== JSON.stringify(atual)) {
              window.db.setSettings(r.data.dados);
              mudou = true;
            }
          }
          return mudou;
        });
    });
  }

  // --------------------------------------------------------------- empurrar
  function empurrar() {
    var tarefas = Object.keys(COLECOES).map(function (nome) {
      var c = COLECOES[nome];
      var lista = window.db[c.ler]() || [];
      if (lista.length === 0) return Promise.resolve();
      var linhas = lista.map(function (o) { return paraBanco(o, c.campos); });
      return sb.from(c.tabela).upsert(linhas, { onConflict: "id" });
    });

    tarefas.push(
      sb.from("gestao_settings").upsert(
        { id: 1, dados: window.db.getSettings(), atualizado_em: new Date().toISOString() },
        { onConflict: "id" }
      )
    );

    return Promise.all(tarefas).then(function (rs) {
      var falha = rs.find(function (r) { return r && r.error; });
      if (falha) throw new Error(falha.error.message);
    });
  }

  function agendarEnvio() {
    clearTimeout(enviando);
    enviando = setTimeout(function () {
      empurrar().then(
        function () { aviso("Sincronizado"); },
        function (e) { aviso("Falha ao sincronizar: " + e.message, "#991b1b"); }
      );
    }, ATRASO_ENVIO_MS);
  }

  /** Envolve os seis setters de db.js sem alterar o arquivo. */
  function observarGravacoes() {
    ["setMotoboys", "setProducts", "setSales", "setPayments", "setSettings"]
      .forEach(function (metodo) {
        var original = window.db[metodo];
        if (typeof original !== "function") return;
        window.db[metodo] = function () {
          var r = original.apply(window.db, arguments);
          agendarEnvio();
          return r;
        };
      });
  }

  // ---------------------------------------------------------------- sessao
  function iniciarSessao() {
    tela("Sincronizando…", '<p style="opacity:.8">Buscando os dados compartilhados.</p>');

    puxar().then(
      function (mudou) {
        observarGravacoes();
        fecharTela();

        if (mudou && !sessionStorage.getItem("ks_recarregou")) {
          sessionStorage.setItem("ks_recarregou", "1");
          location.reload();
          return;
        }

        // Banco ainda vazio: sobe o que existe aqui, para não nascer sem dados.
        var temLocal = (window.db.getMotoboys() || []).length > 0;
        if (temLocal) agendarEnvio();
        aviso("Dados compartilhados ativos");
      },
      function (e) {
        tela(
          "Sem acesso aos dados",
          '<p style="opacity:.85;margin:0 0 12px">' + e.message + "</p>" +
          '<p style="opacity:.7;font-size:13px;margin:0 0 12px">Se você acabou de ' +
          "criar a conta, ela ainda precisa ser autorizada como operador.</p>" +
          '<button onclick="window.kairosSync.sair()" style="padding:9px 14px;border:0;' +
          'border-radius:6px;background:#f59e0b;color:#0f172a;font-weight:700;' +
          'cursor:pointer">Sair</button>'
        );
      }
    );
  }

  function comecar() {
    if (!window.supabase || !window.db) {
      setTimeout(comecar, 300);
      return;
    }

    sb = window.supabase.createClient(URL_SUPABASE, CHAVE_PUBLICA);

    window.kairosSync = {
      sincronizarAgora: function () { return empurrar(); },
      puxarAgora: function () { return puxar(); },
      sair: function () {
        sb.auth.signOut().then(function () {
          sessionStorage.removeItem("ks_recarregou");
          location.reload();
        });
      },
    };

    sb.auth.getSession().then(function (r) {
      if (r.data && r.data.session) iniciarSessao();
      else pedirLogin(null);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", comecar);
  } else {
    comecar();
  }
})();
