'use strict';
const $ = id => document.getElementById(id);
const translations = {
  bg: { language:'Език',currency:'Валута',start:'Начало на кампанията',end:'Край на кампанията',revenue:'Целеви оборот',order:'Средна стойност на поръчка',eyebrow:'ПЛАНИРАНЕ НА ПРОДАЖБИТЕ',title:'От цел до резултат.',live:'На живо',forecast:'Прогноза по месеци',prospects:'Контакти',leads:'Потенциални клиенти',customers:'Клиенти',cumulative:'Натрупване при равномерно разпределена кампания',leadRate:'Процент на отговорите от потенциални клиенти',prospectRate:'Процент на отговорите от контакти',note:'Броят хора се закръгля нагоре. Валутата е обозначение, без превалутиране.',month:'Месец',months:'месеца',people:'души',error:'Въведете валидни суми и период. Оборотът трябва да е ≥ 0, поръчката > 0, а краят да е след началото.' },
  en: { language:'Language',currency:'Currency',start:'Campaign Start',end:'Campaign End',revenue:'Total Revenue',order:'Avg. Order Value',eyebrow:'SALES PLANNING',title:'Turn targets into results.',live:'Live forecast',forecast:'Monthly forecast',prospects:'Prospects',leads:'Leads',customers:'Customers',cumulative:'Cumulative forecast with an evenly distributed campaign',leadRate:'Lead Response Rate',prospectRate:'Prospect Response Rate',note:'People are rounded up. Currency is a label; no currency conversion is applied.',month:'Month',months:'months',people:'people',error:'Enter valid amounts and dates. Revenue must be ≥ 0, order value > 0, and end must be on or after start.' }
};
Object.assign(translations.bg, {
  leadHelp: 'Какъв процент от потенциалните клиенти купуват?',
  prospectHelp: 'Какъв процент от контактите стават потенциални клиенти?',
  cardHelp: 'Процентите върху картите са дял от всички контакти. Контактите са базата (100%); делът на клиентите е произведението на двата процента.',
  purpose: 'Задайте желания оборот и средната поръчка. Калкулаторът смята назад колко клиенти, потенциални клиенти и контакти са необходими при избраните проценти. Периодът разпределя целта по месеци, без да променя общия брой.'
});
Object.assign(translations.en, {
  leadHelp: 'What percentage of leads become paying customers?',
  prospectHelp: 'What percentage of prospects become leads?',
  cardHelp: 'Card percentages are shares of all prospects. Prospects are the baseline (100%); the customer share is the product of the two conversion rates.',
  purpose: 'Set your revenue target and average order value. The calculator works backwards to find the customers, leads and prospects needed at your chosen conversion rates. The period distributes the target across months without changing the totals.'
});
translations.de = { language:'Sprache',currency:'Währung',start:'Kampagnenstart',end:'Kampagnenende',revenue:'Zielumsatz',order:'Durchschnittlicher Bestellwert',eyebrow:'VERTRIEBSPLANUNG',title:'Vom Ziel zum Ergebnis.',live:'Live-Prognose',forecast:'Monatsprognose',prospects:'Kontakte',leads:'Interessenten',customers:'Kunden',cumulative:'Kumulierte Prognose bei gleichmäßig verteilter Kampagne',leadRate:'Antwortquote der Interessenten',prospectRate:'Antwortquote der Kontakte',note:'Personenzahlen werden aufgerundet. Die Währung ist nur eine Bezeichnung, ohne Umrechnung.',month:'Monat',months:'Monate',people:'Personen',error:'Geben Sie gültige Beträge und Daten ein. Umsatz ≥ 0, Bestellwert > 0, und das Ende darf nicht vor dem Start liegen.',leadHelp:'Wie viel Prozent der Interessenten werden zahlende Kunden?',prospectHelp:'Wie viel Prozent der Kontakte werden Interessenten?',cardHelp:'Die Prozente auf den Karten sind Anteile an allen Kontakten. Kontakte sind die Basis (100 %).',purpose:'Legen Sie Umsatzziel und Bestellwert fest. Der Rechner ermittelt, wie viele Kunden, Interessenten und Kontakte nötig sind.' };
translations.es = { language:'Idioma',currency:'Moneda',start:'Inicio de campaña',end:'Fin de campaña',revenue:'Ingresos objetivo',order:'Valor medio del pedido',eyebrow:'PLANIFICACIÓN DE VENTAS',title:'Del objetivo al resultado.',live:'En directo',forecast:'Previsión mensual',prospects:'Contactos',leads:'Clientes potenciales',customers:'Clientes',cumulative:'Previsión acumulada con una campaña distribuida uniformemente',leadRate:'Tasa de respuesta de clientes potenciales',prospectRate:'Tasa de respuesta de contactos',note:'Las personas se redondean hacia arriba. La moneda es solo una etiqueta, sin conversión.',month:'Mes',months:'meses',people:'personas',error:'Introduzca importes y fechas válidos. Ingresos ≥ 0, pedido > 0 y el fin no puede ser anterior al inicio.',leadHelp:'¿Qué porcentaje de clientes potenciales acaba comprando?',prospectHelp:'¿Qué porcentaje de contactos se convierte en clientes potenciales?',cardHelp:'Los porcentajes de las tarjetas son parte del total de contactos. Los contactos son la base (100 %).',purpose:'Indique el objetivo de ingresos y el valor del pedido. La calculadora obtiene cuántos clientes, clientes potenciales y contactos hacen falta.' };

function render() {
  const lang = $('language').value;
  const t = translations[lang];
  const fmt = new Intl.NumberFormat({bg:'bg-BG',en:'en-US',de:'de-DE',es:'es-ES'}[lang]);
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t[el.dataset.i18n]);
  document.querySelectorAll('.symbol').forEach(el => el.textContent = {USD:'$',EUR:'€'}[$('currency').value]);
  for (const name of ['lead','prospect']) {
    const input = $(name + '-rate');
    $(name + '-output').value = input.value + '%';
    input.style.setProperty('--fill', (Number(input.value) - 1) / 99 * 100 + '%');
  }
  try {
    if (!$('settings').checkValidity()) throw new Error('Invalid form');
    const result = LeadCalculator.calculate($('revenue').valueAsNumber, $('order').valueAsNumber, +$('lead-rate').value, +$('prospect-rate').value);
    const months = LeadCalculator.monthsBetween($('start').value, $('end').value);
    $('error').textContent = '';
    $('duration').textContent = `${months} ${t.months}`;
    const percentages = {prospects:100,leads:+$('prospect-rate').value,customers:+$('lead-rate').value * +$('prospect-rate').value / 100};
    for (const key of ['prospects','leads','customers']) {
      $(key).textContent = fmt.format(Math.ceil(result[key]));
      $(key + '-percent').textContent = fmt.format(percentages[key]) + '%';
      $(key + '-meter').style.width = percentages[key] + '%';
    }
    drawChart(result, months, t, fmt);
  } catch {
    $('error').textContent = t.error;
    $('chart').replaceChildren();
    $('duration').textContent = '—';
    for (const key of ['prospects','leads','customers']) { $(key).textContent = '—'; $(key + '-percent').textContent = '—'; $(key + '-meter').style.width = '0%'; }
  } }
function drawChart(result, months, t, fmt) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  const make = (tag, attrs, content) => { const el = document.createElementNS(ns,tag); Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v)); if(content !== undefined) el.textContent=content; svg.append(el); return el; };
  const rows = Math.min(months,12), height = Math.max(260, rows * 38 + 35), left = 38, width = 450;
  svg.setAttribute('viewBox',`0 0 510 ${height}`);
  const max = Math.max(1,Math.ceil(result.prospects));
  for(let i=0;i<=4;i++) {
    const x=left+width*i/4;
    make('line',{x1:x,x2:x,y1:0,y2:height-28,stroke:'#a1b3cc',opacity:'.12'});
    make('text',{x,y:height-8,fill:'#a6b4c8','font-size':10,'text-anchor':'middle'},new Intl.NumberFormat(document.documentElement.lang,{notation:'compact',maximumFractionDigits:1}).format(max*i/4));
  }
  for(let i=1;i<=rows;i++) {
    const month=Math.ceil(i*months/rows), fraction=month/months, slot=(height-35)/rows, y=(i-1)*slot+4;
    make('text',{x:26,y:y+slot/2,fill:'#c5d0df','font-size':11,'text-anchor':'end'},month);
    const group=document.createElementNS(ns,'g');svg.append(group);
    const tooltip=document.createElementNS(ns,'title');tooltip.textContent=`${t.month} ${month}\n${t.prospects}: ${fmt.format(Math.ceil(result.prospects*fraction))}\n${t.leads}: ${fmt.format(Math.ceil(result.leads*fraction))}\n${t.customers}: ${fmt.format(Math.ceil(result.customers*fraction))}`;group.append(tooltip);
    for(const [key,color] of [['prospects','#65758b'],['leads','#91a0b5'],['customers','#d4dce8']]) {
      const rect=make('rect',{x:left,y,width:result[key]*fraction/max*width,height:slot-8,rx:2,fill:color});group.append(rect);
    }
  }
  $('chart').setAttribute('aria-label',`${t.forecast}: ${months} ${t.months}. ${t.prospects}: ${fmt.format(Math.ceil(result.prospects))}, ${t.leads}: ${fmt.format(Math.ceil(result.leads))}, ${t.customers}: ${fmt.format(Math.ceil(result.customers))}.`);
  $('chart').replaceChildren(svg);
}
$('settings').addEventListener('submit', event => event.preventDefault());
document.querySelectorAll('input,select').forEach(el => el.addEventListener('input',render));
render();
