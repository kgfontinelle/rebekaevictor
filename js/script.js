/* ==========================================================================
   Site de casamento — Rebeka & Victor
   Contagem regressiva · Menu fixo + scrollspy · Menu mobile · Máscara de
   telefone · Formulários (RSVP, Lista de presentes com Firebase e Recados)
   ========================================================================== */

const CONFIG = {
  // Data e hora do casamento (mesmo alvo do site original: 1800414000000)
  dataCasamento: 1800414000000,

  // E-mail que receberá recados via FormSubmit.co (opcional).
  // Deixe "seu-email@example.com" para salvar apenas no navegador.
  emailDestino: "seu-email@example.com",
};

/* --------------------------------------------------------------------------
   Contagem regressiva
   -------------------------------------------------------------------------- */
(function () {
  const el = document.getElementById("countdown");
  if (!el) return;

  const pad = (n) => String(n).padStart(2, "0");

  function render() {
    let diff = CONFIG.dataCasamento - Date.now();
    if (diff < 0) diff = 0;

    const dias = Math.floor(diff / 86400000);
    const horas = Math.floor(diff / 3600000) % 24;
    const minutos = Math.floor(diff / 60000) % 60;
    const segundos = Math.floor(diff / 1000) % 60;

    el.innerHTML =
      '<div class="item"><div class="number">' + dias + '</div><div class="txt">dias</div></div>' +
      '<div class="item"><div class="number">' + pad(horas) + '</div><div class="txt">horas</div></div>' +
      '<div class="item"><div class="number">' + pad(minutos) + '</div><div class="txt">minutos</div></div>' +
      '<div class="item"><div class="number">' + pad(segundos) + '</div><div class="txt">segundos</div></div>';

    if (diff > 0) requestAnimationFrame(() => setTimeout(render, 1000 - (Date.now() % 1000)));
  }

  render();
})();

/* --------------------------------------------------------------------------
   Menu: fixo ao rolar + scrollspy + menu mobile
   -------------------------------------------------------------------------- */
(function () {
  const menu = document.getElementById("menu-desktop");
  const topo = document.getElementById("topo");
  const btnHamburguer = document.getElementById("btn-hamburger");
  const menuMobile = document.getElementById("menu-mobile");

  // Fixa o menu depois que o hero sai da tela
  function aoRolar() {
    if (!menu || !topo) return;
    const passouDoTopo = window.scrollY > topo.offsetHeight - 70;
    document.body.classList.toggle("sdn-menu-fixed", passouDoTopo);
    atualizarScrollspy();
  }

  // Scrollspy: destaca o link da seção visível
  const links = Array.from(document.querySelectorAll('.sdn-menu a[href^="#"]'));
  const secoes = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function atualizarScrollspy() {
    let atual = null;
    for (const secao of secoes) {
      if (secao.getBoundingClientRect().top <= 120) atual = secao.id;
    }
    links.forEach((a) => {
      const li = a.closest("li");
      if (!li) return;
      li.classList.toggle("active", atual !== null && a.getAttribute("href") === "#" + atual);
    });
  }

  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  // Menu mobile (hambúrguer)
  function abrirMenuMobile(abrir) {
    if (!btnHamburguer || !menuMobile) return;
    btnHamburguer.classList.toggle("aberto", abrir);
    menuMobile.classList.toggle("aberto", abrir);
    btnHamburguer.setAttribute("aria-expanded", String(abrir));
    btnHamburguer.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    menuMobile.setAttribute("aria-hidden", String(!abrir));
  }

  if (btnHamburguer) {
    btnHamburguer.addEventListener("click", () => {
      abrirMenuMobile(!menuMobile.classList.contains("aberto"));
    });
  }

  // Fecha o menu mobile ao clicar em um link, fora dele ou no Escape
  document.querySelectorAll("#menu-mobile a").forEach((a) =>
    a.addEventListener("click", () => abrirMenuMobile(false))
  );
  document.addEventListener("click", (e) => {
    if (!menuMobile || !btnHamburguer) return;
    if (
      menuMobile.classList.contains("aberto") &&
      !menuMobile.contains(e.target) &&
      !btnHamburguer.contains(e.target)
    ) abrirMenuMobile(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") abrirMenuMobile(false);
  });
})();

/* --------------------------------------------------------------------------
   Máscara de telefone: (00) 00000-0000
   -------------------------------------------------------------------------- */
(function () {
  document.querySelectorAll(".phone-with-ddd").forEach((input) => {
    input.addEventListener("input", () => {
      let d = input.value.replace(/\D/g, "").slice(0, 11);
      let v = "";
      if (d.length > 0) v += "(" + d.slice(0, 2);
      if (d.length >= 2) v += ") ";
      if (d.length > 2) {
        const resto = d.slice(2);
        v += resto.length <= 8 ? resto : resto.slice(0, 5) + "-" + resto.slice(5, 9);
      }
      input.value = v;
    });
  });
})();

/* --------------------------------------------------------------------------
   Utilitários dos formulários
   -------------------------------------------------------------------------- */
function formSubmitAtivo() {
  return CONFIG.emailDestino && !/example\.com/i.test(CONFIG.emailDestino);
}

async function enviarPorEmail(dados) {
  if (!formSubmitAtivo()) return;
  try {
    await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(CONFIG.emailDestino), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(dados),
    });
  } catch (erro) {
    console.warn("Falha ao enviar por e-mail (resposta salva localmente).", erro);
  }
}

function mostrarSucesso(idAlerta) {
  const alerta = document.getElementById(idAlerta);
  if (!alerta) return;
  alerta.classList.add("visivel");
  alerta.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* --------------------------------------------------------------------------
   Lista de presentes (com bloqueio em tempo real via Firebase Firestore)
   -------------------------------------------------------------------------- */
(function () {
  const lista = document.getElementById("lista-presentes");
  const inputNovo = document.getElementById("novo-presente-input");
  const btnAdd = document.getElementById("btn-add-presente");
  const campoSelecionados = document.getElementById("presentes-selecionados");
  const form = document.getElementById("form-presentes");
  if (!lista || !form) return;

  // Configuração do seu projeto Firebase
  const firebaseConfig = {
    apiKey: "AIzaSyBeNpYFyLEgmviW70CGb3rL_W_nvERBYRk",
    authDomain: "casamento-rebeka-victor.firebaseapp.com",
    projectId: "casamento-rebeka-victor",
    storageBucket: "casamento-rebeka-victor.firebasestorage.app",
    messagingSenderId: "1083013075661",
    appId: "1:1083013075661:web:437dc70b816beea5890f84",
    measurementId: "G-DSWNLX1YS2"
  };

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  const db = firebase.firestore();

  const escolhidos = new Set();

  function atualizarCampo() {
    campoSelecionados.value = Array.from(escolhidos).join(", ");
  }

  function ativarBotao(btn) {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      const item = btn.dataset.item;
      if (escolhidos.has(item)) {
        escolhidos.delete(item);
        btn.classList.remove("selecionado");
        btn.textContent = "Escolher";
      } else {
        escolhidos.add(item);
        btn.classList.add("selecionado");
        btn.textContent = "Selecionado ✓";
      }
      atualizarCampo();
    });
  }

  lista.querySelectorAll(".btn-escolher").forEach(ativarBotao);

  // Lê do Firebase em tempo real e bloqueia os itens já escolhidos
  db.collection("presentes_escolhidos").onSnapshot((snapshot) => {
    const ocupados = new Set();
    snapshot.forEach((doc) => {
      const dados = doc.data();
      if (dados.item) ocupados.add(dados.item);
    });

    lista.querySelectorAll(".btn-escolher").forEach((btn) => {
      const item = btn.dataset.item;
      if (ocupados.has(item)) {
        btn.disabled = true;
        btn.classList.remove("selecionado");
        btn.textContent = "Já escolhido";
        btn.style.opacity = "0.55";
        btn.style.cursor = "not-allowed";
        escolhidos.delete(item);
      } else {
        btn.disabled = false;
        btn.style.opacity = "1";
        btn.style.cursor = "pointer";
        if (!escolhidos.has(item)) {
          btn.textContent = "Escolher";
        }
      }
    });
    atualizarCampo();
  });

  // Adicionar novo item na lista e já marcar como escolhido
  if (btnAdd && inputNovo) {
    btnAdd.addEventListener("click", () => {
      const nomeItem = inputNovo.value.trim();
      if (!nomeItem) return;

      const div = document.createElement("div");
      div.className = "presente-item";

      const span = document.createElement("span");
      span.textContent = nomeItem;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-escolher selecionado";
      btn.dataset.item = nomeItem;
      btn.textContent = "Selecionado ✓";
      ativarBotao(btn);

      div.appendChild(span);
      div.appendChild(btn);
      lista.appendChild(div);

      escolhidos.add(nomeItem);
      atualizarCampo();
      inputNovo.value = "";
    });
  }

  // Ao confirmar: guarda no Firebase (bloqueando para todos) e envia para o Formspree
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const nomeConvidado = document.getElementById("presente-nome-convidado").value.trim();
    const itensParaSalvar = Array.from(escolhidos);

    const dados = new FormData(form);
    dados.append("_subject", "Novo presente escolhido — Rebeka & Victor");

    try {
      // 1. Grava cada item no Firebase
      const batch = db.batch();
      itensParaSalvar.forEach((item) => {
        const ref = db.collection("presentes_escolhidos").doc();
        batch.set(ref, {
          item: item,
          convidado: nomeConvidado,
          data: new Date().toISOString(),
        });
      });
      await batch.commit();

      // 2. Envia também por e-mail via Formspree
      await fetch(form.action, {
        method: "POST",
        body: dados,
        headers: { Accept: "application/json" },
      });

      form.reset();
      escolhidos.clear();
      atualizarCampo();
      mostrarSucesso("presente-sucesso");
    } catch (erro) {
      console.error(erro);
      alert("Não foi possível enviar sua escolha. Tente novamente.");
    }
  });
})();

/* --------------------------------------------------------------------------
   RSVP — Confirme sua presença (envia para o Formspree)
   -------------------------------------------------------------------------- */
(function () {
  const form = document.getElementById("form-rsvp");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const dados = new FormData(form);
    dados.append("_subject", "Nova confirmação de presença — Rebeka & Victor");

    try {
      const resposta = await fetch(form.action, {
        method: "POST",
        body: dados,
        headers: { Accept: "application/json" },
      });

      if (resposta.ok) {
        form.reset();
        mostrarSucesso("rsvp-sucesso");
      } else {
        alert("Não foi possível enviar sua confirmação. Tente novamente.");
      }
    } catch (_) {
      alert("Erro de conexão. Verifique sua internet e tente novamente.");
    }
  });
})();

/* --------------------------------------------------------------------------
   Recados — Deixe seu recado para os noivos
   -------------------------------------------------------------------------- */
(function () {
  const form = document.getElementById("form-recados");
  const lista = document.getElementById("lista-recados");
  if (!form || !lista) return;

  const CHAVE = "recados-rebekaevictor";

  function carregar() {
    try { return JSON.parse(localStorage.getItem(CHAVE) || "[]"); }
    catch (_) { return []; }
  }

  function renderizar() {
    const recados = carregar().slice().reverse(); // mais recentes primeiro
    lista.innerHTML = "";
    for (const r of recados) {
      const li = document.createElement("li");
      const h3 = document.createElement("h3");
      h3.textContent = r.nome;
      const div = document.createElement("div");
      div.textContent = r.msg;
      li.appendChild(h3);
      li.appendChild(div);
      lista.appendChild(li);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const recado = {
      nome: form.nome.value.trim(),
      email: form.email.value.trim(),
      msg: form.msg.value.trim(),
      data: new Date().toISOString(),
    };

    // Salva e exibe na lista
    try {
      const todos = carregar();
      todos.push(recado);
      localStorage.setItem(CHAVE, JSON.stringify(todos));
    } catch (_) { /* armazenamento indisponível */ }

    renderizar();
    form.reset();

    enviarPorEmail({
      _subject: "Novo recado para Rebeka & Victor",
      ...recado,
    });

    mostrarSucesso("recados-sucesso");
  });

  renderizar();
})();
