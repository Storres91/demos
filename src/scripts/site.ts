// Interactividad de los demos: abierto/cerrado, WhatsApp, filtro de categorías, pedido, cita y barra inferior.
import { bogotaNow, bookingDays, openStatus, type Hours } from '../lib/hours';
import { cop, waLink } from '../lib/format';

interface ClientData {
  name: string; wa: string; demo: boolean; hours: Hours; mode: 'cart' | 'book' | 'ask';
  items: { id: string; name: string; price?: number }[];
  booking: { daysAhead: number; hours: Hours | null } | null;
  deliveryFee: number;
  msg: { order?: string; book?: string };
}

const el = document.getElementById('site-data');
if (el) init(JSON.parse(el.textContent || '{}') as ClientData);

function init(D: ClientData) {
  const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
  const now = bogotaNow();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Abierto / cerrado (se recalcula en el navegador: la página puede llevar días compilada)
  const st = openStatus(D.hours, now);
  const status = $('#status');
  if (status) {
    status.classList.toggle('open', st.open);
    status.classList.toggle('closed', !st.open);
    status.querySelector('span')!.textContent = st.text;
  }
  $$('table.hours tr').forEach((tr) => tr.classList.toggle('today', (tr.dataset.days || '').split(' ').includes(now.day)));

  // WhatsApp: en demos se muestra cómo llegaría el mensaje en vez de abrir WhatsApp
  const dlg = $<HTMLDialogElement>('#dlg')!;
  const info = (h: string, msg: string, note: string) => {
    $('#dlg-h')!.textContent = h;
    $('#dlg-msg')!.textContent = msg;
    $('#dlg-note')!.textContent = note;
    dlg.showModal();
  };
  const send = (text: string) => {
    if (D.demo) return info('Así le llega tu mensaje al negocio', text, 'En la página real este botón abre WhatsApp con el mensaje listo para enviar.');
    location.href = waLink(D.wa, text);
  };
  $('#dlg-ok')!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a.wa');
    if (!a) return;
    e.preventDefault();
    send(a.dataset.text || `Hola ${D.name}`);
  });

  const box = $('.groups');
  const hint = $('.list-hint');
  const fade = () => {
    if (!box) return;
    const more = box.scrollHeight - box.clientHeight > 4;
    box.classList.toggle('end', !more || box.scrollTop + box.clientHeight >= box.scrollHeight - 4);
    if (hint) hint.hidden = !more;
  };

  // Filtro de categorías
  $$('.cats button').forEach((b) =>
    b.addEventListener('click', () => {
      $$('.cats button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const c = b.dataset.cat;
      $$('.group').forEach((g) => (g.hidden = !(c === '*' || g.dataset.cat === c)));
      if (box) { box.scrollTop = 0; fade(); }
    }),
  );

  // Lista con desplazamiento propio: en PC, máximo 1,5 veces el alto del formulario de al lado
  const form = $('.svc-grid .card');
  const head = $('.svc-grid .cat-head');
  const nav = $('.svc-grid .cats');
  const size = () => {
    if (!box) return;
    if (form && matchMedia('(min-width: 900px)').matches) {
      const used = (head?.offsetHeight ?? 0) + (nav?.offsetHeight ?? 0) + 8;
      box.style.setProperty('--list-max', `${Math.round(form.offsetHeight * 1.5 - used)}px`);
    } else box.style.removeProperty('--list-max');
    fade();
  };
  if (box) {
    box.addEventListener('scroll', fade, { passive: true });
    addEventListener('resize', size);
    if (form && 'ResizeObserver' in window) new ResizeObserver(size).observe(form);
    size();
  }

  const watched: Element[] = [$('#hero-cta'), $('#send')].filter((x): x is HTMLElement => !!x);
  if (D.mode === 'cart') cart(D, $, $$, send);
  if (D.booking) booking(D, $, $$, send, now, reduce);

  // Barra inferior: oculta mientras el botón del inicio o el de enviar están en pantalla
  const bar = $('#bar')!;
  const seen = new Set<Element>();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
      bar.classList.toggle('on', seen.size === 0);
    });
    watched.forEach((w) => io.observe(w));
  } else bar.classList.add('on');
}

type Q = <T extends Element = HTMLElement>(s: string, r?: ParentNode) => T | null;
type QQ = <T extends Element = HTMLElement>(s: string, r?: ParentNode) => T[];

function cart(D: ClientData, $: Q, $$: QQ, send: (t: string) => void) {
  const items = new Map(D.items.map((i) => [i.id, i]));
  const qty = new Map<string, number>();
  const fee = D.deliveryFee;
  const total = () => [...qty].reduce((t, [id, q]) => t + q * (items.get(id)?.price ?? 0), 0);
  const render = () => {
    const n = [...qty.values()].reduce((a, b) => a + b, 0);
    $$('.qty').forEach((el) => (el.querySelector('output')!.textContent = String(qty.get(el.dataset.id!) ?? 0)));
    $('#cartbar')!.classList.toggle('on', n > 0);
    document.body.classList.toggle('has-cart', n > 0);
    $('#cart-n')!.textContent = `${n} ${n === 1 ? 'producto' : 'productos'}`;
    $('#cart-t')!.textContent = cop(total()) + (fee ? ` + domicilio ${cop(fee)}` : '');
  };
  $$('.qty').forEach((el) => {
    const id = el.dataset.id!;
    el.querySelector('.plus')!.addEventListener('click', () => { qty.set(id, (qty.get(id) ?? 0) + 1); render(); });
    el.querySelector('.minus')!.addEventListener('click', () => {
      const q = (qty.get(id) ?? 0) - 1;
      if (q > 0) qty.set(id, q); else qty.delete(id);
      render();
    });
  });
  $('#cart-send')!.addEventListener('click', () => {
    const lines = [...qty].map(([id, q]) => {
      const i = items.get(id)!;
      return `• ${q} x ${i.name}${i.price ? ` (${cop(q * i.price)})` : ''}`;
    });
    const t = total();
    send(
      `${D.msg.order ?? 'Hola, quiero hacer este pedido:'}\n${lines.join('\n')}\nSubtotal: ${cop(t)}` +
        (fee ? `\nDomicilio: ${cop(fee)}\nTotal: ${cop(t + fee)}` : '') +
        '\n\nNombre:\nDirección:\nMedio de pago:',
    );
  });
}

function booking(D: ClientData, $: Q, $$: QQ, send: (t: string) => void, now: ReturnType<typeof bogotaNow>, reduce: boolean) {
  const bk = D.booking!;
  // Solo días con horario de atención; la hora exacta se confirma en el chat.
  const days = bookingDays(D.hours, now, { daysAhead: bk.daysAhead, hours: bk.hours ?? undefined });
  const sel = $<HTMLSelectElement>('#b-day')!;
  sel.innerHTML = days.map((d, j) => `<option value="${j}">${d.label}</option>`).join('');
  const svc = $<HTMLSelectElement>('#b-svc')!;
  $$<HTMLAnchorElement>('[data-pick]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      let o = [...svc.options].find((o) => o.text === a.dataset.pick);
      if (!o) { o = new Option(a.dataset.pick); svc.add(o); }
      svc.value = o.value;
      const card = $('#reservar .card') ?? $('#reservar')!;
      const r = card.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      svc.focus({ preventScroll: true });
    }),
  );
  $('#bookf')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = days[+sel.value];
    const staff = $<HTMLSelectElement>('#b-staff');
    const jornada = $<HTMLInputElement>('input[name=jornada]:checked')?.value ?? 'mañana';
    send(
      `${D.msg.book ?? `Hola ${D.name}, quiero pedir una cita:`}\nServicio: ${svc.value}` +
        (staff && staff.value !== 'Cualquiera' ? `\nCon: ${staff.value}` : '') +
        `\nDía: ${d ? d.label : 'el que tengan'}, en la ${jornada}`,
    );
  });
}
