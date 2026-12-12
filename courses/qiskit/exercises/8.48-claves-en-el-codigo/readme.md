# Claves escritas en el código

`con_claves(archivos)` recibe un diccionario de nombre a texto y devuelve los
nombres ordenados que contienen una clave escrita en el código, pero su patrón
solo reconoce `apikey` con comillas dobles. Corrígelo: debe reconocer también
`api_key` y `token`, con comillas simples o dobles, y valores de 20 caracteres o
más. Una clave leída del entorno o un valor corto no cuentan.
