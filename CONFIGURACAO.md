# Configuração das Variáveis de Ambiente

## Problema Resolvido

O erro "Supabase configuration missing" ocorria porque as variáveis de ambiente do Vite não estavam sendo carregadas corretamente.

## Solução Implementada

### 1. Módulo de Configuração Centralizado

Criado o arquivo `src/js/config.js` que:
- Centraliza o acesso às variáveis de ambiente
- Valida se todas as variáveis necessárias estão presentes
- Fornece mensagens de erro claras quando algo está faltando

### 2. Configuração do Vite

Atualizado `vite.config.js` para:
- Carregar explicitamente as variáveis de ambiente do arquivo `.env`
- Definir as variáveis em tempo de compilação usando `define`
- Especificar o diretório de variáveis de ambiente com `envDir`

### 3. Arquivos Atualizados

- `src/js/config.js` - Novo módulo de configuração
- `src/js/genesys-api.js` - Agora usa o módulo de configuração
- `src/js/pix-payment.js` - Agora usa o módulo de configuração
- `src/js/main.js` - Valida a configuração no início
- `vite.config.js` - Carrega variáveis de ambiente explicitamente

## Variáveis de Ambiente Necessárias

O arquivo `.env` deve conter:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
GENESYS_API_SECRET=sua-chave-genesys
```

## Importante

Após qualquer alteração no arquivo `.env`, você DEVE:

1. Parar o servidor de desenvolvimento (Ctrl+C)
2. Reiniciar com `npm run dev`

O Vite só carrega as variáveis de ambiente no momento da inicialização.

## Como Funciona

1. O Vite lê o arquivo `.env` na raiz do projeto
2. As variáveis que começam com `VITE_` são automaticamente disponibilizadas
3. O módulo `config.js` importa essas variáveis e as valida
4. Outros módulos importam de `config.js` em vez de usar `import.meta.env` diretamente
5. Se alguma variável estiver faltando, o console mostrará uma mensagem clara

## Verificando a Configuração

Abra o console do navegador e verifique se aparece a mensagem:

```
✅ Configuration loaded successfully
```

Se aparecer erros, verifique:
1. Se o arquivo `.env` existe na raiz do projeto
2. Se as variáveis estão escritas corretamente (com o prefixo `VITE_`)
3. Se o servidor foi reiniciado após criar/editar o `.env`
