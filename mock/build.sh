set -e
cd /home/user/mk/web
{ echo "@import 'tailwindcss' source(none);"; echo "@import 'tw-animate-css';"; echo "@source '../components'; @source '../lib'; @source not '../components/admin';"; sed '1,2d' app/globals.css; } > mock/in.css
cat mock/tema.css > mock/t.css
node_modules/.bin/tailwindcss --help >/dev/null 2>&1 && TW=node_modules/.bin/tailwindcss || TW=/home/user/mk/t/node_modules/.bin/tailwindcss
$TW -i mock/in.css -o /tmp/tw.css
/home/user/mk/t/node_modules/.bin/esbuild mock/main.tsx --bundle --minify --format=esm --jsx=automatic --outfile=/tmp/app.js --alias:next/link=./mock/shim/link.tsx --alias:next/image=./mock/shim/image.tsx --alias:next/navigation=./mock/shim/nav.ts --define:process.env.NODE_ENV='"production"' --define:process.env={} --tsconfig=tsconfig.json --log-level=warning
for t in a b; do
 o=/home/user/mk/out/$t; cat /tmp/tw.css mock/t.css > $o/app.css; cp /tmp/app.js $o/app.js
 [ $t = a ] && N="Caligrafía" F=Bellefair-Regular C="#2b1711" || { N="Didona"; F=TenorSans-Regular; C="#062c3d"; }
 cat > $o/index.html <<H
<!DOCTYPE html>
<html lang="es" data-tema="$t">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Web Fran Momarch, versión $N</title>
<meta name="claude:search" content="Maqueta navegable de la portada de una web de fotografía y vídeo de bodas con la identidad $N. Incluye portada con vídeo, portfolio con filtros, proceso, servicios, precios, álbum, preguntas y contacto. El formulario no envía nada.">
<link rel="preload" href="./f/$F.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="./app.css">
<style>html,body{background:$C}</style>
</head>
<body class="font-sans antialiased">
<div id="app"></div>
<script type="module" src="./app.js"></script>
</body>
</html>
H
done; ls -la /home/user/mk/out/a
