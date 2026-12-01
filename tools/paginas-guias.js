/* Guías de CalculaNominas.es:
   /guias/                              índice
   /guias/como-leer-una-nomina/         nómina explicada línea a línea con un ejemplo
   /guias/salario-minimo-2027-irpf/     SMI 2027 y nueva deducción del IRPF (RDL 38/2026)
   /guias/finiquito-e-indemnizacion/    diferencias y ejemplo de cálculo
   /guias/modelo-145/                   cómo cambiar la retención de IRPF
   Las cifras de los ejemplos se calculan con los mismos módulos que las calculadoras. */
"use strict";
const SN = require("../calc.js");
const FQ = require("../finiquito/finiquito.js");
const T = require("./plantilla.js");
const { num, eur, eur2, pct, ANIO } = T;

const base = (extra) => Object.assign({ pagas: 14, hijos: 0, situacion: 3, edad: 30 }, extra || {});
const calc = (bruto, extra) => SN.calcular(Object.assign(base(extra), { bruto }));

// Deducción por rendimientos del trabajo de 2027 (disp. adic. 61.ª LIRPF, redacción del RDL 38/2026)
const SMI_2027_MES = 1286, SMI_2027_ANUAL = 18004, LIMITE_DED_2027 = 23171.89, DED_2027 = 1033.58;
const SMI_2026_ANUAL = 17094;
function deduccion2027(bruto) {
  if (bruto >= LIMITE_DED_2027) return 0;
  if (bruto <= SMI_2027_ANUAL) return DED_2027;
  return Math.max(0, DED_2027 - 0.2 * (bruto - SMI_2027_ANUAL));
}

const FUENTE_RDL38 = ["BOE: Real Decreto-ley 38/2026 (deducción del IRPF para que no tribute el SMI de 2027)", "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24120"];
const FUENTE_SMI27 = ["BOE: Real Decreto 1013/2026 (salario mínimo interprofesional para 2027)", "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24189"];
const FUENTE_145 = ["Agencia Tributaria: modelo 145, comunicación de datos al pagador", "https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GF01.shtml"];

function fuentesExtra(lista) {
  return `<section class="sources" id="fuentes">
      <h2>Fuentes oficiales</h2>
      <ul>
${lista.map(([t, u]) => `        <li><a href="${u}" rel="nofollow noopener" target="_blank">${t}</a></li>`).join("\n")}
      </ul>
      <p class="note">Revisamos la normativa cada semana. Última actualización: ${T.ACTUALIZADO}. <a href="/como-calculamos/">Cómo hacemos los cálculos</a>.</p>
    </section>`;
}
const F = (k) => T.FUENTES[k];

// ---------- Guías ----------
const GUIAS = [];

// 1. Cómo leer una nómina
GUIAS.push({
  slug: "como-leer-una-nomina",
  titulo: `Cómo leer una nómina en ${ANIO}: guía con un ejemplo línea a línea`,
  corto: "Cómo leer una nómina",
  desc: `Qué significa cada línea de tu nómina: devengos, deducciones, bases de cotización, IRPF y líquido a percibir. Con un ejemplo real de 24.000 € brutos explicado paso a paso.`,
  resumen: "Devengos, deducciones, bases de cotización e IRPF explicados con una nómina de ejemplo.",
  cuerpo() {
    const b = 24000, r = calc(b), mes = b / 14, baseCot = b / 12;
    const cc = baseCot * 0.047, mei = baseCot * 0.0015, des = baseCot * 0.0155, fp = baseCot * 0.001;
    const ssMes = cc + mei + des + fp, irpfMes = mes * r.tipoIrpf / 100;
    const salarioBase = Math.round(mes * 0.85 * 100) / 100, plus = Math.round((mes - salarioBase) * 100) / 100;
    const liquido = mes - ssMes - irpfMes;
    const preguntas = [
      ["¿Qué es el líquido a percibir de la nómina?", "Es lo que te llega a la cuenta: el total de devengos menos el total de deducciones (cotizaciones del trabajador y retención de IRPF). Es lo que solemos llamar sueldo neto."],
      ["¿Por qué la base de cotización es mayor que mi sueldo del mes?", "Porque si cobras en 14 pagas, la base de cotización incluye la parte proporcional de las dos pagas extra. Así cotizas por las pagas extra a lo largo del año y en la paga extra no te descuentan Seguridad Social."],
      ["¿Qué es el MEI que aparece en la nómina?", `Es el Mecanismo de Equidad Intergeneracional, una cotización que va a la hucha de las pensiones. En ${ANIO} el trabajador paga el 0,15 % de su base y la empresa el 0,75 %. En 2027 sube al 1 % en total.`],
      ["¿Cuánto paga la empresa a la Seguridad Social por mí?", "Bastante más que tú: en un contrato indefinido, alrededor del 30,65 % de tu base de cotización, más la tarifa de accidentes de trabajo, que depende de la actividad (un 1 % en trabajo de oficina). Esa parte no se descuenta de tu sueldo, pero suele figurar al pie de la nómina."]
    ];
    const html = `
    <p>Una nómina tiene siempre las mismas partes, aunque cada empresa use un diseño distinto: <strong>la cabecera</strong> con tus datos y los de la empresa, <strong>los devengos</strong> (lo que ganas), <strong>las deducciones</strong> (lo que se resta), el <strong>líquido a percibir</strong> y, al pie, <strong>las bases de cotización</strong>. Vamos a recorrerla con un ejemplo: una persona soltera, sin hijos, con contrato indefinido y un sueldo de <strong>${num(b)} € brutos al año en 14 pagas</strong>.</p>

    <h2>1. La cabecera</h2>
    <p>Arriba aparecen el nombre y el CIF de la empresa, su código de cuenta de cotización, tu nombre, tu DNI, tu número de afiliación a la Seguridad Social, tu <strong>categoría o grupo profesional</strong>, tu antigüedad y el <strong>periodo de liquidación</strong> (normalmente del día 1 al 30 o 31 del mes). Merece la pena comprobar la categoría: de ella depende el salario mínimo que marca tu convenio colectivo.</p>

    <h2>2. Devengos: lo que ganas</h2>
    <p>Se dividen en <strong>percepciones salariales</strong> (salario base, complementos de antigüedad, nocturnidad, plus de convenio, horas extra, pagas extra prorrateadas…) y <strong>percepciones no salariales</strong> (dietas, plus de transporte, indemnizaciones), que tienen otro tratamiento fiscal y de cotización. En nuestro ejemplo, el sueldo mensual de ${eur2(mes)} (${num(b)} ÷ 14) podría repartirse así:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Concepto</th><th>Importe</th></tr>
      <tr><td>Salario base</td><td>${eur2(salarioBase)}</td></tr>
      <tr><td>Plus de convenio</td><td>${eur2(plus)}</td></tr>
      <tr><td><strong>Total devengado</strong></td><td><strong>${eur2(mes)}</strong></td></tr>
    </table></div>
    <p>El reparto entre salario base y pluses varía en cada convenio; lo que importa para el neto es el total.</p>

    <h2>3. Deducciones: lo que se resta</h2>
    <p>Aquí están las <strong>cotizaciones del trabajador a la Seguridad Social</strong> y la <strong>retención de IRPF</strong>. Las cotizaciones no se calculan sobre lo que cobras ese mes, sino sobre la <strong>base de cotización</strong>, que incluye la parte proporcional de las pagas extra: ${num(b)} ÷ 12 = <strong>${eur2(baseCot)}</strong>.</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Deducción</th><th>Tipo</th><th>Base</th><th>Importe</th></tr>
      <tr><td>Contingencias comunes</td><td>4,70 %</td><td>${eur2(baseCot)}</td><td>${eur2(cc)}</td></tr>
      <tr><td>MEI (Mecanismo de Equidad Intergeneracional)</td><td>0,15 %</td><td>${eur2(baseCot)}</td><td>${eur2(mei)}</td></tr>
      <tr><td>Desempleo</td><td>1,55 %</td><td>${eur2(baseCot)}</td><td>${eur2(des)}</td></tr>
      <tr><td>Formación profesional</td><td>0,10 %</td><td>${eur2(baseCot)}</td><td>${eur2(fp)}</td></tr>
      <tr><td>Retención de IRPF</td><td>${pct(r.tipoIrpf)}</td><td>${eur2(mes)}</td><td>${eur2(irpfMes)}</td></tr>
      <tr><td><strong>Total a deducir</strong></td><td></td><td></td><td><strong>${eur2(ssMes + irpfMes)}</strong></td></tr>
    </table></div>
    <p>Fíjate en dos detalles. El primero: la <strong>retención de IRPF se aplica sobre lo devengado</strong> (${eur2(mes)}), no sobre la base de cotización. El segundo: el porcentaje de IRPF (${pct(r.tipoIrpf)}) no sale de una tabla fija, sino de un cálculo sobre tu sueldo anual y tu situación familiar que la empresa hace con el <a href="/guias/modelo-145/">modelo 145</a>. En un contrato temporal el desempleo es del 1,60 % en lugar del 1,55 %.</p>

    <h2>4. Líquido a percibir</h2>
    <p>Es la resta de las dos partes anteriores: ${eur2(mes)} − ${eur2(ssMes + irpfMes)} = <strong>${eur2(liquido)}</strong>. Es lo que llega a tu cuenta y coincide con lo que da nuestra <a href="/?bruto=${b}">calculadora de sueldo neto con ${num(b)} €</a>. En junio o julio y en diciembre cobrarás además una paga extra de ${eur2(r.pagaExtra)} netos: en ella solo se descuenta el IRPF, porque su cotización ya se ha repartido entre las doce nóminas del año.</p>

    <h2>5. Bases de cotización y aportación de la empresa</h2>
    <p>Al pie de la nómina hay un cuadro con la <strong>base de contingencias comunes</strong> (la que cuenta para bajas por enfermedad y jubilación), la <strong>base de contingencias profesionales</strong> (accidentes de trabajo, desempleo y formación; incluye horas extra) y la <strong>base sujeta a retención de IRPF</strong>. Guarda estas cifras: con ellas se calcula lo que cobrarías de <a href="/paro/">paro</a> o en una <a href="/baja-medica/">baja médica</a>.</p>
    <p>En ese cuadro también aparece lo que paga la empresa, que no se descuenta de tu sueldo: en un contrato indefinido, el 23,60 % por contingencias comunes, el 0,75 % de MEI, el 5,50 % de desempleo, el 0,20 % de FOGASA y el 0,60 % de formación, más la tarifa de accidentes de trabajo (un 1 % en trabajo de oficina). En el ejemplo, unos <strong>${eur(baseCot * 0.3165)} al mes</strong> sobre la base de ${eur2(baseCot)}.</p>

    <h2>Errores frecuentes que conviene revisar</h2>
    <ul>
      <li><strong>Categoría profesional equivocada:</strong> puede hacer que cobres menos de lo que marca tu convenio.</li>
      <li><strong>IRPF demasiado bajo o alto:</strong> si no has comunicado tus hijos o un cambio de situación, la retención no se ajusta. Lo explicamos en la <a href="/guias/modelo-145/">guía del modelo 145</a>.</li>
      <li><strong>Horas extra sin cotizar:</strong> deben aparecer en devengos y sumarse a la base de contingencias profesionales.</li>
      <li><strong>Base de cotización inferior a lo cobrado:</strong> si la base que figura es menor que tu sueldo con prorrata de pagas, cotizas de menos y eso afecta a tu paro y tu pensión.</li>
    </ul>`;
    return { html, preguntas, fuentes: [F("aeat"), F("ss"), F("et")] };
  }
});

// 2. Salario mínimo 2027 e IRPF
GUIAS.push({
  slug: "salario-minimo-2027-irpf",
  titulo: "Salario mínimo 2027: 1.286 € al mes y sin retención de IRPF",
  corto: "Salario mínimo 2027 e IRPF",
  desc: "El SMI de 2027 sube a 1.286 € al mes (18.004 € al año) y deja de tener retención de IRPF por una nueva deducción de hasta 1.033,58 €. Qué cambia, a quién afecta y cuánto bajará tu retención.",
  resumen: "Qué cambia en enero: SMI de 1.286 €, la nueva deducción del IRPF y a quién beneficia.",
  cuerpo() {
    const filas = [SMI_2027_ANUAL, 19000, 20000, 21000, 22000, 23000, 24000].map((b) => {
      const r = calc(b), d = deduccion2027(b);
      const cuota27 = r.exento ? 0 : Math.max(0, r.cuota - d);
      const tipo27 = Math.floor(cuota27 / b * 10000 + 1e-9) / 100;
      return `      <tr><td>${eur(b)}</td><td>${r.exento ? "0,00 %" : pct(r.tipoIrpf)}</td><td>${eur2(d)}</td><td><strong>${pct(tipo27)}</strong></td><td>${eur(b * (r.tipoIrpf - tipo27) / 100)}</td></tr>`;
    }).join("\n");
    const r20 = calc(20000), d20 = deduccion2027(20000);
    const preguntas = [
      ["¿Cuánto es el salario mínimo en 2027?", `1.286 € brutos al mes en 14 pagas, es decir, 18.004 € al año, o 42,87 € al día. Lo fija el Real Decreto 1013/2026 y se aplica desde el 1 de enero de 2027. En 2026 era de 1.221 € al mes (17.094 € al año).`],
      ["¿Quien cobra el salario mínimo paga IRPF en 2027?", "No. El Real Decreto-ley 38/2026 sube la deducción por rendimientos del trabajo a 1.033,58 € para quien cobre hasta 18.004 € al año, y obliga a restarla también en la retención de la nómina. Con el salario mínimo la retención queda en cero y no hace falta esperar a la declaración de la renta."],
      ["¿Hasta qué sueldo se aplica la nueva deducción?", "Hasta 23.171,89 € brutos al año de salario. Entre 18.004 € y ese límite la deducción baja 20 céntimos por cada euro que superes los 18.004 €, para que una subida de sueldo nunca te haga cobrar menos neto."],
      ["¿Cuándo lo notaré en la nómina?", "En la primera nómina de 2027. La empresa tiene que aplicar la nueva minoración de la cuota de retención desde el 1 de enero; no tienes que pedir nada ni presentar un nuevo modelo 145."],
      ["¿La calculadora de sueldo neto ya lo tiene en cuenta?", `Todavía no: la calculadora usa las tablas de ${ANIO}. La actualizaremos en cuanto la Agencia Tributaria publique el algoritmo de retenciones de 2027 y se apruebe la orden de cotización de 2027.`]
    ];
    const html = `
    <p>El 1 de enero de 2027 llegan dos cambios que afectan a millones de nóminas: <strong>sube el salario mínimo interprofesional (SMI)</strong> y entra en vigor una <strong>nueva deducción del IRPF</strong> para que quien lo cobre no pague impuestos ni tenga retención. Te explicamos los dos, con las cifras exactas publicadas en el BOE.</p>

    <h2>El salario mínimo de 2027</h2>
    <div class="scroll"><table class="tabla">
      <tr><th></th><th>2026</th><th>2027</th></tr>
      <tr><td>Al mes (14 pagas)</td><td>1.221 €</td><td><strong>1.286 €</strong></td></tr>
      <tr><td>Al año</td><td>17.094 €</td><td><strong>18.004 €</strong></td></tr>
      <tr><td>Al día</td><td>40,70 €</td><td><strong>42,87 €</strong></td></tr>
    </table></div>
    <p>La subida es de 65 € al mes (un 5,3 %). La aprobó el <strong>Real Decreto 1013/2026, de 18 de noviembre</strong>, publicado en el BOE el 19 de noviembre de 2026. Son cantidades brutas por jornada completa: con jornada parcial se cobra la parte proporcional. Si cobras en 12 pagas, el mínimo es de 1.500,33 € al mes (18.004 ÷ 12).</p>

    <h2>La nueva deducción del IRPF</h2>
    <p>El <strong>Real Decreto-ley 38/2026, de 17 de noviembre</strong> (BOE del 18 de noviembre), modifica la deducción por obtención de rendimientos del trabajo con efectos desde el 1 de enero de 2027:</p>
    <ul>
      <li>Con un salario de <strong>hasta 18.004 € al año</strong>, la deducción es de <strong>1.033,58 €</strong>.</li>
      <li>Entre <strong>18.004 € y 23.171,89 €</strong>, la deducción es 1.033,58 € menos el 20 % de lo que supere los 18.004 €. Por ejemplo, con 20.000 €: 1.033,58 − 0,2 × 1.996 = <strong>${eur2(d20)}</strong>.</li>
      <li>Por encima de <strong>23.171,89 €</strong> no hay deducción.</li>
    </ul>
    <p>Hay dos requisitos: que el salario venga de una relación laboral o estatutaria (no vale para autónomos ni para pensiones) y que no tengas otras rentas no exentas de más de 6.500 € al año. Además, la deducción no puede superar la parte de la cuota del IRPF que corresponde a tu sueldo: si no pagabas impuestos, no te devuelven nada.</p>

    <h2>Lo más importante: se aplica en la nómina</h2>
    <p>El mismo decreto cambia el artículo 85 del Reglamento del IRPF para que la empresa <strong>reste la deducción de la cuota de retención</strong> de cada nómina. Hasta ahora, una persona con el salario mínimo podía tener una pequeña retención y recuperarla en la declaración de la renta; desde enero de 2027 la retención queda directamente en cero.</p>

    <h2>¿Cuánto bajará tu retención?</h2>
    <p>Esta tabla es una <strong>estimación</strong>: parte de las tablas de retención de ${ANIO} (persona soltera, sin hijos, contrato indefinido, 14 pagas) y les aplica la nueva minoración. La cifra definitiva dependerá del algoritmo de retenciones de 2027 que publique la Agencia Tributaria.</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Salario bruto anual</th><th>Retención con las reglas de ${ANIO}</th><th>Deducción 2027</th><th>Retención estimada 2027</th><th>Ahorro al año</th></tr>
${filas}
    </table></div>
    <p>Como ves, el efecto se nota sobre todo entre 18.000 y 22.000 €. Con ${num(20000)} € brutos, por ejemplo, la retención pasaría del ${pct(r20.tipoIrpf)} a alrededor del ${pct(Math.floor(Math.max(0, r20.cuota - d20) / 20000 * 10000 + 1e-9) / 100)}: unos ${eur(Math.min(r20.cuota, d20))} más netos al año en la nómina.</p>

    <h2>Qué no cambia</h2>
    <p>Las cotizaciones a la Seguridad Social no dependen de esta medida. En 2027 el MEI sube al 1 % (la parte del trabajador pasa del 0,15 % al 0,17 %, según el calendario ya fijado en la ley), pero la orden de cotización de 2027 con la base máxima todavía no se ha publicado. Tampoco cambian la escala general del IRPF ni los tipos de los demás tramos de renta.</p>
    <p>El real decreto-ley ya está en vigor, pero tiene que ser convalidado por el Congreso (o por la Diputación Permanente) en los 30 días siguientes a su publicación. Si cambiara algo, actualizaremos esta guía.</p>

    <h2>Calcula tu caso</h2>
    <p>Mientras se publican las tablas de 2027, puedes ver tu sueldo neto actual con la <a href="/">calculadora de sueldo neto</a> o consultar la <a href="/sueldo-neto/">tabla de sueldos netos</a>, que ya incluye una estimación para 2027 en cada cifra hasta 23.000 €.</p>`;
    return { html, preguntas, fuentes: [FUENTE_SMI27, FUENTE_RDL38, F("aeat")] };
  }
});

// 3. Finiquito e indemnización
GUIAS.push({
  slug: "finiquito-e-indemnizacion",
  titulo: "Finiquito e indemnización: en qué se diferencian y cómo se calculan",
  corto: "Finiquito e indemnización",
  desc: "El finiquito se cobra siempre; la indemnización, solo en algunos despidos y fines de contrato. Qué incluye cada uno, cuántos días por año corresponden y un ejemplo calculado paso a paso.",
  resumen: "Qué incluye cada uno, cuándo se cobra la indemnización y un ejemplo con cifras.",
  cuerpo() {
    const o = { inicio: "2023-03-01", fin: `${ANIO}-11-30`, bruto: 24000, pagas: 14, vacAnuales: 30, vacDisfrutadas: 18, mesCobrado: false };
    const imp = FQ.calcular(Object.assign({}, o, { tipo: "improcedente" }));
    const obj = FQ.calcular(Object.assign({}, o, { tipo: "objetivo" }));
    const vol = FQ.calcular(Object.assign({}, o, { tipo: "voluntaria" }));
    const diario = 24000 / 365;
    const preguntas = [
      ["¿Qué diferencia hay entre finiquito e indemnización?", "El finiquito es lo que la empresa te debe por el trabajo ya hecho (días del último mes, vacaciones no disfrutadas y parte de las pagas extra) y se cobra siempre que termina el contrato. La indemnización es una compensación por perder el empleo y solo se cobra en algunos casos: despido improcedente, despido objetivo o fin de un contrato temporal."],
      ["¿Si me voy voluntariamente cobro finiquito?", "Sí. Al dimitir cobras el finiquito, pero no indemnización. Si no avisas con la antelación que marca tu convenio (normalmente 15 días), la empresa puede descontarte los días de preaviso que falten."],
      ["¿Cuántos días de indemnización corresponden por año?", "33 días por año trabajado en el despido improcedente (con un máximo de 24 mensualidades, y 45 días por año para el tiempo anterior al 12 de febrero de 2012), 20 días por año en el despido objetivo (máximo 12 mensualidades) y 12 días por año al terminar un contrato temporal."],
      ["¿El finiquito y la indemnización pagan IRPF?", "El finiquito sí, como cualquier nómina. La indemnización por despido está exenta hasta la cuantía obligatoria que marca el Estatuto de los Trabajadores, con un límite de 180.000 €. Lo que pactes por encima de esa cuantía tributa."],
      ["¿Tengo que firmar el finiquito?", "No estás obligado a firmar si no estás de acuerdo. Puedes firmar añadiendo «no conforme» o pedir que esté presente un representante de los trabajadores. Firmar el recibo no te impide reclamar después las cantidades que falten."]
    ];
    const html = `
    <p>Cuando termina un contrato es habitual mezclar dos conceptos que no tienen nada que ver: el <strong>finiquito</strong>, que se cobra siempre, y la <strong>indemnización</strong>, que solo se cobra en algunos casos. Aquí tienes las diferencias y un ejemplo calculado con nuestra <a href="/finiquito/">calculadora de finiquito</a>.</p>

    <h2>El finiquito: lo que ya te has ganado</h2>
    <p>El finiquito es la liquidación de lo que la empresa te debe por el trabajo hecho hasta el último día. Se cobra <strong>en cualquier caso</strong>: si te despiden, si dimites, si termina tu contrato o si no superas el periodo de prueba. Incluye:</p>
    <ul>
      <li><strong>Los días trabajados del último mes</strong> que aún no se han pagado.</li>
      <li><strong>Las vacaciones generadas y no disfrutadas</strong>. Se generan unos 2,5 días por mes trabajado (30 días naturales al año como mínimo).</li>
      <li><strong>La parte proporcional de las pagas extra</strong> que llevas generadas, si no las tienes prorrateadas.</li>
      <li>Otros conceptos pendientes: horas extra, comisiones, pluses…</li>
    </ul>

    <h2>La indemnización: una compensación por perder el empleo</h2>
    <p>La indemnización solo existe cuando el Estatuto de los Trabajadores la prevé:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Motivo</th><th>Días por año</th><th>Máximo</th></tr>
      <tr><td>Despido improcedente</td><td>33 (45 antes del 12/02/2012)</td><td>24 mensualidades</td></tr>
      <tr><td>Despido objetivo (económico, técnico…)</td><td>20</td><td>12 mensualidades</td></tr>
      <tr><td>Fin de contrato temporal</td><td>12</td><td>—</td></tr>
      <tr><td>Baja voluntaria, despido disciplinario procedente o no superar el periodo de prueba</td><td>0</td><td>—</td></tr>
    </table></div>
    <p>Se calcula con el <strong>salario diario con las pagas extra incluidas</strong> (sueldo bruto anual ÷ 365) y los años trabajados se prorratean por meses: un año y cuatro meses cuentan como 1,33 años.</p>

    <h2>Ejemplo completo</h2>
    <p>Una persona que entró el 1 de marzo de 2023 y sale el 30 de noviembre de ${ANIO}, con un sueldo de 24.000 € brutos al año en 14 pagas, que lleva 18 días de vacaciones disfrutados este año y no ha cobrado la nómina de noviembre.</p>
    <h3>Finiquito</h3>
    <div class="scroll"><table class="tabla">
      <tr><th>Concepto</th><th>Importe bruto</th></tr>
      <tr><td>Salario de noviembre (${imp.diasMes} días)</td><td>${eur2(imp.salarioMes)}</td></tr>
      <tr><td>Vacaciones pendientes (${num(imp.vacPendientes)} días de ${num(imp.vacGeneradas)} generados)</td><td>${eur2(imp.vacaciones)}</td></tr>
      <tr><td>Parte de la paga de Navidad (${imp.diasNav} días)</td><td>${eur2(imp.extraNavidad)}</td></tr>
      <tr><td>Parte de la paga de verano (${imp.diasVer} días)</td><td>${eur2(imp.extraVerano)}</td></tr>
      <tr><td><strong>Total finiquito</strong></td><td><strong>${eur2(imp.finiquito)}</strong></td></tr>
    </table></div>
    <h3>Indemnización según el motivo</h3>
    <p>Lleva ${imp.meses} meses trabajados (${String(Math.round(imp.meses / 12 * 100) / 100).replace(".", ",")} años) y su salario diario para la indemnización es de ${eur2(diario)}:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Motivo</th><th>Días de indemnización</th><th>Indemnización</th><th>Total a cobrar</th></tr>
      <tr><td>Despido improcedente</td><td>${String(imp.diasIndem).replace(".", ",")}</td><td>${eur2(imp.indemnizacion)}</td><td><strong>${eur2(imp.total)}</strong></td></tr>
      <tr><td>Despido objetivo</td><td>${String(obj.diasIndem).replace(".", ",")}</td><td>${eur2(obj.indemnizacion)}</td><td><strong>${eur2(obj.total)}</strong></td></tr>
      <tr><td>Baja voluntaria</td><td>0</td><td>0,00 €</td><td><strong>${eur2(vol.total)}</strong></td></tr>
    </table></div>
    <p>En el despido objetivo, si la empresa no da los 15 días de preaviso, debe pagarlos aparte. En la baja voluntaria, si eres tú quien no avisa, te los pueden descontar.</p>

    <h2>Impuestos</h2>
    <p>El finiquito tributa en el IRPF como cualquier nómina, así que tendrá retención. La indemnización por despido está <strong>exenta</strong> hasta la cuantía obligatoria que marca la ley (con un límite de 180.000 €); lo que pactes por encima sí tributa.</p>

    <h2>Después: el paro</h2>
    <p>Si te despiden o termina tu contrato, puedes pedir la prestación por desempleo en los 15 días hábiles siguientes. Si dimites, no. Calcula cuánto te correspondería con la <a href="/paro/">calculadora de paro</a>.</p>`;
    return { html, preguntas, fuentes: [F("et"), F("sepe")] };
  }
});

// 4. Modelo 145
GUIAS.push({
  slug: "modelo-145",
  titulo: "Modelo 145: cómo cambiar tu retención de IRPF en la nómina",
  corto: "Modelo 145 y retención de IRPF",
  desc: "Qué es el modelo 145, cuándo hay que entregarlo, cómo afectan los hijos, la pensión compensatoria o la hipoteca anterior a 2013, y cómo pedir que te retengan más IRPF. Con ejemplos.",
  resumen: "Qué datos cambian tu retención de IRPF, cuándo comunicarlos y cómo pedir una retención mayor.",
  cuerpo() {
    const b = 30000, r0 = calc(b), r1 = calc(b, { hijos: 1 }), r2h = calc(b, { hijos: 2 }), r1m = calc(b, { hijos: 1, hijosMenores3: 1 });
    const rMedio = calc(b, { hijos: 1, hijosPorEntero: false });
    const preguntas = [
      ["¿Es obligatorio entregar el modelo 145?", "No es obligatorio, pero si no lo entregas la empresa calcula la retención como si no tuvieras hijos ni otras circunstancias, y probablemente te retendrá más de lo necesario. Lo recuperarías en la declaración de la renta."],
      ["¿Dónde se entrega el modelo 145?", "A la empresa (al departamento de personal o a la gestoría), no a Hacienda. La empresa lo guarda y lo usa para calcular el porcentaje de retención."],
      ["¿Cuánto tarda en aplicarse un cambio?", "Si lo entregas al menos cinco días antes de que se cierre la nómina, se aplica en esa misma nómina; si no, en la siguiente."],
      ["¿Puedo pedir que me retengan más IRPF?", "Sí. En el apartado 5 del modelo puedes indicar un porcentaje de retención mayor que el que te corresponde. Es útil si tienes dos pagadores o rentas de alquiler y quieres evitar pagar mucho en la declaración. Para volver al porcentaje normal tendrás que entregar otro modelo."],
      ["¿Puedo pedir que me retengan menos?", "No. No puedes solicitar una retención inferior a la que resulta del cálculo; solo puedes comunicar los datos que la reducen (hijos, discapacidad, pensiones compensatorias…)."]
    ];
    const html = `
    <p>El porcentaje de IRPF de tu nómina no es fijo: la empresa lo calcula con tu sueldo anual y con los datos personales que le comunicas en el <strong>modelo 145</strong>. Si esos datos están desactualizados, puedes estar pagando de más cada mes (y recuperarlo un año después en la renta) o de menos (y llevarte un susto en la declaración).</p>

    <h2>Qué datos se comunican</h2>
    <ul>
      <li><strong>Situación familiar:</strong> soltero, viudo, divorciado o separado con hijos a cargo en exclusiva; casado con cónyuge sin rentas superiores a 1.500 €; u otra situación.</li>
      <li><strong>Discapacidad</strong> del trabajador y si necesita ayuda de terceras personas o tiene movilidad reducida.</li>
      <li><strong>Movilidad geográfica:</strong> si aceptaste un trabajo que te obligó a cambiar de municipio.</li>
      <li><strong>Hijos y descendientes</strong> menores de 25 años (o con discapacidad) que convivan contigo, indicando los menores de 3 años y si los tienes en exclusiva o compartidos.</li>
      <li><strong>Ascendientes</strong> mayores de 65 años (o con discapacidad) que convivan contigo y no tengan rentas superiores a 8.000 €.</li>
      <li><strong>Pensión compensatoria</strong> al cónyuge o <strong>anualidades por alimentos</strong> a los hijos fijadas por un juez.</li>
      <li><strong>Préstamo para vivienda habitual</strong> anterior al 1 de enero de 2013 por el que tengas derecho a deducción.</li>
    </ul>

    <h2>Cuánto cambia la retención: un ejemplo</h2>
    <p>Con un sueldo de <strong>${num(b)} € brutos al año</strong> en 14 pagas y contrato indefinido, así cambia la retención según los hijos que comuniques:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Datos comunicados</th><th>Retención</th><th>IRPF al año</th><th>Neto al mes (14 pagas)</th></tr>
      <tr><td>Sin hijos</td><td>${pct(r0.tipoIrpf)}</td><td>${eur(r0.irpfAnual)}</td><td>${eur(r0.netoMensual)}</td></tr>
      <tr><td>1 hijo (compartido con el otro progenitor)</td><td>${pct(rMedio.tipoIrpf)}</td><td>${eur(rMedio.irpfAnual)}</td><td>${eur(rMedio.netoMensual)}</td></tr>
      <tr><td>1 hijo en exclusiva</td><td>${pct(r1.tipoIrpf)}</td><td>${eur(r1.irpfAnual)}</td><td>${eur(r1.netoMensual)}</td></tr>
      <tr><td>1 hijo menor de 3 años</td><td>${pct(r1m.tipoIrpf)}</td><td>${eur(r1m.irpfAnual)}</td><td>${eur(r1m.netoMensual)}</td></tr>
      <tr><td>2 hijos</td><td>${pct(r2h.tipoIrpf)}</td><td>${eur(r2h.irpfAnual)}</td><td>${eur(r2h.netoMensual)}</td></tr>
    </table></div>
    <p>Comunicar un hijo a tiempo supone ${eur(r0.irpfAnual - r1.irpfAnual)} menos de retención al año en este ejemplo. Si no lo haces, no lo pierdes: te lo devuelven en la declaración de la renta, pero un año más tarde. Puedes probar tu caso en la <a href="/?bruto=${b}">calculadora de sueldo neto</a>, que tiene en cuenta hijos, edad y discapacidad.</p>

    <h2>Cuándo entregarlo</h2>
    <ul>
      <li>Al empezar en una empresa nueva.</li>
      <li>Cuando cambie algún dato: nace o se adopta un hijo, un hijo cumple 25 años o deja de vivir contigo, te casas, te divorcias, se reconoce una discapacidad…</li>
      <li>Si quieres que te retengan más.</li>
    </ul>
    <p>Si no hay cambios, no hace falta entregarlo cada año: la empresa sigue usando el último.</p>

    <h2>Pedir una retención mayor</h2>
    <p>El apartado 5 del modelo permite pedir un <strong>porcentaje de retención voluntario superior</strong> al que te corresponde. Tiene sentido si tienes <strong>dos pagadores</strong> (cada empresa te retiene como si fuera la única y en la renta sale a pagar), si cobras el paro y un sueldo en el mismo año, o si tienes ingresos por alquileres. La empresa debe aplicarlo hasta que pidas volver al porcentaje normal con otro modelo 145.</p>

    <h2>Los datos son tu responsabilidad</h2>
    <p>La empresa calcula con lo que le dices. Si comunicas datos falsos para pagar menos, o no comunicas un cambio que aumentaría tu retención (por ejemplo, que un hijo ya no vive contigo), la diferencia te la reclamará Hacienda en la declaración y, en algunos casos, con sanción.</p>`;
    return { html, preguntas, fuentes: [FUENTE_145, F("aeat")] };
  }
});

// ---------- Plantillas ----------
function paginaGuia(g, i) {
  const { html, preguntas, fuentes } = g.cuerpo();
  const path = `/guias/${g.slug}/`;
  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: g.titulo, description: g.desc, inLanguage: "es-ES", dateModified: T.ACTUALIZADO_ISO,
      author: { "@type": "Organization", name: "CalculaNominas.es", url: T.DOMINIO + "/como-calculamos/" },
      publisher: { "@type": "Organization", name: "CalculaNominas.es" }, mainEntityOfPage: T.DOMINIO + path },
    T.migas([["Inicio", "/"], ["Guías", "/guias/"], [g.corto, path]]),
    T.faqJson(preguntas)] };
  const otras = GUIAS.filter((x) => x !== g).map((x) => `<a href="/guias/${x.slug}/">${x.corto}</a>`).join("");
  return `${T.head({ title: g.titulo, desc: g.desc, path, jsonld })}
${T.cabecera()}

<main class="wrap">
  <p class="crumbs"><a href="/">Inicio</a> › <a href="/guias/">Guías</a> › ${g.corto}</p>
  <h1>${g.titulo}</h1>
  <p class="lead">${g.desc}</p>
  <p class="updated">Actualizado el ${T.ACTUALIZADO} · Redactado y revisado por el equipo de CalculaNominas.es con la normativa oficial · <a href="/como-calculamos/">Cómo trabajamos</a></p>

  <article style="margin-top:20px">
${html}

    <h2>Preguntas frecuentes</h2>
${T.faqHtml(preguntas)}

    <h2>Otras guías</h2>
    <p class="chips">${otras}<a href="/guias/">Ver todas las guías</a></p>

    ${fuentesExtra(fuentes)}
  </article>
</main>

${T.pie("Información general con la normativa vigente. No sustituye el asesoramiento de un profesional para tu caso concreto.")}
</body>
</html>
`;
}

function indiceGuias() {
  const path = "/guias/";
  const titulo = `Guías sobre nóminas, IRPF y despidos (${ANIO})`;
  const desc = "Guías prácticas y actualizadas sobre la nómina, el IRPF, el salario mínimo, el finiquito y la indemnización por despido en España, con ejemplos calculados.";
  const jsonld = { "@context": "https://schema.org", "@graph": [T.migas([["Inicio", "/"], ["Guías", path]])] };
  const lista = GUIAS.map((g) => `    <section class="card" style="margin-bottom:14px">
      <h2 style="margin-top:0;font-size:1.15rem"><a href="/guias/${g.slug}/">${g.titulo}</a></h2>
      <p>${g.resumen}</p>
    </section>`).join("\n");
  return `${T.head({ title: titulo, desc, path, jsonld })}
${T.cabecera()}

<main class="wrap">
  <p class="crumbs"><a href="/">Inicio</a> › Guías</p>
  <h1>Guías sobre nóminas, IRPF y despidos</h1>
  <p class="lead">Explicaciones claras, con ejemplos calculados con las mismas fórmulas que nuestras calculadoras y enlaces a la normativa oficial. Las revisamos cada semana.</p>
  <article style="margin-top:20px">
${lista}
    <p>¿Prefieres calcular directamente? Prueba la <a href="/">calculadora de sueldo neto</a>, la de <a href="/finiquito/">finiquito</a> o la de <a href="/paro/">paro</a>.</p>
  </article>
</main>

${T.pie()}
</body>
</html>
`;
}

module.exports = { GUIAS, paginaGuia, indiceGuias, deduccion2027, SMI_2026_ANUAL, SMI_2027_ANUAL, LIMITE_DED_2027 };
