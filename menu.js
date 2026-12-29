const menu = document.querySelector(".menuSuperior");
const botao = menu.querySelector(".abrirMenu");

// Ao abrir o HTML diretamente, o navegador não resolve o índice de uma pasta.
const linkAgenda = document.querySelector('a[href="./agenda/"]');
if (linkAgenda && location.protocol === "file:") {
  linkAgenda.href = "./agenda/index.html";
}

function fecharMenu() {
  menu.querySelectorAll("details[open]").forEach(grupo => grupo.open = false);
  botao.setAttribute("aria-expanded", "false");
}

botao.addEventListener("click", () => {
  const aberto = botao.getAttribute("aria-expanded") === "true";
  fecharMenu();
  if (!aberto) botao.setAttribute("aria-expanded", "true");
});

document.addEventListener("click", evento => {
  if (!menu.contains(evento.target) || evento.target.closest("a")) fecharMenu();
});

document.addEventListener("focusin", evento => {
  if (!menu.contains(evento.target)) fecharMenu();
  else {
    const grupo = menu.querySelector("details[open]");
    if (grupo && !grupo.contains(evento.target)) grupo.open = false;
  }
});

menu.addEventListener("keydown", evento => {
  if (evento.key !== "Escape") return;
  const grupo = menu.querySelector("details[open]");
  if (grupo) {
    grupo.open = false;
    grupo.querySelector("summary").focus();
  } else if (botao.getAttribute("aria-expanded") === "true") {
    fecharMenu();
    botao.focus();
  }
});

matchMedia("(max-width: 64rem)").addEventListener("change", fecharMenu);

const conteudo = document.querySelector(".conteudo");
const secoes = [...conteudo.querySelectorAll("section[id], .edition[id]")];
const links = [...menu.querySelectorAll('a[href^="#"]')];
let escolhido;

// Preserva o destaque do item escolhido ao navegar pelas âncoras.
menu.addEventListener("click", evento => {
  const link = evento.target.closest("a");
  if (link) {
    escolhido = link;
    destacarSecao();
  }
});

function destacarSecao() {
  const limite = conteudo.getBoundingClientRect().top + Math.ceil(conteudo.clientHeight * 0.3);
  const atual = secoes.findLast(secao => secao.getBoundingClientRect().top <= limite) ?? secoes[0];
  const destino = "#" + atual.id;
  const ativo = escolhido?.hash === destino ? escolhido : links.find(link => link.hash === destino);

  for (const link of links) {
    if (link === ativo) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

let observador;
new ResizeObserver(() => {
  observador?.disconnect();
  observador = new IntersectionObserver(destacarSecao, {
    root: conteudo,
    rootMargin: `0px 0px -${Math.floor(conteudo.clientHeight * 0.7)}px 0px`
  });
  secoes.forEach(secao => observador.observe(secao));
  destacarSecao();
}).observe(conteudo);

const retorno = document.querySelector(".retornoIndice");
const indice = document.querySelector("#indice, #agenda");
const controles = conteudo.querySelectorAll(".acoes, .navegacaoSecao");
let observadorRetorno;

// Evita que o atalho flutuante cubra outros links no fim da área de leitura.
function atualizarRetorno() {
  const area = conteudo.getBoundingClientRect();
  const sobrepoe = [...controles].some(controle => {
    const caixa = controle.getBoundingClientRect();
    return caixa.bottom > area.bottom - 72 && caixa.top < area.bottom;
  });
  retorno.hidden = indice.getBoundingClientRect().bottom > area.top || sobrepoe;
}

new IntersectionObserver(atualizarRetorno, { root: conteudo }).observe(indice);
new ResizeObserver(() => {
  observadorRetorno?.disconnect();
  observadorRetorno = new IntersectionObserver(atualizarRetorno, {
    root: conteudo,
    rootMargin: `-${Math.max(0, conteudo.clientHeight - 72)}px 0px 0px`
  });
  controles.forEach(controle => observadorRetorno.observe(controle));
  atualizarRetorno();
}).observe(conteudo);
