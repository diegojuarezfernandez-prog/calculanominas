/* Guías de CalculaNominas.es:
   /guias/                              índice
   /guias/como-leer-una-nomina/         nómina explicada línea a línea con un ejemplo
   /guias/salario-minimo-2027-irpf/     SMI 2027 y nueva deducción del IRPF (RDL 38/2026)
   /guias/finiquito-e-indemnizacion/    diferencias y ejemplo de cálculo
   /guias/modelo-145/                   cómo cambiar la retención de IRPF
   /guias/alta-autonomo/                pasos para hacerse autónomo y tarifa plana
   /guias/cuanto-se-cobra-de-baja/      prestación por incapacidad temporal
   /guias/cuanto-paro-me-corresponde/   duración y cuantía del paro
   /guias/12-o-14-pagas/                pagas extra prorrateadas o no
   /guias/tramos-irpf/                  escala del IRPF y cálculo de la retención
   /guias/coste-trabajador-empresa/     cotizaciones de la empresa y coste total
   Las cifras de los ejemplos se calculan con los mismos módulos que las calculadoras. */
"use strict";
const SN = require("../calc.js");
const FQ = require("../finiquito/finiquito.js");
const Baja = require("../baja-medica/baja.js");
const Paro = require("../paro/paro.js");
const CA = require("../cuota-autonomos/cuota.js");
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
const FUENTE_036 = ["Agencia Tributaria: modelo 036, declaración censal de alta", "https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G322.shtml"];
const FUENTE_IMPORTASS = ["Seguridad Social: Import@ss, trabajo autónomo (alta y trámites)", "https://portal.seg-social.gob.es/wps/portal/importass/importass/Colectivos/Trabajo+Autonomo"];
const FUENTE_LIRPF = ["BOE: Ley 35/2006 del IRPF, artículo 96 (obligación de declarar)", "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764"];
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
      const r = calc(b), d = deduccion2027(b), r27 = calc(b, { anio: 2027 });
      const tipo27 = r27.tipoIrpf;
      return `      <tr><td>${eur(b)}</td><td>${r.exento ? "0,00 %" : pct(r.tipoIrpf)}</td><td>${eur2(d)}</td><td><strong>${pct(tipo27)}</strong></td><td>${eur(b * (r.tipoIrpf - tipo27) / 100)}</td></tr>`;
    }).join("\n");
    const r20 = calc(20000), d20 = deduccion2027(20000), r20b = calc(20000, { anio: 2027 });
    const preguntas = [
      ["¿Cuánto es el salario mínimo en 2027?", `1.286 € brutos al mes en 14 pagas, es decir, 18.004 € al año, o 42,87 € al día. Lo fija el Real Decreto 1013/2026 y se aplica desde el 1 de enero de 2027. En 2026 era de 1.221 € al mes (17.094 € al año).`],
      ["¿Quien cobra el salario mínimo paga IRPF en 2027?", "No. El Real Decreto-ley 38/2026 sube la deducción por rendimientos del trabajo a 1.033,58 € para quien cobre hasta 18.004 € al año, y obliga a restarla también en la retención de la nómina. Con el salario mínimo la retención queda en cero y no hace falta esperar a la declaración de la renta."],
      ["¿Hasta qué sueldo se aplica la nueva deducción?", "Hasta 23.171,89 € brutos al año de salario. Entre 18.004 € y ese límite la deducción baja 20 céntimos por cada euro que superes los 18.004 €, para que una subida de sueldo nunca te haga cobrar menos neto."],
      ["¿Cuándo lo notaré en la nómina?", "En la primera nómina de 2027. La empresa tiene que aplicar la nueva minoración de la cuota de retención desde el 1 de enero; no tienes que pedir nada ni presentar un nuevo modelo 145."],
      ["¿Cuál es el mínimo para hacer la declaración de la renta en 2027?", "En la declaración que se presenta en 2027 (ingresos de 2026) los límites no cambian: estás obligado si tus rendimientos del trabajo superan 22.000 € al año con un solo pagador, o 15.876 € si has tenido dos o más pagadores y el segundo y los siguientes te han pagado más de 1.500 € en total (el SEPE cuenta como pagador si has cobrado el paro). Con el salario mínimo de 2026 (17.094 €) y un solo pagador no estás obligado. Aunque no lo estés, te conviene presentarla si te sale a devolver."],
      ["¿La calculadora de sueldo neto ya lo tiene en cuenta?", "Sí. En la <a href=\"/\">calculadora de sueldo neto</a> elige 2027 en «Año de la nómina»: aplica el algoritmo de retenciones de 2027 que ha publicado la Agencia Tributaria, con esta rebaja incluida."]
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
    <p>Esta tabla compara la retención de ${ANIO} con la de 2027 calculada con el <a href="https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2027/ALGORITMO_2027.pdf" rel="nofollow noopener" target="_blank">algoritmo de retenciones de 2027 de la Agencia Tributaria</a>, que ya incluye la nueva minoración (persona soltera, sin hijos, contrato indefinido, 14 pagas). Puedes probar tu caso en la <a href="/?anio=2027">calculadora de sueldo neto</a> eligiendo 2027.</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Salario bruto anual</th><th>Retención con las reglas de ${ANIO}</th><th>Deducción 2027</th><th>Retención 2027</th><th>Ahorro al año</th></tr>
${filas}
    </table></div>
    <p>Como ves, el efecto se nota sobre todo entre 18.000 y 22.000 €. Con ${num(20000)} € brutos, por ejemplo, la retención pasa del ${pct(r20.tipoIrpf)} al ${pct(r20b.tipoIrpf)}: unos ${eur(r20.irpfAnual - r20b.irpfAnual)} menos de retención al año en la nómina.</p>

    <h2>Qué no cambia</h2>
    <p>Las cotizaciones a la Seguridad Social no dependen de esta medida. En 2027 el MEI sube al 1 % (la parte del trabajador pasa del 0,15 % al 0,17 %, según el calendario ya fijado en la ley), y la base máxima de cotización sube a unos 5.340,90 € al mes (Real Decreto-ley 46/2026), a falta de la orden de cotización que fije la cifra exacta. Tampoco cambian la escala general del IRPF ni los tipos de los demás tramos de renta.</p>
    <p>El real decreto-ley está en vigor y la Diputación Permanente del Congreso lo convalidó el 26 de noviembre de 2026.</p>

    <h2>Calcula tu caso</h2>
    <p>Elige 2027 en la <a href="/">calculadora de sueldo neto</a> para ver tu nómina de enero, o consulta la <a href="/sueldo-neto/">tabla de sueldos netos</a>, con lo que cambia en 2027 en cada cifra.</p>`;
    return { html, preguntas, fuentes: [FUENTE_SMI27, FUENTE_RDL38, F("aeat"), FUENTE_LIRPF] };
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

// 5. Alta de autónomo
GUIAS.push({
  slug: "alta-autonomo",
  titulo: `Cómo darse de alta como autónomo en ${ANIO}: pasos, plazos y tarifa plana`,
  corto: "Alta como autónomo",
  desc: "Qué trámites hay que hacer para hacerse autónomo en España, en qué orden y con qué plazos: alta en Hacienda, alta en la Seguridad Social, tarifa plana, cuota según ingresos e impuestos de cada trimestre.",
  resumen: "Los dos trámites obligatorios, la tarifa plana, cuánto pagarás de cuota y qué impuestos presentar.",
  cuerpo() {
    const tp = CA.calcular({ beneficio: 15000, tarifaPlana: true });
    const ejemplos = [12000, 18000, 24000, 36000].map((b) => {
      const r = CA.calcular({ beneficio: b });
      return `      <tr><td>${eur(b)}</td><td>${eur2(r.rendMes)}</td><td>${r.tabla === "reducida" ? "Reducida" : "General"} ${r.tramo}</td><td>${eur2(r.cuotaMin)}</td></tr>`;
    }).join("\n");
    const preguntas = [
      ["¿Es obligatorio contratar una gestoría para hacerse autónomo?", "No. Los dos trámites obligatorios, el alta en Hacienda y el alta en la Seguridad Social, se pueden hacer gratis por internet con certificado digital, Cl@ve o DNI electrónico, o con ayuda gratuita en un Punto de Atención al Emprendedor (PAE). Una gestoría o un programa de facturación son opcionales: ayudan con el papeleo del día a día, sobre todo con los impuestos trimestrales."],
      ["¿Qué va primero, Hacienda o la Seguridad Social?", "Lo habitual es darse de alta primero en Hacienda (modelo 036), porque en el alta de la Seguridad Social te pedirán la actividad económica. Las dos altas tienen que estar hechas, como tarde, el día en que empiezas a trabajar."],
      ["¿Cuándo puedo pedir la tarifa plana?", "En el mismo momento del alta en la Seguridad Social. Si no la pides entonces, no puedes solicitarla después. La tienes si no has sido autónomo en los dos años anteriores (tres si ya la disfrutaste antes)."],
      ["¿Tengo que facturar con IVA desde el primer día?", "Depende de la actividad: la mayoría de actividades llevan IVA (normalmente el 21 %), pero algunas están exentas, como muchas actividades sanitarias o educativas. Lo indicas en el modelo 036 al darte de alta."],
      ["¿Puedo ser autónomo y trabajar a la vez por cuenta ajena?", "Sí, es el llamado pluriempleo y pluriactividad. Cotizas en los dos regímenes, y si la suma de lo que pagas supera ciertos límites, la Seguridad Social te devuelve parte de la cuota de autónomos al año siguiente."]
    ];
    const html = `
    <p>Para ser autónomo en España solo hay <strong>dos trámites obligatorios</strong>: darte de alta en <strong>Hacienda</strong> y en la <strong>Seguridad Social</strong>. Los dos son gratuitos y se pueden hacer por internet. A partir de ahí tendrás que pagar una cuota mensual y presentar impuestos cada trimestre. Te lo contamos en orden.</p>

    <h2>Paso 1: alta en Hacienda (modelo 036)</h2>
    <p>Se presenta en la sede electrónica de la Agencia Tributaria <strong>antes de empezar la actividad</strong>. En él indicas:</p>
    <ul>
      <li><strong>La actividad</strong> que vas a hacer, con su epígrafe del IAE (por ejemplo, programación informática o comercio al por menor de ropa).</li>
      <li><strong>El domicilio fiscal</strong> y, si es distinto, el lugar donde trabajas.</li>
      <li><strong>El régimen de IVA</strong>: lo normal es el régimen general, con facturas al 21 % salvo que tu actividad tenga otro tipo o esté exenta.</li>
      <li><strong>El método del IRPF</strong>: casi todos los autónomos van en estimación directa simplificada (ingresos menos gastos).</li>
    </ul>
    <p>Necesitas certificado digital, Cl@ve o DNI electrónico. Si no tienes ninguno, en un Punto de Atención al Emprendedor (PAE) te ayudan gratis.</p>

    <h2>Paso 2: alta en la Seguridad Social (RETA)</h2>
    <p>Se hace en <strong>Import@ss</strong>, el portal de la Seguridad Social, desde 60 días antes del inicio de la actividad y como tarde el mismo día en que empiezas. En el alta tendrás que:</p>
    <ul>
      <li><strong>Comunicar tu previsión de rendimientos netos</strong> del año: de ella depende tu tramo y tu cuota.</li>
      <li><strong>Elegir una mutua colaboradora</strong>, que cubre los accidentes de trabajo y el cese de actividad.</li>
      <li><strong>Pedir la tarifa plana</strong> si tienes derecho. Es ahora o nunca: no se puede solicitar después.</li>
    </ul>

    <h2>La tarifa plana: 80 € al mes el primer año</h2>
    <p>Si no has sido autónomo en los <strong>dos años anteriores</strong> (tres si ya la disfrutaste), pagas <strong>80 € al mes durante 12 meses</strong>, más el MEI: unos <strong>${eur2(tp.cuotaTarifa)} al mes</strong> en ${ANIO}. Al terminar el primer año puedes pedir <strong>otros 12 meses</strong> si tus rendimientos netos son inferiores al salario mínimo (${eur(17094)} en ${ANIO}). La prórroga hay que pedirla antes de que se acabe el primer año.</p>

    <h2>Cuánto pagarás después</h2>
    <p>Sin tarifa plana, la cuota depende de tus <strong>rendimientos netos</strong> (ingresos menos gastos, menos un 7 % por gastos genéricos). Algunos ejemplos en ${ANIO}, cotizando por la base mínima de cada tramo:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Beneficio anual</th><th>Rendimiento neto al mes</th><th>Tramo</th><th>Cuota mínima al mes</th></tr>
${ejemplos}
    </table></div>
    <p>Puedes calcular tu caso exacto, con la opción de tarifa plana y las cuotas de 2027, en la <a href="/cuota-autonomos/">calculadora de cuota de autónomos</a>. Si te equivocas en la previsión no pasa nada grave: puedes cambiarla hasta seis veces al año y la Seguridad Social regulariza cuando conoce tus ingresos reales.</p>

    <h2>Los impuestos de cada trimestre</h2>
    <p>Una vez dado de alta, cada trimestre tendrás que presentar normalmente dos modelos en Hacienda:</p>
    <ul>
      <li><strong>Modelo 303 (IVA):</strong> ingresas el IVA que has cobrado en tus facturas menos el que has pagado en tus gastos.</li>
      <li><strong>Modelo 130 (pago fraccionado del IRPF):</strong> un adelanto del 20 % de tu beneficio acumulado. No tienes que presentarlo si al menos el 70 % de tus ingresos ya llevan retención (lo habitual en profesionales que facturan a empresas).</li>
    </ul>
    <p>Los plazos son del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero para el cuarto trimestre. Además, en la declaración de la renta de cada año incluyes tus rendimientos como autónomo.</p>
    <p>Si eres profesional y facturas a empresas, en tus facturas aplicarás una <strong>retención de IRPF del 15 %</strong>, o del 7 % durante el año en que empiezas y los dos siguientes.</p>

    <h2>Resumen: lista de comprobación</h2>
    <ol>
      <li>Consigue certificado digital o Cl@ve.</li>
      <li>Presenta el modelo 036 en Hacienda antes de empezar.</li>
      <li>Date de alta en el RETA en Import@ss, como tarde el primer día, y pide la tarifa plana.</li>
      <li>Elige mutua y comunica tu previsión de rendimientos.</li>
      <li>Organiza tus facturas y gastos desde el primer día para los modelos 303 y 130.</li>
    </ol>`;
    return { html, preguntas, fuentes: [FUENTE_036, FUENTE_IMPORTASS, F("reta"), F("rdl13")] };
  }
});

// 6. Baja médica
GUIAS.push({
  slug: "cuanto-se-cobra-de-baja",
  titulo: `Cuánto se cobra de baja médica en ${ANIO} y quién paga cada día`,
  corto: "Cuánto se cobra de baja",
  desc: "Cuánto cobras estando de baja por enfermedad común o por accidente de trabajo: el 60 % o el 75 % de tu base, qué días no se cobran, quién paga cada tramo y un ejemplo calculado día a día.",
  resumen: "Porcentajes, días sin cobrar, quién paga cada tramo y ejemplos con 20, 30 y 60 días de baja.",
  cuerpo() {
    const b = 24000;
    const r = Baja.calcular({ bruto: b, tipo: "comun", dias: 30 });
    const filas = [5, 15, 30, 60].map((d) => {
      const c = Baja.calcular({ bruto: b, tipo: "comun", dias: d }), p = Baja.calcular({ bruto: b, tipo: "profesional", dias: d });
      return `      <tr><td>${d} días</td><td>${eur2(c.normal)}</td><td>${eur2(c.prestacion)}</td><td>${eur2(p.prestacion)}</td></tr>`;
    }).join("\n");
    const tramos = r.tramos.map((t) => `      <tr><td>Días ${t.desde}${t.hasta !== t.desde ? "–" + t.hasta : ""}</td><td>${t.pct} %</td><td>${t.paga}</td><td>${eur2(t.importe)}</td></tr>`).join("\n");
    const preguntas = [
      ["¿Se cobran los tres primeros días de baja?", "Por ley, no: en una baja por enfermedad común o accidente no laboral los días 1 a 3 no tienen prestación. Muchos convenios colectivos obligan a la empresa a pagarlos, así que revisa el tuyo."],
      ["¿Quién me paga cuando estoy de baja?", "Normalmente tu empresa, en la nómina de siempre. Del día 4 al 15 la prestación corre a cargo de la empresa; desde el día 16, del INSS o de la mutua, pero la empresa te la sigue pagando y luego la descuenta de sus cotizaciones (es el llamado pago delegado)."],
      ["¿Necesito haber cotizado un mínimo para cobrar la baja?", "Para una baja por enfermedad común, sí: 180 días cotizados en los últimos cinco años. Para un accidente, sea laboral o no, o una enfermedad profesional, no se exige ningún periodo mínimo."],
      ["¿Cuánto puede durar una baja?", "Hasta 365 días, que se pueden prorrogar otros 180 si se prevé que el trabajador se va a curar. Después, el INSS decide si te da el alta o si inicia un expediente de incapacidad permanente."],
      ["¿Tengo que llevar el parte de baja a la empresa?", "Ya no. Desde abril de 2023 el médico envía el parte de baja a la Seguridad Social y esta se lo comunica a la empresa. Tú solo tienes que acudir a las revisiones que te indiquen."]
    ];
    const html = `
    <p>Cuando estás de baja no cobras tu sueldo, sino una <strong>prestación por incapacidad temporal</strong> que es un porcentaje de tu <strong>base reguladora</strong>. Cuánto cobras depende del motivo de la baja y del día en que estés. Vamos con las reglas y un ejemplo con un sueldo de ${eur(b)} brutos al año.</p>

    <h2>La base reguladora</h2>
    <p>Es la <strong>base de cotización de dos meses antes de la baja</strong> dividida entre 30: si la baja empieza en diciembre, la de octubre. Esta regla se aplica a las bajas que empiezan desde el 1 de diciembre de 2026 (Real Decreto-ley 31/2026); antes se usaba la del mes anterior. Como incluye la parte proporcional de las pagas extra, con ${eur(b)} al año es ${eur2(r.base)} al mes, es decir, <strong>${eur2(r.diaria)} al día</strong>. El tope es la base máxima de cotización (${eur2(Baja.BASE_MAX)} al mes en ${ANIO}).</p>

    <h2>Enfermedad común o accidente no laboral</h2>
    <div class="scroll"><table class="tabla">
      <tr><th>Días</th><th>Porcentaje</th><th>Quién paga</th><th>Ejemplo, 30 días de baja</th></tr>
${tramos}
      <tr><td><strong>Total</strong></td><td></td><td></td><td><strong>${eur2(r.prestacion)}</strong></td></tr>
    </table></div>
    <p>En el ejemplo, en un mes normal habría cobrado ${eur2(r.normal)} brutos; de baja cobra ${eur2(r.prestacion)}, así que pierde ${eur2(r.perdida)} si su convenio no complementa la prestación.</p>

    <h2>Accidente de trabajo o enfermedad profesional</h2>
    <p>Las condiciones son mejores: el día del accidente la empresa paga el <strong>salario completo</strong> y desde el día siguiente cobras el <strong>75 %</strong> de la base reguladora, pagado por la mutua o el INSS. Además, no hace falta haber cotizado un mínimo.</p>

    <h2>Comparativa según la duración</h2>
    <p>Cantidades brutas con un sueldo de ${eur(b)} al año, sin complemento del convenio:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Duración</th><th>Sueldo normal</th><th>Enfermedad común</th><th>Accidente de trabajo</th></tr>
${filas}
    </table></div>

    <h2>El complemento del convenio</h2>
    <p>Muchos convenios colectivos obligan a la empresa a <strong>completar la prestación hasta el 100 %</strong> del sueldo, a veces desde el primer día y otras a partir de cierto día o solo en accidentes. Es lo primero que conviene mirar: puede suponer cientos de euros de diferencia.</p>

    <h2>Impuestos y cotización durante la baja</h2>
    <p>La prestación tributa en el IRPF como el sueldo, así que tendrá su retención. Durante la baja sigues cotizando a la Seguridad Social, y la empresa también, de modo que la baja no reduce tu cotización para el paro ni para la jubilación.</p>

    <p>Calcula tu caso, con tu sueldo, el tipo de baja y los días, en la <a href="/baja-medica/">calculadora de baja médica</a>.</p>`;
    return { html, preguntas, fuentes: [F("it26"), F("it"), F("lgss")] };
  }
});

// 7. Paro
GUIAS.push({
  slug: "cuanto-paro-me-corresponde",
  titulo: `Cuánto paro me corresponde y durante cuánto tiempo (${ANIO})`,
  corto: "Cuánto paro me corresponde",
  desc: "Cómo se calcula la prestación por desempleo: requisitos, días de paro según lo cotizado, el 70 % y el 60 % de la base reguladora, los topes mínimo y máximo y ejemplos con distintos sueldos.",
  resumen: "Requisitos, tabla de duración, porcentajes, topes mínimo y máximo y ejemplos calculados.",
  cuerpo() {
    const dur = Paro.TABLA.slice().reverse().map(([d, p], i, arr) => {
      const hasta = i < arr.length - 1 ? `${num(d)} – ${num(arr[i + 1][0] - 1)}` : `${num(d)} o más`;
      return `      <tr><td>${hasta}</td><td>${num(p)} días (${num(p / 30)} meses)</td></tr>`;
    }).join("\n");
    const ej = [15000, 20000, 24000, 30000, 40000].map((b) => {
      const r = Paro.calcular({ baseMensual: b / 12, diasCotizados: 1080, hijos: 0 });
      return `      <tr><td>${eur(b)}</td><td>${eur2(r.base)}</td><td>${eur2(r.primeros.bruto)}${r.primeros.tope ? " (" + r.primeros.tope + ")" : ""}</td><td>${eur2(r.despues.bruto)}${r.despues.tope ? " (" + r.despues.tope + ")" : ""}</td></tr>`;
    }).join("\n");
    const r0 = Paro.calcular({ baseMensual: 2000, diasCotizados: 1080, hijos: 0 });
    const r1 = Paro.calcular({ baseMensual: 2000, diasCotizados: 1080, hijos: 1 });
    const r2h = Paro.calcular({ baseMensual: 2000, diasCotizados: 1080, hijos: 2 });
    const e = Paro.calcular({ baseMensual: 1600, diasCotizados: 1080, hijos: 0 });
    const preguntas = [
      ["¿Cuántos días tengo que haber cotizado para cobrar el paro?", "Al menos 360 días en los últimos seis años, que no se hayan usado para otra prestación anterior. Con menos de 360 días puedes tener derecho a un subsidio, que es una ayuda de cuantía fija."],
      ["¿Si me voy voluntariamente cobro el paro?", "No. Para cobrar el paro tienes que estar en situación legal de desempleo: despido, fin de contrato temporal, no superar el periodo de prueba a instancia de la empresa, entre otras. La baja voluntaria no da derecho, salvo en casos concretos como el traslado o un cambio grave de condiciones aceptado por un juez."],
      ["¿Cuánto tiempo tengo para pedir el paro?", "15 días hábiles desde el día siguiente al despido o fin de contrato (o desde que terminan las vacaciones no disfrutadas que te paguen en el finiquito). Si lo pides más tarde, pierdes los días de retraso."],
      ["¿El paro paga impuestos y cotiza?", "Sí. La prestación tributa en el IRPF y, mientras la cobras, el SEPE cotiza por ti a la Seguridad Social. De tu prestación se descuenta la parte de cotización que te corresponde como trabajador."],
      ["¿Puedo cobrar el paro y trabajar a la vez?", "Con un trabajo a tiempo parcial, sí: el paro se reduce en proporción a la jornada. Con un trabajo a jornada completa, la prestación se suspende y la puedes retomar después si el nuevo contrato dura menos de un año."]
    ];
    const html = `
    <p>La prestación contributiva por desempleo, lo que todos llamamos <strong>el paro</strong>, depende de dos cosas: <strong>cuánto has cotizado</strong>, que decide cuánto tiempo la cobras, y <strong>por cuánto has cotizado</strong>, que decide cuánto cobras al mes. Estas son las reglas de ${ANIO}.</p>

    <h2>Requisitos</h2>
    <ul>
      <li>Estar en <strong>situación legal de desempleo</strong>: despido, fin de contrato, ERE… (la baja voluntaria no cuenta).</li>
      <li>Haber cotizado al menos <strong>360 días en los últimos seis años</strong>.</li>
      <li><strong>Inscribirte como demandante de empleo</strong> y pedir la prestación en los 15 días hábiles siguientes.</li>
      <li>No haber alcanzado la edad de jubilación.</li>
    </ul>

    <h2>Cuánto tiempo se cobra</h2>
    <p>Por cada 180 días cotizados de más, ganas 60 días de paro, hasta un máximo de dos años:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Días cotizados (últimos 6 años)</th><th>Duración del paro</th></tr>
${dur}
    </table></div>

    <h2>Cuánto se cobra al mes</h2>
    <p>Se parte de la <strong>base reguladora</strong>: la media de tus bases de cotización por contingencias profesionales de los <strong>últimos 180 días</strong> (sin horas extra). Sobre ella cobras:</p>
    <ul>
      <li>El <strong>70 %</strong> durante los primeros 180 días.</li>
      <li>El <strong>60 %</strong> desde el día 181.</li>
    </ul>
    <p>Con una base de 1.600 € al mes, serían ${eur2(e.primeros.bruto)} al mes los seis primeros meses y ${eur2(e.despues.bruto)} después.</p>

    <h2>Topes mínimo y máximo</h2>
    <p>La cuantía nunca puede bajar de un mínimo ni pasar de un máximo, que dependen del IPREM y de tus hijos. Con jornada completa en ${ANIO}:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Situación</th><th>Mínimo al mes</th><th>Máximo al mes</th></tr>
      <tr><td>Sin hijos</td><td>${eur2(r0.min)}</td><td>${eur2(r0.max)}</td></tr>
      <tr><td>Con 1 hijo</td><td>${eur2(r1.min)}</td><td>${eur2(r1.max)}</td></tr>
      <tr><td>Con 2 o más hijos</td><td>${eur2(r2h.min)}</td><td>${eur2(r2h.max)}</td></tr>
    </table></div>

    <h2>Ejemplos según el sueldo</h2>
    <p>Persona sin hijos, con jornada completa y sueldo estable (la base reguladora es su sueldo anual ÷ 12). Cantidades brutas al mes:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Sueldo bruto anual</th><th>Base reguladora</th><th>Primeros 6 meses</th><th>Desde el mes 7</th></tr>
${ej}
    </table></div>
    <p>Como ves, a partir de unos 30.000 € al año el tope máximo hace que todos cobren lo mismo. A estas cantidades se les resta la cotización a tu cargo (un ${pct(4.85)} de la base reguladora) y la retención de IRPF que corresponda.</p>

    <h2>Cómo pedirlo</h2>
    <ol>
      <li>Pide a la empresa el certificado de empresa (normalmente lo envía ella directamente al SEPE).</li>
      <li>Inscríbete como demandante de empleo en el servicio de empleo de tu comunidad.</li>
      <li>Solicita la prestación en la sede electrónica del SEPE o con cita previa, en los 15 días hábiles siguientes.</li>
    </ol>
    <p>Calcula tu caso, con tus días cotizados, tu base y tus hijos, en la <a href="/paro/">calculadora de paro</a>. Si te acaban de despedir, mira también cuánto te corresponde de <a href="/guias/finiquito-e-indemnizacion/">finiquito e indemnización</a>.</p>`;
    return { html, preguntas, fuentes: [F("sepe"), F("lgss")] };
  }
});

// 8. 12 o 14 pagas
GUIAS.push({
  slug: "12-o-14-pagas",
  titulo: "12 o 14 pagas: diferencias, pagas extra prorrateadas y qué conviene",
  corto: "12 o 14 pagas",
  desc: "¿Se cobra más en 12 o en 14 pagas? Qué son las pagas extra prorrateadas, cómo cambian la nómina mensual y la paga de Navidad, y por qué al final del año el neto es el mismo. Con ejemplos.",
  resumen: "Por qué el neto anual es el mismo, cómo cambia cada nómina y qué conviene según tu caso.",
  cuerpo() {
    const filas = [18000, 24000, 30000, 40000].map((b) => {
      const a = calc(b, { pagas: 12 }), c = calc(b, { pagas: 14 });
      return `      <tr><td>${eur(b)}</td><td>${eur2(a.netoMensual)}</td><td>${eur2(c.netoMensual)}</td><td>${eur2(c.pagaExtra)}</td><td>${eur(a.netoAnual)}</td></tr>`;
    }).join("\n");
    const b = 24000, a12 = calc(b, { pagas: 12 }), a14 = calc(b, { pagas: 14 });
    const preguntas = [
      ["¿Se cobra más en 12 o en 14 pagas?", "No. Con el mismo sueldo bruto anual cobras exactamente lo mismo al año: la retención de IRPF y las cotizaciones son las mismas. Solo cambia cómo se reparte el dinero entre los meses."],
      ["¿Qué son las pagas extra prorrateadas?", "Es repartir el importe de las dos pagas extra entre las 12 nóminas del año, en lugar de cobrarlas en junio o julio y en diciembre. Cada nómina es más alta, pero en verano y Navidad no hay paga extra."],
      ["¿Puede la empresa prorratear las pagas sin preguntarme?", "El Estatuto de los Trabajadores dice que hay al menos dos pagas extra al año, pero que el convenio colectivo puede acordar que se prorrateen en las doce mensualidades. Si tu convenio no lo prevé, es algo que se pacta en el contrato."],
      ["¿En la paga extra se paga Seguridad Social?", "No en ese momento: la cotización de las pagas extra ya se reparte entre las doce nóminas del año, porque la base de cotización incluye su parte proporcional. Por eso en la paga extra solo se descuenta el IRPF."],
      ["Si me voy de la empresa, ¿pierdo las pagas extra?", "No. Si no las tienes prorrateadas, en el finiquito te pagan la parte que hayas generado hasta tu último día. Si las tienes prorrateadas, ya las has ido cobrando cada mes."],
      ["¿En el paro se cobran 12 o 14 pagas?", "En 12. El SEPE paga el paro una vez al mes y no hay pagas extra. Pero no las pierdes: la prestación se calcula con tus bases de cotización, que ya incluyen la parte proporcional de las pagas extra, así que van repartidas en cada pago mensual. Puedes calcular lo que te corresponde con la <a href=\"/paro/\">calculadora de paro</a>."]
    ];
    const html = `
    <p>Cuando te ofrecen un sueldo de, por ejemplo, ${eur(b)} brutos al año, puedes cobrarlo en <strong>14 pagas</strong> (12 nóminas y dos pagas extra, en verano y en Navidad) o en <strong>12 pagas</strong> con las extra <strong>prorrateadas</strong>. La pregunta es siempre la misma: ¿se cobra más de una forma o de otra? La respuesta corta es que no.</p>

    <h2>El neto al año es el mismo</h2>
    <p>Hacienda calcula la retención de IRPF sobre tu sueldo anual, y la Seguridad Social cotiza sobre la base mensual con las pagas extra ya incluidas. Por eso, con el mismo bruto anual, el neto anual es idéntico. Con ${eur(b)}, por ejemplo, cobras <strong>${eur2(a12.netoAnual)} netos al año</strong> en los dos casos.</p>

    <h2>Lo que cambia es el reparto</h2>
    <div class="scroll"><table class="tabla">
      <tr><th>Bruto anual</th><th>Neto al mes en 12 pagas</th><th>Neto al mes en 14 pagas</th><th>Cada paga extra (14 pagas)</th><th>Neto al año (igual en ambos)</th></tr>
${filas}
    </table></div>
    <p>Persona soltera, sin hijos, contrato indefinido. En 14 pagas, la nómina normal es más baja porque el bruto se reparte entre 14 y, además, en esas 12 nóminas se descuenta la Seguridad Social de todo el año. Por eso cada paga extra es algo más alta que una nómina normal: solo lleva IRPF.</p>

    <h2>Ventajas de cada opción</h2>
    <h3>14 pagas</h3>
    <ul>
      <li>Tienes un dinero extra en verano y en Navidad, que ayuda con vacaciones, regalos o pagos anuales como el seguro del coche o el IBI.</li>
      <li>Es como un ahorro forzoso, útil si te cuesta guardar dinero.</li>
    </ul>
    <h3>12 pagas (prorrateadas)</h3>
    <ul>
      <li>Cada nómina es más alta (${eur2(a12.netoMensual)} frente a ${eur2(a14.netoMensual)} en el ejemplo), lo que puede ayudar a la hora de pedir un alquiler o una hipoteca, donde miran el ingreso mensual.</li>
      <li>Si cambias de trabajo, no tienes que esperar al finiquito para cobrar la parte proporcional de las pagas.</li>
    </ul>

    <h2>Cuidado al comparar ofertas</h2>
    <p>Compara siempre el <strong>bruto anual</strong>, no lo que cobras al mes. Una oferta de 2.000 € al mes en 12 pagas (24.000 € al año) es igual que una de 1.714 € al mes en 14 pagas. Si te dan solo la cifra mensual, pregunta siempre en cuántas pagas.</p>

    <h2>¿Cuándo se cobran las pagas extra?</h2>
    <p>Lo marca tu convenio. Lo habitual es una en <strong>junio o julio</strong> y otra en <strong>diciembre</strong>, antes de Navidad. La de Navidad suele generarse de enero a diciembre (o de julio a diciembre, según el convenio) y, si has entrado a mitad de año, cobras solo la parte proporcional.</p>

    <p>Prueba las dos opciones con tu sueldo en la <a href="/">calculadora de sueldo neto</a>, que permite elegir 12 o 14 pagas, o calcula tu próxima paga con la <a href="/paga-extra/">calculadora de paga extra</a>.</p>`;
    return { html, preguntas, fuentes: [F("et"), F("aeat")] };
  }
});

// 9. Tramos del IRPF
GUIAS.push({
  slug: "tramos-irpf",
  titulo: `Tramos del IRPF ${ANIO} y cómo se calcula la retención de tu nómina`,
  corto: "Tramos del IRPF",
  desc: `La escala del IRPF de ${ANIO} (del 19 % al 47 %), por qué tu retención es mucho más baja que tu tramo y cómo calcula la empresa el porcentaje de tu nómina, paso a paso y con un ejemplo de 30.000 €.`,
  resumen: "La escala del 19 % al 47 %, la diferencia entre tramo y tipo medio y el cálculo paso a paso.",
  cuerpo() {
    const b = 30000, r = calc(b);
    const tipos = [15000, 20000, 25000, 30000, 40000, 50000, 60000].map((x) => {
      const c = calc(x);
      const tramo = x <= 12450 ? 19 : x <= 20200 ? 24 : x <= 35200 ? 30 : x <= 60000 ? 37 : 45;
      return `      <tr><td>${eur(x)}</td><td>${tramo} %</td><td><strong>${c.exento ? "0,00 %" : pct(c.tipoIrpf)}</strong></td><td>${eur(c.irpfAnual)}</td></tr>`;
    }).join("\n");
    const rntRed = b - r.ssAnual - r.otrosGastos - r.reduccion;
    const preguntas = [
      ["¿Si paso a un tramo superior cobro menos neto?", "No. Cada porcentaje de la escala solo se aplica a la parte del sueldo que cae dentro de ese tramo, no a todo el sueldo. Una subida de sueldo siempre te deja más dinero neto, aunque una parte de la subida tribute a un tipo más alto."],
      ["¿Por qué mi retención es más baja que mi tramo?", "Porque antes de aplicar la escala se restan las cotizaciones, 2.000 € de otros gastos y, en sueldos bajos, una reducción por rendimientos del trabajo; y porque la escala se aplica por partes y se descuenta lo que correspondería a tu mínimo personal y familiar. El resultado es un tipo medio bastante menor que el tramo más alto en el que caes."],
      ["¿La escala del IRPF es igual en todas las comunidades?", "La retención de la nómina se calcula con una escala común para toda España (salvo País Vasco y Navarra). En la declaración de la renta, en cambio, la parte autonómica de la escala depende de tu comunidad, por eso a algunas personas les sale a pagar o a devolver."],
      ["¿Hasta qué sueldo no se paga IRPF?", `Depende de tu situación: una persona soltera sin hijos no tiene retención hasta 15.876 € brutos al año en ${ANIO}. Con hijos o con un cónyuge sin ingresos, el límite es más alto.`]
    ];
    const html = `
    <p>Mucha gente cree que si gana 30.000 € «está en el tramo del 30 %» y paga el 30 % de su sueldo. No es así: en el ejemplo de esta guía, la retención real es del <strong>${pct(r.tipoIrpf)}</strong>. Te explicamos por qué.</p>

    <h2>La escala de retenciones de ${ANIO}</h2>
    <div class="scroll"><table class="tabla">
      <tr><th>Base liquidable</th><th>Tipo</th></tr>
      <tr><td>Hasta 12.450 €</td><td>19 %</td></tr>
      <tr><td>De 12.450 a 20.200 €</td><td>24 %</td></tr>
      <tr><td>De 20.200 a 35.200 €</td><td>30 %</td></tr>
      <tr><td>De 35.200 a 60.000 €</td><td>37 %</td></tr>
      <tr><td>De 60.000 a 300.000 €</td><td>45 %</td></tr>
      <tr><td>Más de 300.000 €</td><td>47 %</td></tr>
    </table></div>
    <p>Es una escala <strong>progresiva por tramos</strong>: los primeros 12.450 € tributan al 19 %, los siguientes hasta 20.200 € al 24 %, y así sucesivamente. Cada tipo se aplica solo a la parte que cae en su tramo.</p>

    <h2>Cómo se calcula la retención, paso a paso</h2>
    <p>Ejemplo: ${eur(b)} brutos al año, persona soltera, sin hijos, menor de 65 años y con contrato indefinido.</p>
    <ol>
      <li><strong>Sueldo bruto:</strong> ${eur2(b)}.</li>
      <li><strong>Menos las cotizaciones a la Seguridad Social</strong> (${pct(r.ssTipo)}): −${eur2(r.ssAnual)}.</li>
      <li><strong>Menos otros gastos deducibles</strong>, una cantidad fija: −${eur2(r.otrosGastos)}.</li>
      <li><strong>Reducción por rendimientos del trabajo:</strong> ${r.reduccion > 0 ? "−" + eur2(r.reduccion) : "con este sueldo no hay, porque solo se aplica a rendimientos netos de menos de 19.747,50 €"}.</li>
      <li><strong>Base para calcular la retención:</strong> ${eur2(rntRed)}.</li>
      <li><strong>Se aplica la escala</strong> a esa base y se le resta la escala aplicada al <strong>mínimo personal</strong> (${eur2(r.minimo)}, la parte de la renta que se considera necesaria para vivir y no tributa).</li>
      <li><strong>Cuota de retención:</strong> ${eur2(r.cuota)} al año.</li>
      <li><strong>Tipo de retención:</strong> ${eur2(r.cuota)} ÷ ${eur2(b)} = <strong>${pct(r.tipoIrpf)}</strong> (se trunca a dos decimales).</li>
    </ol>
    <p>Ese porcentaje es el que verás en tu nómina, aplicado sobre el sueldo bruto de cada mes.</p>

    <h2>Tramo frente a tipo de retención real</h2>
    <div class="scroll"><table class="tabla">
      <tr><th>Sueldo bruto anual</th><th>Tramo más alto (aprox.)</th><th>Retención real</th><th>IRPF al año</th></tr>
${tipos}
    </table></div>
    <p>El tramo de la tabla es orientativo (se aplica a la base, que es menor que el bruto). La columna que importa es la de la retención real, calculada con las mismas fórmulas que nuestra calculadora.</p>

    <h2>Qué hace que tu retención baje</h2>
    <ul>
      <li><strong>Hijos</strong> menores de 25 años que vivan contigo, sobre todo si son menores de 3.</li>
      <li><strong>Tener 65 años o más</strong>, o una discapacidad reconocida.</li>
      <li><strong>Un cónyuge sin ingresos</strong> (rentas inferiores a 1.500 € al año).</li>
      <li><strong>Pensiones compensatorias</strong> o anualidades por alimentos fijadas por un juez.</li>
    </ul>
    <p>Todo eso se comunica a la empresa con el <a href="/guias/modelo-145/">modelo 145</a>. Para ver tu retención exacta con tus datos, usa la <a href="/?bruto=${b}">calculadora de sueldo neto</a>.</p>`;
    return { html, preguntas, fuentes: [F("aeat")] };
  }
});

// 10. Coste de un trabajador para la empresa
GUIAS.push({
  slug: "coste-trabajador-empresa",
  titulo: `Cuánto cuesta un trabajador a la empresa en ${ANIO}`,
  corto: "Coste de un trabajador",
  desc: `Cuánto paga de verdad una empresa por un empleado: sueldo bruto más un 31,65 % aproximado de cotizaciones a la Seguridad Social. Desglose de los tipos de ${ANIO} y tabla con lo que cuesta cada sueldo y lo que cobra el trabajador.`,
  resumen: "Las cotizaciones que paga la empresa, desglosadas, y tabla de coste frente a neto para cada sueldo.",
  cuerpo() {
    const TIPO_IND = 23.60 + 0.75 + 5.50 + 0.20 + 0.60 + 1.00, TIPO_TEMP = TIPO_IND - 5.50 + 6.70;
    const coste = (b, t) => b + Math.min(b / 12, 5101.20) * 12 * t / 100;
    const filas = [15000, 20000, 25000, 30000, 40000, 50000, 70000].map((b) => {
      const c = coste(b, TIPO_IND), n = calc(b).netoAnual;
      return `      <tr><td>${eur(b)}</td><td>${eur(c - b)}</td><td><strong>${eur(c)}</strong></td><td>${eur(n)}</td><td>${num(n / c * 100)} %</td></tr>`;
    }).join("\n");
    const b = 30000, c30 = coste(b, TIPO_IND), n30 = calc(b);
    const preguntas = [
      ["¿Cuánto paga la empresa a la Seguridad Social por un trabajador?", `En un contrato indefinido de oficina, alrededor del ${pct(TIPO_IND)} de la base de cotización: 23,60 % de contingencias comunes, 5,50 % de desempleo, 0,75 % de MEI, 0,60 % de formación, 0,20 % de FOGASA y la tarifa de accidentes de trabajo, que depende de la actividad (un 1 % en trabajo de oficina).`],
      ["¿Por qué cuesta más un contrato temporal?", `Porque la cotización por desempleo de la empresa sube del 5,50 % al 6,70 %, y además se paga una cotización adicional en los contratos de menos de 30 días. En total, unos ${pct(TIPO_TEMP)} en lugar del ${pct(TIPO_IND)}.`],
      ["¿Hay un tope en lo que paga la empresa?", "Sí. Las cotizaciones se calculan sobre la base de cotización, que tiene un máximo de 5.101,20 € al mes en 2026 (61.214,40 € al año). Por encima, la empresa ya no paga más cotización ordinaria, aunque desde 2025 sí paga una pequeña cuota de solidaridad sobre el exceso."],
      ["¿Qué otros costes tiene un trabajador?", "Además del sueldo y las cotizaciones, la empresa puede tener costes de formación, equipos, prevención de riesgos laborales, seguros o beneficios sociales, y debe prever posibles indemnizaciones al final del contrato. Esos costes no se incluyen en esta guía."]
    ];
    const html = `
    <p>El sueldo bruto que figura en tu contrato no es lo que le cuestas a tu empresa. Además del bruto, la empresa paga sus propias <strong>cotizaciones a la Seguridad Social</strong>, que no se descuentan de tu nómina pero que suponen aproximadamente un <strong>${num(TIPO_IND)} % más</strong>. Con ${eur(b)} brutos, por ejemplo, la empresa paga unos <strong>${eur(c30)} al año</strong> y tú cobras <strong>${eur(n30.netoAnual)} netos</strong>.</p>

    <h2>Las cotizaciones de la empresa en ${ANIO}</h2>
    <div class="scroll"><table class="tabla">
      <tr><th>Concepto</th><th>Indefinido</th><th>Temporal</th></tr>
      <tr><td>Contingencias comunes</td><td>23,60 %</td><td>23,60 %</td></tr>
      <tr><td>MEI (Mecanismo de Equidad Intergeneracional)</td><td>0,75 %</td><td>0,75 %</td></tr>
      <tr><td>Desempleo</td><td>5,50 %</td><td>6,70 %</td></tr>
      <tr><td>FOGASA</td><td>0,20 %</td><td>0,20 %</td></tr>
      <tr><td>Formación profesional</td><td>0,60 %</td><td>0,60 %</td></tr>
      <tr><td>Accidentes de trabajo (oficina)</td><td>1,00 %</td><td>1,00 %</td></tr>
      <tr><td><strong>Total</strong></td><td><strong>${pct(TIPO_IND)}</strong></td><td><strong>${pct(TIPO_TEMP)}</strong></td></tr>
    </table></div>
    <p>La tarifa de accidentes de trabajo varía según la actividad: es baja en oficinas y mucho más alta en la construcción o el transporte. Por su parte, el trabajador paga un ${pct(6.5)} (un ${pct(6.55)} con contrato temporal), que sí se descuenta de su nómina.</p>

    <h2>Cuánto cuesta cada sueldo</h2>
    <p>Contrato indefinido de oficina y trabajador soltero sin hijos para el cálculo del neto:</p>
    <div class="scroll"><table class="tabla">
      <tr><th>Sueldo bruto anual</th><th>Cotización de la empresa</th><th>Coste total para la empresa</th><th>Neto del trabajador</th><th>Neto sobre el coste</th></tr>
${filas}
    </table></div>
    <p>La última columna muestra qué parte de lo que gasta la empresa llega al bolsillo del trabajador. A partir de unos 61.000 € brutos el coste crece menos, porque la cotización ordinaria tiene un tope.</p>

    <h2>Ejemplo completo con ${eur(b)}</h2>
    <ul>
      <li>Sueldo bruto: <strong>${eur2(b)}</strong>.</li>
      <li>Cotización de la empresa (${pct(TIPO_IND)}): <strong>${eur2(c30 - b)}</strong>.</li>
      <li>Coste total para la empresa: <strong>${eur2(c30)}</strong>.</li>
      <li>Cotización del trabajador: ${eur2(n30.ssAnual)}. Retención de IRPF (${pct(n30.tipoIrpf)}): ${eur2(n30.irpfAnual)}.</li>
      <li>Neto del trabajador: <strong>${eur2(n30.netoAnual)}</strong>, es decir, un ${num(n30.netoAnual / c30 * 100)} % de lo que cuesta.</li>
    </ul>

    <h2>Por qué es útil saberlo</h2>
    <p>Si negocias un aumento, conviene saber que cada 1.000 € brutos más le cuestan a la empresa unos ${eur(1000 * (1 + TIPO_IND / 100))}. Y si vas a contratar por primera vez, como autónomo o pequeña empresa, este es el cálculo que tienes que hacer para saber si te lo puedes permitir.</p>

    <p>Para ver el neto exacto del trabajador con su situación personal, usa la <a href="/?bruto=${b}">calculadora de sueldo neto</a>; si sabes el neto que quieres pagar, la de <a href="/neto-a-bruto/">neto a bruto</a> te dice el bruto que corresponde.</p>`;
    return { html, preguntas, fuentes: [F("ss"), F("lgss")] };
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
  const titulo = `Guías sobre nóminas, IRPF, despidos y autónomos (${ANIO})`;
  const desc = "Guías prácticas y actualizadas sobre la nómina, el IRPF, el salario mínimo, el paro, la baja médica, el finiquito y el alta de autónomos en España, con ejemplos calculados.";
  const jsonld = { "@context": "https://schema.org", "@graph": [T.migas([["Inicio", "/"], ["Guías", path]])] };
  const lista = GUIAS.map((g) => `    <section class="card" style="margin-bottom:14px">
      <h2 style="margin-top:0;font-size:1.15rem"><a href="/guias/${g.slug}/">${g.titulo}</a></h2>
      <p>${g.resumen}</p>
    </section>`).join("\n");
  return `${T.head({ title: titulo, desc, path, jsonld })}
${T.cabecera()}

<main class="wrap">
  <p class="crumbs"><a href="/">Inicio</a> › Guías</p>
  <h1>Guías sobre nóminas, IRPF, despidos y autónomos</h1>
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
