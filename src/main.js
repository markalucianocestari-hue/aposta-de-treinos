import { createClient } from '@supabase/supabase-js';
import { createAssets, createDb } from './backend.js';
import { startApp } from './app.js';
import './styles.css';

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
const box = document.getElementById('app');
const invite = new URLSearchParams(location.search).get('convite') || '';
const back = () => location.origin + location.pathname + (invite ? '?convite=' + encodeURIComponent(invite) : '');
let started = false, recovering = false;

const ERR = {
  invalid_credentials: 'E-mail ou senha incorretos.', email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos.',
  user_already_exists: 'Já existe uma conta com esse e-mail. Entre com ela.', weak_password: 'Escolha uma senha mais forte.',
  over_email_send_rate_limit: 'Muitos e-mails em pouco tempo. Tente mais tarde.', same_password: 'Use uma senha diferente da anterior.',
};
const text = (e) => ERR[e.code] || e.message || 'Algo deu errado. Tente de novo.';

function screen(title, intro, form) {
  box.innerHTML = `<section class="hero"><h1>${title}</h1><p class="p">${intro}</p></section><section><form id="auth" style="max-width:420px">${form}<p id="msg" role="status"></p></form></section>`;
}
const say = (m) => { const p = document.getElementById('msg'); if (p) p.textContent = m; };
const field = (id, label, extra) => `<label for="${id}">${label}<input id="${id}" name="${id}" required ${extra}></label>`;
const mail = field('email', 'E-mail', 'type="email" autocomplete="email"');

function submit(fn) {
  document.getElementById('auth').addEventListener('submit', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const buttons = [...e.target.querySelectorAll('button')], d = Object.fromEntries(new FormData(e.target));
    buttons.forEach((b) => (b.disabled = true));
    say('Um momento…');
    try { await fn(d, e.submitter?.value); } catch (err) { say(text(err)); }
    buttons.forEach((b) => (b.disabled = false));
  });
}
const check = ({ data, error }) => { if (error) throw error; return data; };

function login() {
  screen('Aposta de treinos 2027', invite ? 'Você foi convidado. Entre ou crie sua conta para assinar o contrato.' : 'Entre para ver o placar, registrar treinos e conferir o caixa.',
    mail + field('password', 'Senha', 'type="password" minlength="8" autocomplete="current-password"') +
    '<div class="row"><button class="m" value="in">Entrar</button><button value="up">Criar conta</button></div><button type="button" id="forgot">Esqueci a senha</button>');
  submit(async ({ email, password }, how) => {
    if (how === 'up') {
      const d = check(await sb.auth.signUp({ email, password, options: { emailRedirectTo: back() } }));
      if (!d.session) say('Enviamos um link para seu e-mail. Abra o link para confirmar a conta.');
    } else check(await sb.auth.signInWithPassword({ email, password }));
  });
  document.getElementById('forgot').onclick = () => {
    screen('Nova senha', 'Informe seu e-mail para receber um link e criar outra senha.', mail + '<button class="m">Enviar link</button>');
    submit(async ({ email }) => { check(await sb.auth.resetPasswordForEmail(email, { redirectTo: back() })); say('Se houver uma conta com esse e-mail, o link chega em instantes. Se não chegar, fale com o organizador.'); });
  };
}

function newPassword() {
  screen('Criar nova senha', 'Depois de salvar, você entra direto no app.', field('password', 'Nova senha', 'type="password" minlength="8" autocomplete="new-password"') + '<button class="m">Salvar senha</button>');
  submit(async ({ password }) => { check(await sb.auth.updateUser({ password })); recovering = false; await enter(); });
}

async function enter() {
  const { data } = await sb.auth.getSession();
  if (!data.session) return login();
  if (recovering) return newPassword();
  if (started) return;
  try {
    let role = check(await sb.rpc('my_role'));
    if (!role && invite) role = check(await sb.rpc('join_bet', { invite_code: invite }));
    if (!role) return join(check(await sb.rpc('has_organizer')));
    await open(data.session.user.id, role);
  } catch (e) {
    screen('Não consegui abrir a aposta', 'Confira a conexão e o convite.', '<button class="m">Tentar de novo</button><button type="button" id="out">Sair da conta</button>');
    say(text(e));
    submit(enter);
    document.getElementById('out').onclick = () => sb.auth.signOut();
  }
}

function join(hasOrganizer) {
  screen(hasOrganizer ? 'Falta o convite' : 'Você vai organizar?', hasOrganizer ? 'Abra o link que o organizador mandou ou cole o código.' : 'Ninguém organiza esta aposta ainda. O organizador define as regras e confirma os pagamentos.',
    (hasOrganizer ? field('code', 'Código do convite', 'autocomplete="off"') : '') + `<button class="m">${hasOrganizer ? 'Entrar no grupo' : 'Organizar a aposta'}</button>`);
  submit(async ({ code = null }) => { check(await sb.rpc('join_bet', { invite_code: code })); await enter(); });
}

async function open(uid, role) {
  if (started) return;
  started = true;
  try {
    const db = await createDb(sb, () => document.getElementById('toast').replaceChildren('Sem conexão. Os dados podem estar desatualizados.'));
    startApp({
      db, uid, owner: role === 'organizer', assets: createAssets(sb, uid),
      signOut: () => sb.auth.signOut(),
      inviteLink: async () => `${location.origin}${location.pathname}?convite=${check(await sb.from('invite').select('code').single()).code}`,
    });
  } catch (e) { started = false; throw e; }
}

sb.auth.onAuthStateChange((event) => {
  // Fora do callback, para não travar o cliente de login.
  setTimeout(() => {
    if (event === 'SIGNED_OUT') { if (started) location.reload(); else login(); }
    else if (event === 'PASSWORD_RECOVERY') { recovering = true; newPassword(); }
    else if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') enter();
  });
});
