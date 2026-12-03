# Manual do Fígado Magro — Pronto para Produção

Site estático otimizado (HTML + CSS + JS + WebP) pronto para subir no seu domínio.

## Como subir no seu domínio

A pasta **`deploy/`** contém **apenas os arquivos finais necessários** (~1,6 MB no total), sem arquivos temporários nem imagens antigas não utilizadas:

- `index.html`
- `style.css`
- `script.js`
- `favicon.ico` e `favicon/`
- `images/` (apenas as 24 imagens `.webp` usadas na página)
- `.htaccess` (HTTPS automático, compressão GZIP e cache para Apache/cPanel/Hostinger)
- `robots.txt`

### Opção 1: Hostinger / cPanel / FTP (public_html)
1. Compacte o conteúdo **de dentro** da pasta `deploy/` em um `.zip` (ou envie os arquivos de `deploy/` diretamente via FTP/Gerenciador de Arquivos).
2. Coloque tudo dentro da pasta `public_html/` (ou na raiz do seu domínio/subdomínio).
3. Garanta que `index.html`, `style.css`, `script.js`, `favicon.ico`, `favicon/`, `images/`, `.htaccess` e `robots.txt` estejam na raiz do domínio.

### Opção 2: Cloudflare Pages / Netlify / Vercel
1. Faça upload da pasta **`deploy/`** (ex.: Netlify Drop ou `wrangler pages deploy deploy`).
2. Não precisa de etapa de build — o site é 100% estático.

### Opção 3: Embed em Elementor / WordPress
- Use o arquivo **`site-completo-figado.html`** (ele já traz CSS e JS inline, mantendo as referências para `images/` e `favicon/`).

## Integrações já configuradas
- **Meta Pixel**: `1015413920919405` (`PageView` automático + `InitiateCheckout` ao clicar no botão de compra).
- **Checkout Kirvano**: `https://pay.kirvano.com/d8f714ed-67f8-4c1e-9bb0-01eaa2f9366d` (com repasse automático de parâmetros UTM / `fbclid` / `src` da URL para o checkout).
