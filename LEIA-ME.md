# Ótica Modelo LTV 2 — site padrão da LTV Company

Site de uma página para óticas: WhatsApp em todos os botões, formulário que grava na planilha de leads, registro de cliques no WhatsApp com código de rastreio e pixel da Meta.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O site inteiro. Os dados da ótica ficam no bloco `const OTICA = { ... }`, no fim do arquivo |
| `imagens/mulher-topo.webp` | Foto da abertura (fundo transparente) |
| `imagens/armacoes/` | Fotos das armações da seção Armações: `masculino-1..4`, `feminino-1..4`, `sol-1..4`, `infantil-1..4` (WEBP 640x480, fundo branco) |
| `apps-script/apps-script-leads.gs` | Código do Google Apps Script que recebe o formulário e os cliques na planilha |

## Para um cliente novo

1. Copie a planilha matriz "Leads do Site — Ótica Modelo LTV 2" (Arquivo > Fazer uma cópia) e troque a aba Configuração.
2. Na cópia: Extensões > Apps Script > Implantar > Nova implantação > App da Web (Executar como: Eu; Quem pode acessar: Qualquer pessoa). Selecione `doGet`, clique em Executar e autorize. Copie a URL `/exec`.
3. No `index.html`, bloco `OTICA`: nome, WhatsApp, endereço, horários, lojas, depoimentos, números, `planilhaUrl` (URL `/exec`), `pixelId`, `fotoTopo` e `armacoes`.
4. Fotos das armações: coloque as fotos da ótica em `imagens/armacoes/` (fundo branco, formato 4:3, ex.: 640x480 WEBP) e liste os caminhos em `OTICA.armacoes` (masculino, feminino, infantil, sol). Cada categoria vira um carrossel no card. Pode ter quantas fotos quiser; lista vazia mostra o ícone desenhado.
5. Cores: variáveis `--primaria`, `--primaria-2`, `--destaque` e `--creme` no topo do `<style>`.
6. Publique na Vercel (projeto estático, sem build).

## Ao trocar o código do Apps Script numa planilha já ligada ao site

Implantar > Gerenciar implantações > lápis > Versão: "Nova versão" > Implantar. A URL `/exec` não muda.
