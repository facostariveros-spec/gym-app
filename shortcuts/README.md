# Apple Health y Rutina Gym

## Instalar la lectura corregida

1. Instala el atajo desde el enlace de iCloud que muestra la app. No abras el archivo `.shortcut` directamente desde GitHub Pages: Safari muestra ese archivo binario como texto.
2. Déjalo con el nombre exacto **Rutina Gym - Leer Salud v2**. La app abre ese nombre al sincronizar.
3. Desde la app, toca **Sincronizar con Apple Health** y autoriza la lectura de sueño y frecuencia cardíaca en reposo cuando iOS lo solicite.
4. Al regresar, la app muestra el sueño de las **últimas 24 horas**, incluidas las siestas. No es necesariamente el total de la última noche que muestra Salud.

El atajo anterior medía la distancia entre el inicio más antiguo y el final más reciente. Eso incluía las horas despierto entre una siesta y la noche siguiente. No es posible corregir ese dato escalar una vez recibido: es necesario actualizar el atajo.

## Cálculo y límites

El atajo pide las 60 muestras de sueño más recientes de los últimos 2 días (más de una noche, para incluir intervalos que cruzan el comienzo de la ventana). Por cada muestra arma una fila `inicio⇥final⇥fase` (fechas ISO 8601 con zona horaria) y envía las filas en `sleepSamplesTSV` con `schemaVersion: 2`. La app recorta a las últimas 24 horas, une intervalos dormidos superpuestos, omite tiempo en cama y resta períodos explícitamente despierto. No suma registros duplicados de diferentes dispositivos.

No reproduce la prioridad de fuentes configurada dentro de Salud: si dos fuentes discrepan, los intervalos despierto prevalecen. Los nombres de fase en español e inglés y los códigos HealthKit 0–5 están soportados. Una fase desconocida o una fecha inválida invalida el total, en vez de mostrar una suma parcial. Sin muestras se muestra «—», no cero horas. Los totales del atajo anterior y datos sincronizados hace 24 horas o más no se usan para calcular intensidad.

La app conserva el resumen local; no almacena la lista de intervalos en localStorage. El transporte es el envío directo al worker (ver abajo).

### Trampas de Atajos (verificadas en iPhone, diciembre 2026)

Cada una de estas hizo que el sueño llegara vacío sin ningún error:

- **El filtro de tipo no puede ir solo.** Con solo `Type is Sleep`, iOS ignora el tipo y devuelve **pasos**. Debe acompañarlo otro filtro (aquí, `Start Date is in the last 2 days`). El valor correcto es `Sleep`, no `Sleep Analysis`.
- **Sin límite, el atajo no termina**: recorre todo el historial. Con más de ~300 muestras, iOS bloquea el envío por "grandes cantidades de datos de Salud".
- **"Obtener detalles de muestra" sobre una lista devuelve vacío.** Dentro del bucle, cada muestra se toma con *Obtener elemento en el índice* `Repeat Index`, no con la variable *Elemento repetido*.
- **"Formatear fecha" necesita la fecha como texto** (`WFTextTokenString`), no como variable suelta; si no, devuelve vacío.
- **"Combinar texto" con los resultados del bucle devolvía vacío.** Las filas se acumulan con *Añadir a variable* (`FilasSueno`) y esa variable va directo en el diccionario.
- **Las referencias a salidas usan el nombre de la propiedad** (`Start Date`, `Value`), no `Output`.

`Leer-Salud-v2.plist` es el flujo editable. `Rutina Gym - Leer Salud v2.shortcut` está firmado mediante la herramienta oficial de Apple. Firma y pruebas automáticas no sustituyen la prueba en un iPhone con Salud: deben comprobarse los permisos, los nombres de fase y el retorno a Safari/PWA.

## Escritura

La app abre **Rutina Gym - Registrar Entrenamiento** para escribir entrenamientos mediante Atajos. El contrato de registro actual es `schemaVersion: 2` y envía `activeEnergyKcal` como entero, `energyUnit: "kcal"`, duración y fechas.

En el bloque **Registrar entrenamiento / Log Workout** de ese atajo, configura **Energía activa / Energy Burned** con la variable `CaloriasFinal` y selecciona explícitamente **kilocalorías (kcal)**. No uses kilojulios, megajulios, ni una división entre 1.000. La prueba de referencia es una sesión de 54 min con `activeEnergyKcal: 55`: Salud debe mostrar alrededor de **55 kcal**, nunca `0,05 kcal`.

El ajuste por frecuencia cardíaca es opcional y solo modifica la estimación dentro de un rango razonable; si no hay muestras válidas, el atajo conserva `activeEnergyKcal`. Para evitar duplicados al reintentar, corrige primero el atajo y luego registra solo una vez la sesión pendiente.

### Cardio aparte (diciembre 2026)

Las condiciones «Si … es» de **texto** generadas en la Mac llegan vacías al iPhone (iOS 26 descarta el valor). Por eso los atajos de cardio comparan **números**, con el mismo formato que las condiciones numéricas que ya funcionaban.

En el check-in se elige si hay cardio **al principio** o **al final**, el tipo (carrera en interior o al aire libre, elíptica, bicicleta estática o al aire libre, natación) y si se hace **con Apple Watch** o **sin reloj**. El cardio queda en la sesión (`session.cardio`) y viaja al respaldo del worker; nunca se suma a `durationMinutes` ni a `calories` de la rutina.

- **Con Apple Watch:** el reloj ya lo guarda en Salud, así que la app no lo reenvía. El botón abre **Rutina Gym - Iniciar Cardio** (`Iniciar-Cardio.plist`) con un número de entrada (1 carrera interior, 2 carrera exterior, 3 elíptica, 4 bici estática, 5 bici exterior, 6 natación); cada rama usa la acción `workout.start` con objetivo libre. El tipo se guarda como `workoutName: {Identifier: <HKWorkoutActivityType>, IsIndoor, Metadata}` (carrera 37, bici 13, elíptica 16, natación 46 en aguas abiertas, copiado del iPhone). «Terminar en el reloj» abre **Rutina Gym - Terminar Cardio** (`Terminar-Cardio.plist`, acción `workout.end`).
- **Sin reloj:** se escriben los minutos; las kcal se calculan con MET × 3,5 × peso / 200 × minutos (MET en `cardio.js`). Al registrar en Salud, la app añade `cardioActivityCode` (1 `Running`, 2 `Elliptical`, 3 `Cycling`, 4 `Swimming`; `cardioActivityType` solo como referencia), `cardioMinutes` y `cardioKcal`, y **Registrar-Entrenamiento.plist** registra un segundo entrenamiento de ese tipo, que empieza `cardioMinutes` antes de ahora. Si esas claves no vienen, el atajo se comporta como antes.

## Verificación

Ejecutar desde la raíz del proyecto:

```sh
node --test tests/*.test.js
```

Incluye siestas separadas de la noche, duplicados, despertares, límites de ventana, zonas horarias, ausencia de muestras, entrada inválida, migración del contrato antiguo, callback, persistencia y selección de pelota de yoga.

## Envío directo a la nube (obligatorio con la app instalada)

En iOS, el regreso `x-success` de Atajos abre Safari, no la app de la pantalla de inicio. Safari no comparte `localStorage` con la PWA (no tiene el token), así que **el callback nunca entrega los datos a la app instalada**. El único camino fiable es que el atajo los envíe al worker.

Si la nube está conectada en el tab **Nube**, la app le pasa al atajo **Rutina Gym - Leer Salud v2** este texto como entrada:

```json
{ "schemaVersion": 1, "endpoint": "https://gym-app.facostariveros.workers.dev/api/health", "token": "…" }
```

`Leer-Salud-v2.plist` ya incluye, antes de devolver el resultado: **Si** *Entrada del atajo* tiene algún valor → **Obtener diccionario** → `endpoint` y `token` → **Obtener contenido de URL** (POST, `Authorization: Bearer <token>`, `Content-Type: application/json`, cuerpo = el mismo JSON que devuelve). Sin entrada, se salta el envío.

`Rutina Gym - Leer Salud v2.shortcut` es esa versión firmada (`shortcuts sign --mode anyone`). Para instalarla: borra el atajo anterior con el mismo nombre y pásala al iPhone por AirDrop (abrirla en la Mac también funciona, pero iCloud puede tardar). El campo `shortcutBuild` del JSON dice qué versión corrió. Al volver a la app, esta lee `/api/health/latest` y usa la lectura más reciente. El token nunca se guarda dentro del atajo ni en este repositorio.
