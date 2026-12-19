# Meu Controle Financeiro

Aplicativo web instalável (PWA) para Android, com armazenamento local no navegador e funcionamento offline após a primeira abertura.

## Identidade visual
- Marca em verde-escuro, verde-esmeralda e dourado.
- Ícone próprio em SVG e PNG (192 e 512 px) para instalação no Android.
- Slogan: Planeje • Controle • Realize.

## Abas
- Início: boas-vindas e atalhos, sem exibir saldo, receitas ou despesas.
- Financeiro: saldo do período, receitas, despesas, gráfico e lançamentos.
- Investimentos: cadastro de aplicações, instituição, valor aplicado e valor atual.
- Reserva: meta, valor guardado e barra de progresso.
- Objetivos: metas financeiras, valor desejado, valor acumulado, prazo e atualização do progresso.
- Cartões: limites, fechamento, vencimento e compras parceladas.
- Relatórios: resumo mensal, impressão/salvamento em PDF e backup/restauração JSON.

## Publicar no GitHub Pages
1. Extraia o ZIP.
2. Envie os arquivos da pasta `meu_controle_financeiro` para a raiz do repositório GitHub.
3. No repositório, abra Settings > Pages.
4. Em Build and deployment, selecione Deploy from a branch, branch `main`, pasta `/ (root)` e salve.
5. Abra o endereço GitHub Pages no Chrome do Android e escolha Instalar app ou Adicionar à tela inicial.

## Importante
- Os dados ficam no armazenamento local do navegador. Limpar os dados do navegador pode apagá-los; exporte backups regularmente.
- Investimentos e saldos são informados manualmente; não há integração automática com bancos ou corretoras.
- Parcelamentos são registrados como compra única com quantidade de parcelas informativa; a distribuição automática nas faturas mensais é uma melhoria futura.
- O PDF é gerado pela opção Imprimir do navegador; escolha Salvar como PDF.
