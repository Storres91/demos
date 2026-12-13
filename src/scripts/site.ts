// Interactividad de la página: estado abierto/cerrado, WhatsApp, filtro de categorías, carrito y reservas.
import { bogotaNow, bookingDays, h12, openStatus, type Hours } from '../lib/hours';
import { cop, waLink } from '../lib/format';

interface ClientData {
  name: string; wa: string; demo: boolean; hours: Hours; mode: 'cart' | 'book' | 'ask';
  items: { id: string; name: string; price?: number }[];
  booking: { enabled: boolean; daysAhead: number; step: number; lastSlotBefore?: number; hours?: Hours } | null;
  deliveryFee: number;
  msg: { order?: string; book?: string };
}

const el = document.getElementById('site-data');
if (el) init(JSON.parse(el.textContent || '{}') as ClientData);

function init(D: ClientData) {
  const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
  const now = bogotaNow();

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
    if (D.demo) return info('Así le llega tu mensaje al negocio', text, 'En el sitio real este botón abre WhatsApp con el mensaje listo para enviar.');
    location.href = waLink(D.wa, text);
  };
  $('#dlg-ok')!.addEventListener('click', () => dlg.close());
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a.wa');
    if (!a) return;
    e.preventDefault();
    send(a.dataset.text || `Hola ${D.name}`);
  });

  // Modo claro/oscuro: el botón guarda la elección; sin elección guardada se sigue al dispositivo
  const root = document.documentElement;
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const saved = (): string | null => { try { return localStorage.getItem('mode'); } catch { return null; } };
  const btn = $<HTMLButtonElement>('#mode');
  const sync = () => btn?.setAttribute('aria-pressed', String(root.dataset.mode === 'dark'));
  sync();
  btn?.addEventListener('click', () => {
    root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mode', root.dataset.mode); } catch { /* modo privado */ }
    sync();
  });
  mq.addEventListener('change', (e) => { if (!saved()) { root.dataset.mode = e.matches ? 'dark' : 'light'; sync(); } });

  // Filtro de categorías
  $$('.cats button').forEach((b) =>
    b.addEventListener('click', () => {
      $$('.cats button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const c = b.dataset.cat;
      $$('.group').forEach((g) => (g.hidden = !(c === '*' || g.dataset.cat === c)));
    }),
  );

  if (D.mode === 'cart') cart(D, $, $$, send);
  if (D.booking?.enabled) booking(D, $, $$, send, info, now);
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

function booking(
  D: ClientData, $: Q, $$: QQ, send: (t: string) => void, info: (h: string, m: string, n: string) => void, now: ReturnType<typeof bogotaNow>,
) {
  const bk = D.booking!;
  const days = bookingDays(D.hours, now, { daysAhead: bk.daysAhead, step: bk.step, duration: bk.lastSlotBefore, hours: bk.hours });
  const sel = $<HTMLSelectElement>('#b-day')!;
  const slots = $('#b-slots')!;
  let picked: number | null = null;
  sel.innerHTML = days.map((d, j) => `<option value="${j}">${d.label}</option>`).join('');
  const draw = () => {
    picked = null;
    const d = days[+sel.value];
    if (!d) { slots.innerHTML = '<p>No hay días disponibles.</p>'; return; }
    slots.innerHTML = d.slots.map((m) => `<button type="button" aria-pressed="false" data-m="${m}">${h12(m)}</button>`).join('');
    $$('button', slots).forEach((b) =>
      b.addEventListener('click', () => {
        $$('button', slots).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        picked = +b.dataset.m!;
      }),
    );
  };
  sel.addEventListener('change', draw);
  draw();
  $$<HTMLAnchorElement>('[data-pick]').forEach((a) =>
    a.addEventListener('click', () => {
      const s = $<HTMLSelectElement>('#b-svc')!;
      let o = [...s.options].find((o) => o.text === a.dataset.pick);
      if (!o) { o = new Option(a.dataset.pick); s.add(o); }
      s.value = o.value;
    }),
  );
  $('#bookf')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = days[+sel.value];
    if (picked == null || !d) return info('Elige una hora', 'Toca una de las horas disponibles antes de enviar.', '');
    const staff = $<HTMLSelectElement>('#b-staff');
    const extra = $$<HTMLInputElement>('[data-label]').map((i) => (i.value.trim() ? `\n${i.dataset.label}: ${i.value.trim()}` : '')).join('');
    const name = $<HTMLInputElement>('#b-name')!.value.trim() || '(sin nombre)';
    send(
      `${D.msg.book ?? 'Hola, quiero pedir una cita:'}\nServicio: ${$<HTMLSelectElement>('#b-svc')!.value}` +
        (staff && staff.value !== 'Cualquiera' ? `\nCon: ${staff.value}` : '') +
        `\nDía: ${d.label}\nHora: ${h12(picked)}\nNombre: ${name}${extra}`,
    );
  });
}
