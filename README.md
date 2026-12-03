# Black Friday Databite

Landing page da Black Friday da Databite: o visitante se cadastra, passa por uma fila virtual de 2 minutos e recebe um cupom de desconto.

- **Site:** https://desafio-data-bite.web.app
- **Repositório:** https://github.com/PatrickCraveiro/desafio-data-bite

Feito com Angular 22 (standalone, signals, zoneless), Tailwind CSS v4 e Firebase (Firestore + Hosting) no plano Spark.

## Como rodar localmente

Requisitos: Node 22+ e npm.

```bash
npm install
npm start        # http://localhost:4200
npm test         # testes unitários (Vitest)
```

O projeto já aponta para o meu Firebase, então roda sem nenhuma configuração.

## Como usar um projeto Firebase próprio e fazer o deploy

1. No [console do Firebase](https://console.firebase.google.com), crie um projeto (plano Spark), ative o **Cloud Firestore** e registre um **app web**.
2. Copie a configuração do app web para `src/environments/environment.ts`. Esses dados são públicos por natureza; quem protege o banco são as Security Rules.
3. Instale a CLI, faça login e aponte para o seu projeto:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add          # escolha o seu projeto
   ```
4. Publique as regras e o site:
   ```bash
   npm run build
   firebase deploy --only firestore:rules,hosting
   ```

## Campos do formulário

O público são donos e gestores de restaurante, então o formulário pede só o necessário para liberar o cupom e permitir o contato do comercial.

| Campo | Por quê | Validação |
|---|---|---|
| Nome | personalizar a fila e o cupom ("Pronto, Ana") e saber com quem falar | obrigatório, nome e sobrenome |
| Restaurante | qualifica o lead (B2B) | obrigatório, mínimo de 3 caracteres |
| Celular | o WhatsApp é o canal mais usado com donos de restaurante. Também é o ID do cadastro, garantindo um cupom por pessoa | obrigatório, com máscara; DDD + 9 + 8 dígitos |
| E-mail | canal formal para proposta e contrato | obrigatório, formato de e-mail |

**O que ficou de fora:**
- **CNPJ:** dá atrito, muita gente não sabe de cabeça, e o objetivo é um cadastro rápido.
- **Cidade, número de unidades e cargo:** são úteis para o comercial, mas podem ser perguntados no contato.

Os erros aparecem só quando a pessoa sai do campo, para não acusar erro enquanto ela digita. O botão fica desabilitado até tudo estar válido. No servidor, as regras validam o celular e os campos permitidos.

## Modelagem do Firestore e eventos

| Coleção | Conteúdo | Permissão nas regras |
|---|---|---|
| `leads/{celular}` | nome, restaurante, celular, e-mail, `createdAt` | só criar. Sem leitura, para não expor dado pessoal |
| `queue/{celular}` | `startedAt` | criar junto com o lead; ler pelo ID |
| `coupons/{celular}` | código, `createdAt` | criar só após 120s; ler pelo ID |
| `couponCodes/{código}` | celular | criar junto com o cupom |
| `events/{id}` | `type`, `leadId`, `createdAt` | só criar |

Nenhuma coleção permite editar ou apagar. Todos os horários vêm do servidor (`serverTimestamp`), e as regras conferem isso. As regras estão em [`firestore.rules`](firestore.rules).

**Eventos registrados:**
- `page_view`: uma vez por sessão.
- `coupon_copied`: a pessoa copiou o cupom, sinal de intenção de uso.
- `signup_clicked`: a pessoa clicou em "Cadastre seu restaurante".

O `leadId` é o celular. Cruzando com `leads`, o comercial sabe quem pegou o cupom e não clicou no cadastro, para chamar no WhatsApp. Deixei de fora eventos como "formulário enviado" e "cupom exibido", porque essas informações já estão em `leads` e `coupons` e cada evento consome a cota de escrita.

## Decisões técnicas

### Fila virtual

O plano Spark não tem Cloud Functions, então as **Security Rules fazem o papel do backend**. A fila é garantida no servidor:

```
request.time >= lead.createdAt + 120s
```

O timer da tela é só visual. Alterar o relógio do aparelho, o localStorage ou chamar o Firestore direto não libera o cupom antes dos 2 minutos. O fim da fila é calculado pelo horário salvo no servidor, e por isso o timer é o mesmo em qualquer aparelho.

### Cupom gerado

- **Formato:** `BB30-XXXXXXXX`, gerado com `crypto.getRandomValues`, para o código não ser previsível. O alfabeto não tem `I`, `O`, `0` e `1`, para não confundir na digitação.
- **Sem repetição:** o cupom e o código são gravados juntos num batch. Como `couponCodes/{código}` só aceita criação, um código repetido é recusado e o front tenta de novo.
- **Sem abuso:** um cupom por celular, porque o celular é o ID do documento. Uma segunda tentativa devolve o cupom que já existe.

### Casos de borda

- **Recarregar a página ou abrir outra aba:** o andamento fica no localStorage. O timer continua de onde parou e o cupom aparece sem consultar o banco.
- **Voltar depois ou usar outro aparelho:** ao enviar o mesmo celular, o app busca o cupom. Se ele ainda não existe, o timer continua pelo horário salvo no servidor.
- **Cadastrar duas vezes:** o Firestore recusa o lead duplicado, e a pessoa segue normalmente para a fila ou para o cupom.
- **Perder a conexão:** timeout de 10s com mensagem de erro e opção de tentar de novo. A geração do cupom faz 5 tentativas antes de mostrar o erro.

### Cuidados de UX

- **Feedback em cada estado:** "Enviando..." no botão, timer com barra de progresso, "Gerando seu cupom", mensagens de erro com "Tentar novamente", e "Copiado ✓" no botão de copiar.
- **Botão no header:** o header acompanha a rolagem e o botão leva até o formulário, então o cupom está sempre a um clique.
- **Celular primeiro:** no celular o layout é uma coluna só e vira duas colunas no desktop. Os campos usam `type="tel"` e `type="email"` para abrir o teclado certo, e `autocomplete` para o preenchimento automático.
- **Acessibilidade:** `aria-invalid` nos campos com erro, `role="alert"` nas mensagens, `role="timer"` e `progressbar` na fila.

### Escalabilidade e custo

- Cada pessoa grava só os próprios documentos; não existe documento compartilhado (contador ou lista da fila). Isso evita o limite de escrita por documento do Firestore e não cria gargalo no pico.
- A espera acontece no navegador, sem consultar o servidor durante os 2 minutos. O site é estático e servido por CDN pelo Firebase Hosting.
- **Custo por pessoa:** um funil completo grava cerca de 7 documentos: visita (1), lead e fila (2), cupom e código (2), copiar (1) e CTA (1). As leituras ficam por conta das validações das regras e do cadastro repetido. F5 e nova aba não consultam o banco.

**Limite do plano gratuito:** o gargalo é a cota de **20 mil escritas por dia**, que dá aproximadamente 2.800 funis completos. Por isso limitei os eventos aos 3 essenciais e conto o `page_view` uma vez por sessão. Quando a cota acaba, o cadastro mostra a mensagem de erro e os eventos são descartados sem afetar a página. Num pico real de Black Friday, o caminho é o plano Blaze (paga por uso, centavos de dólar por 100 mil operações), com alerta de orçamento.

### Limitações conhecidas

- **Celular sem verificação:** quem cadastrar vários números inventados consegue vários cupons. Isso seria resolvido com verificação por SMS (Firebase Auth) e App Check.
- **Leitura pelo ID:** `coupons` e `queue` podem ser lidos por quem souber o celular. Nenhum dado pessoal fica exposto, mas com autenticação a leitura ficaria restrita ao dono.
- **Bundle e testes:** o SDK do Firestore entra no bundle inicial; daria para carregá-lo sob demanda. As regras não têm testes automatizados; o próximo passo seria testá-las com o Firebase Emulator.

## Uso de IA

Usei o Claude Code como apoio no desenvolvimento. Os testes unitários e o README foram escritos com IA. Alguns comentarios tiveram o texto melhorado por IA.
