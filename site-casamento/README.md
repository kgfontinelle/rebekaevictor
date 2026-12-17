# Site de Casamento — Rebeka & Victor

Site estático (HTML + CSS + JS puro, sem build) réplica do site do casal em
`noivos.casar.com/rebekaevictor`, pronto para hospedar gratuitamente no
**GitHub Pages**.

## Paleta e fontes (fiéis ao original)

| Elemento | Valor |
|---|---|
| Cor de destaque (variação 1) | `#CA9E67` (dourado champanhe) |
| Nomes do hero | `#484848` — Montserrat 64px caixa alta |
| Menu / termos | `#5D758D` — Lato |
| Labels dos formulários | `#4E637B` — Quicksand bold |
| Textos | `#707582` / `#868686` — Lato |
| Bordas / foco | `#D4DBE3` / `#7D95AA` |

## Estrutura

```
site-casamento/
├── index.html          # toda a página (seções one-page)
├── css/style.css       # estilos do tema "Forest" (tema 63, variação 1)
├── js/script.js        # contagem regressiva, menu, máscaras e formulários
└── img/                # fotos do casal + SVGs decorativos (flores, separadores)
```

## Seções

1. **Hero** — Rebeka & Victor · 20 de janeiro de 2027 · Distrito Federal
2. **Contagem regressiva** — alvo: `1800414000000` (mesmo do site original)
3. **Home** — mensagem + foto
4. **Cerimônia** — "Jantar de comemoração" · foto · texto · mapa com as coordenadas `-15.9534555, -48.0939351`
5. **Lista de presentes** — observação (lista enviada no privado)
6. **Confirme sua presença** — formulário RSVP
7. **Recados** — mensagem do casal + formulário + lista de recados

## Como hospedar no GitHub Pages

### Opção A — repositório novo (recomendado)

1. Crie um repositório no GitHub, por exemplo `rebekaevictor`.
2. Envie **o conteúdo desta pasta** para a raiz do repositório:
   ```bash
   cd site-casamento
   git init
   git add .
   git commit -m "Site do casamento"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/rebekaevictor.git
   git push -u origin main
   ```
3. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)`** → Save.
4. Em 1–2 minutos o site fica em: `https://SEU-USUARIO.github.io/rebekaevictor/`

### Opção B — subpasta de repositório existente

Se o repositório tiver outras pastas, em **Settings → Pages** escolha a branch e
a pasta `/site-casamento` (ou mova os arquivos para uma pasta `docs/` e selecione
`main / docs`).

## Personalização rápida

| O quê | Onde |
|---|---|
| Nomes do casal | `index.html` → `<h1>` e rodapé |
| Data exibida | `index.html` → `<time class="sdn-wed-date">` |
| Alvo da contagem regressiva (ms) | `js/script.js` → `CONFIG.dataCasamento` |
| Fotos | substitua `img/foto-home.jpg` e `img/foto-jantar.jpg` (mesmos nomes) |
| Coordenadas do mapa | `index.html` → iframe e link "Como chegar" (`-15.9534555,-48.0939351`) |
| Cor de destaque | `css/style.css` → variável `--dourado` (e `--dourado-hover`) |

## Formulários (RSVP e Recados) — sem servidor

Por padrão tudo funciona 100% estático:

- **Recados**: salvos no `localStorage` do convidado e exibidos na lista logo
  abaixo do formulário.
- **RSVP**: validação nativa + mensagem "Sua resposta foi registrada com sucesso".

### Receber as respostas por e-mail (opcional, grátis)

1. Ative um e-mail no [FormSubmit](https://formsubmit.co).
2. Em `js/script.js`, troque:
   ```js
   emailDestino: "seu-email@example.com",
   ```
   pelo seu e-mail real.
3. Na primeira confirmação/recado, clique no link de ativação que o FormSubmit
   envia para esse e-mail. Depois disso tudo chega notificado por e-mail.

> Dica: os recados também podem ser publicados de verdade usando uma API
> gratuita (ex.: JSONBin/Supabase) — basta trocar a função `carregar()`/`renderizar()`
> em `js/script.js`.

## Teste local

```bash
cd site-casamento
python -m http.server 8080
# abra http://localhost:8080
```