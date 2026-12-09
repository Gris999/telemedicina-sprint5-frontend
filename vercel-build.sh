#!/bin/sh
# ng build termina de generar los archivos pero el proceso no se cierra en Vercel: se cierra al ver el resultado.
OUT=dist/frontend_Telemedicina/browser/index.html
rm -rf dist
NG_CLI_ANALYTICS=false CI=1 npx ng build --configuration production < /dev/null &
P=$!
while [ ! -f "$OUT" ]; do
  if ! kill -0 $P 2>/dev/null; then wait $P; exit $?; fi
  sleep 2
done
sleep 8
kill $P 2>/dev/null
exit 0
