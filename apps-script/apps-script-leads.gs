/**
 * Site -> planilha "Leads do Site" (LTV Company)
 * Recebe dois tipos de envio:
 *  - formulário preenchido  -> aba "Leads"
 *  - clique no WhatsApp direto (sem formulário), com código de rastreio -> aba "Cliques"
 *
 * Como instalar (uma vez por cliente):
 * 1. Abra a planilha de leads do cliente > Extensões > Apps Script.
 * 2. Apague o que estiver no editor, cole este código e salve.
 * 3. Implantar > Nova implantação > tipo "App da Web".
 *    Executar como: Eu. Quem pode acessar: Qualquer pessoa.
 * 4. Selecione a função doGet, clique em Executar e conclua a autorização.
 * 5. Copie a URL que termina em /exec e cole no site em OTICA.planilhaUrl.
 *
 * Ao trocar este código numa planilha que já está ligada ao site:
 * Implantar > Gerenciar implantações > lápis (editar) > Versão: "Nova versão" > Implantar.
 * A URL /exec continua a mesma.
 */

const ABA_LEADS = 'Leads';
const ABA_CLIQUES = 'Cliques';

function doPost(e) {
  const p = (e && e.parameter) || {};
  // Robô preencheu o campo escondido: ignora sem salvar
  if (p.site) return resposta_({ ok: true });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (p.tipo === 'clique') return resposta_(salvarClique_(p));
    return resposta_(salvarLead_(p));
  } catch (err) {
    return resposta_({ ok: false, erro: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Formulário preenchido -> aba Leads
function salvarLead_(p) {
  const aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_LEADS);
  const linha = proximaLinha_(aba, 'B'); // coluna B = Nome (a coluna F tem fórmula e não pode ser escrita)
  // A:E = Data e hora, Nome, WhatsApp, Interesse, Loja
  aba.getRange(linha, 1, 1, 5).setValues([[
    new Date(),
    texto_(p.nome, 80),
    "'" + texto_(p.whatsapp, 20),
    texto_(p.interesse, 40),
    texto_(p.loja, 60)
  ]]);
  // G = Status (H e I ficam para o vendedor)
  aba.getRange(linha, 7).setValue('Novo');
  // J:L = Origem, Campanha / Anúncio, Aceite LGPD
  aba.getRange(linha, 10, 1, 3).setValues([[
    texto_(p.origem, 30) || 'Direto',
    texto_(p.campanha, 120),
    p.lgpd === 'Sim' ? 'Sim' : 'Não'
  ]]);
  return { ok: true, aba: ABA_LEADS, linha: linha };
}

// Clique no WhatsApp direto -> aba Cliques
function salvarClique_(p) {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  let aba = planilha.getSheetByName(ABA_CLIQUES);
  if (!aba) {
    aba = planilha.insertSheet(ABA_CLIQUES);
    aba.getRange(1, 1, 1, 10).setValues([['Data e hora', 'Código', 'Origem', 'Campanha / Anúncio', 'Botão clicado',
      'Nome (vendedor preenche)', 'WhatsApp (vendedor preenche)', 'Chamar no WhatsApp', 'Status', 'Observações']]);
  }
  const linha = proximaLinha_(aba, 'B'); // coluna B = Código
  // A:E = Data e hora, Código, Origem, Campanha / Anúncio, Botão clicado (F:G o vendedor preenche, H é fórmula)
  aba.getRange(linha, 1, 1, 5).setValues([[
    new Date(),
    texto_(p.codigo, 8),
    texto_(p.origem, 30) || 'Direto',
    texto_(p.campanha, 120),
    texto_(p.botao, 80)
  ]]);
  aba.getRange(linha, 9).setValue('Novo');
  return { ok: true, aba: ABA_CLIQUES, linha: linha };
}

// Abrir a URL /exec no navegador mostra esta mensagem: serve para testar se a implantação está no ar
function doGet() {
  return resposta_({ ok: true, mensagem: 'Formulário de leads ativo.' });
}

function proximaLinha_(aba, coluna) {
  const valores = aba.getRange(coluna + '2:' + coluna).getValues();
  let linha = 2;
  while (linha - 2 < valores.length && valores[linha - 2][0] !== '') linha++;
  return linha;
}

// Limpa o texto e impede que algo digitado vire fórmula na planilha
function texto_(v, max) {
  let t = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
