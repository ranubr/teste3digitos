# Teste dos 3 Dígitos

Aplicação web para apoiar atividades de reabilitação auditiva infantil com o teste adaptativo dos três dígitos em ruído (*Digits-in-Noise*).

## Sobre

Este projeto reúne uma interface web, gamificação de acompanhamento de 4 semanas ("A tua quinta") e ficheiros de áudio normalizados para a realização de treino auditivo em ruído. A aplicação é construída com HTML, CSS e JavaScript puros, sem dependências externas, funcionando tanto online como offline.

## Como executar

### Executar no navegador

[https://ranubr.github.io/teste3digitos/](https://ranubr.github.io/teste3digitos/)

### Instalar como aplicação (PWA)

Ao aceder via HTTPS (como no GitHub Pages), a aplicação pode ser instalada diretamente no computador ou tablet (*Progressive Web App*) através do botão **"Instalar app"** ou da barra do navegador, funcionando em ecrã inteiro e 100% offline.

### Executar no computador sem internet

1. Clone ou descarregue este repositório.
2. Abra o ficheiro `index.html` diretamente num navegador (os áudios são carregados a partir de `audio-data.js`, sem necessidade de servidor local).
3. Siga os passos de preparação e calibração apresentados na aplicação.

## Notas acústicas e protocolo

- **Normalização de áudio:** todos os dígitos (`0–9`, vozes feminina e masculina) e o ruído *babble* (`audio/babble.mp3`) foram aparados e normalizados em RMS ativo para **`-24 dBFS`** (±0,1 dB).
- **Calibração (65 dBA):** o som de calibração reproduz o ruído *babble* exatamente ao ganho de referência da fala, garantindo correspondência com o nível calibrado a 1 metro (0° azimute).
- **Controlo de S/R (-20 dB a +20 dB sem saturação):** para S/R ≥ 0 dB a fala mantém-se fixa no nível de referência (65 dBA) e o ruído é atenuado; para S/R < 0 dB o ruído mantém-se limitado ao nível de referência (65 dBA) e a fala é atenuada, evitando *clipping* digital e níveis excessivos.
- **Cálculo de resultados:** cada exercício tem 25 sequências de 3 dígitos distintos (sem repetição na mesma sequência) com ajuste adaptativo 1-up/1-down em passos de 2 dB; a **S/R média (SRT)** é calculada a partir da 5.ª à 25.ª sequência (mais a S/R seguinte), descartando as 4 sequências iniciais de adaptação. A vista de Resultados inclui um **gráfico longitudinal das 4 semanas** (voz feminina vs. voz masculina), exportação em **CSV** e relatório para **impressão / PDF**.
- **Retoma automática:** o progresso de um exercício em curso é guardado automaticamente no navegador a cada sequência; se a criança sair a meio ou fechar a janela, pode retomar exatamente onde parou.
- **Modo Teste (oculto):** para testar simulações de dias/semanas ou controlos de áudio sem expor estas opções à criança, clique **5 vezes** no selo `"Reabilitação Auditiva 26/27"` no canto inferior direito.

## Estrutura do projeto

- `index.html` — estrutura da aplicação web.
- `styles.css` — estilos e responsividade da interface.
- `audio-data.js` — áudios normalizados em Base64 para funcionamento offline direto.
- `audio.js` — motor Web Audio API (calibração, gestão de S/R e reprodução).
- `app.js` — lógica do treino adaptativo, retoma de exercícios, gamificação da quinta, gráficos, exportação CSV, relatório de impressão/PDF e registo PWA.
- `manifest.json` e `sw.js` — manifesto e *Service Worker* para instalação como PWA e funcionamento offline.
- `icons/` — ícones da aplicação (`icon.svg`, `icon-192.png`, `icon-512.png`).
- `audio/` — ficheiros MP3 de origem normalizados (`babble.mp3`, `female/0..9.mp3`, `male/0..9.mp3`).

## Contexto académico

Projeto desenvolvido no âmbito da unidade curricular **Reabilitação Auditiva**, do curso de **Audiologia**, 2.º ano, no ano letivo **2026/2027**, na **Escola Superior de Saúde da Universidade Técnica do Porto**.

## Licença

Este projeto está licenciado sob a licença MIT. Consulte o ficheiro [`LICENSE`](LICENSE) para ver os termos completos.
