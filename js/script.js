/* ==========================================================================
   Site de casamento — Rebeka & Victor
   Contagem regressiva · Menu fixo + scrollspy · Menu mobile · Máscara de
   telefone · Formulários (RSVP e Recados)

   FORMULÁRIOS:
   Por padrão, as respostas são salvas no navegador do convidado (localStorage)
   e o recado aparece na lista logo abaixo do formulário.

   Para receber tudo por E-MAIL sem servidor (GitHub Pages), use o FormSubmit:
     1. Acesse https://formsubmit.co e ative um e-mail gratuito;
     2. Abaixo, troque emailDestino pelo seu e-mail;
     3. Na primeira confirmação, clique no link que o FormSubmit envia.
   ========================================================================== */

const CONFIG = {
  // Data e hora do casamento (mesmo alvo do site original: 1800414000000)
  dataCasamento: 1800414000000,

  // E-mail que receberá RSVPs e recados via FormSubmit.co.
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
   RSVP — Confirme sua presença
   -------------------------------------------------------------------------- */
(function () {
  const form = document.getElementById("form-rsvp");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Validação nativa (campos required + checkbox de termos)
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const dados = {
      _subject: "Nova confirmação de presença — Rebeka & Victor",
      nome: form.nome.value.trim(),
      confirmacao: form.querySelector('input[name="confirmacao"]:checked').value === "1" ? "Sim" : "Não",
      adultos: form.qtd_adultos.value,
      criancas: form.qtd_criancas.value,
      email: form.email.value.trim(),
      telefone: form.phone.value.trim(),
      observacoes: form.obs.value.trim(),
      querReceberComunicacao: form.acceptReceiveCommunication.checked ? "Sim" : "Não",
    };

    // Salva no navegador (histórico local de confirmações)
    try {
      const lista = JSON.parse(localStorage.getItem("rsvp-rebekaevictor") || "[]");
      lista.push({ ...dados, data: new Date().toISOString() });
      localStorage.setItem("rsvp-rebekaevictor", JSON.stringify(lista));
    } catch (_) { /* armazenamento indisponível */ }

    enviarPorEmail(dados);
    mostrarSucesso("rsvp-sucesso");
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