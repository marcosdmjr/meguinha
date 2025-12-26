# Campanha de Doações - Landing Page

Landing page profissional para campanha de arrecadação com fluxo completo de doação via PIX.

## Tecnologias

- **HTML5** semântico
- **CSS3** moderno (Custom Properties, Grid, Flexbox)
- **JavaScript ES6+** vanilla (modular)
- **Vite 5+** como bundler

## Características

- Mobile-first absoluto (max-width: 420px)
- Sem frameworks frontend
- Código modular e organizado
- Todas as APIs mockadas (sem integrações reais)
- Fluxo completo de doação simulado

## Estrutura do Projeto

```
/public
  /images           # Imagens dos kits e posters
  /video            # Vídeo da campanha
  favicon.png

/src
  index.html        # HTML principal

  /css
    reset.css       # Reset CSS
    variables.css   # Variáveis CSS (cores, espaçamentos, etc)
    base.css        # Estilos base e layout
    components.css  # Componentes reutilizáveis
    sections.css    # Seções específicas da página

  /js
    main.js         # Ponto de entrada e orquestração
    video.js        # Controle do vídeo hero
    metrics.js      # Métricas dinâmicas (auto-incremento)
    donations.js    # Seleção de valores de doação
    form.js         # Formulário de dados + validação
    pix-mock.js     # Geração e controle de PIX (mock)
    tracking-mock.js # Eventos de tracking (mock)
    utils.js        # Utilitários e helpers
```

## Funcionalidades

### 1. Hero com Vídeo
- Autoplay muted
- Botão para ativar som
- Overlay com CTA

### 2. Métricas Dinâmicas
- Participantes (inicia em 15.986)
- Total arrecadado (R$ 531.130)
- Barra de progresso (27% de R$ 2.000.000)
- Auto-incremento a cada 5-15 segundos

### 3. Seleção de Doação
- Grid com 9 valores (R$ 20 até R$ 1.000)
- Valores < R$ 50: PIX direto
- Valores ≥ R$ 50: Exige formulário (frete R$ 20)

### 4. Recompensas
- Kit Apoiador (R$ 50+)
- Kit Premium (R$ 100+) - Mais popular

### 5. Formulário Condicional
- Exibido apenas para valores ≥ R$ 50
- Auto-preenchimento de endereço via CEP (mock)
- Máscaras de input (CEP, telefone)
- Validação completa
- Auto-scroll suave

### 6. Geração de PIX (Mock)
- Modal de loading (2-4s)
- QR Code (SVG placeholder)
- Código copia-e-cola
- Timer de 15 minutos
- Polling automático

### 7. Confirmação de Pagamento
- Simulação automática após ~30 segundos
- Atualiza métricas
- Modal de sucesso
- Eventos de tracking

### 8. FAQ
- Accordion com 4 perguntas
- Expansível/colapsável

## Como Usar

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Abre em `http://localhost:5173`

### Build

```bash
npm run build
```

Gera arquivos otimizados em `/dist`

### Preview

```bash
npm run preview
```

## Assets Necessários

Para uma experiência completa, adicione os seguintes arquivos reais:

### Vídeo
- `public/video/campaign.mp4`
- Formato: MP4 (H.264), 9:16 (vertical)
- Resolução: 1080x1920px
- Duração: 30-60s

### Imagens
- `public/images/kit-apoiador.jpg` (400x300px)
- `public/images/kit-premium.jpg` (400x300px)
- `public/images/video-poster.jpg` (1080x1920px)

### Favicon
- `public/favicon.png` (mínimo 192x192px)

## Mocks

Todas as integrações estão mockadas nesta versão:

- **PIX**: Geração de código e QR Code fake
- **Tracking**: Eventos simulados no console
- **ViaCEP**: Retorna endereços fixos baseados no CEP

## Próximos Passos

Para implementação real, integrar:

1. API de pagamento PIX (Duttyfy, PagSeguro, Mercado Pago, etc)
2. Tracking real (Google Analytics, Facebook Pixel, Xtracky)
3. API de CEP (ViaCEP)
4. Backend para persistência de dados
5. Sistema de envio de emails

## Diretrizes de Design

- **Cores**: Azul escuro institucional (#0f172a) + Laranja para CTAs (#f59e0b)
- **Tipografia**: System fonts (sem fontes externas)
- **Botões**: Altura mínima 48px (acessibilidade mobile)
- **Espaçamento**: Sistema baseado em 8px
- **Animações**: Transições suaves (150-350ms)

## Compatibilidade

- Chrome/Edge (últimas 2 versões)
- Firefox (últimas 2 versões)
- Safari (últimas 2 versões)
- Mobile iOS Safari
- Mobile Chrome Android

## Licença

Projeto de frontend apenas - sem licença específica.
