/**
 * auth.js
 * Login com e-mail e senha via Supabase Auth.
 * A proteção real dos dados está nas políticas RLS (supabase/schema.sql).
 */

const Auth = (() => {

  function showLogin(msg = '') {
    document.body.classList.add('logged-out');
    document.getElementById('login-error').textContent = msg;
  }

  function showApp() {
    document.body.classList.remove('logged-out');
    document.getElementById('login-error').textContent = '';
  }

  function translate(error) {
    if (error.code === 'invalid_credentials' || /invalid login/i.test(error.message)) return 'E-mail ou senha incorretos.';
    if (error.code === 'email_not_confirmed') return 'Este e-mail ainda não foi confirmado no Supabase.';
    if (error.status === 429) return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
    if (/fetch/i.test(error.message)) return 'Não foi possível conectar ao Supabase.';
    return 'Erro ao entrar: ' + error.message;
  }

  /** Libera o app só se o usuário estiver em crm_members */
  async function enter(user) {
    const { data, error } = await App.db
      .from('crm_members').select('user_id').eq('user_id', user.id).maybeSingle();

    if (error) { showLogin(translate(error)); return; }
    if (!data) {
      await App.db.auth.signOut({ scope: 'local' });
      showLogin('Este usuário não tem acesso ao CRM.');
      return;
    }
    showApp();
    await App.reload();
  }

  async function login(event) {
    event.preventDefault();
    const btn = document.getElementById('btn-login');
    const pass = document.getElementById('login-password');
    btn.disabled = true;
    btn.textContent = 'Entrando...';
    document.getElementById('login-error').textContent = '';
    try {
      const { data, error } = await App.db.auth.signInWithPassword({
        email: document.getElementById('login-email').value.trim(),
        password: pass.value,
      });
      if (error) { showLogin(translate(error)); return; }
      pass.value = '';
      await enter(data.user);
    } catch (err) {
      showLogin(translate(err));
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar';
    }
  }

  async function logout() {
    await App.db.auth.signOut({ scope: 'local' });
    location.reload(); // limpa os leads da memória e da tela
  }

  /** Retoma a sessão salva ou mostra o login */
  async function start() {
    // Sessão expirada ou encerrada em outra aba
    App.db.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT' && !document.body.classList.contains('logged-out')) location.reload();
    });
    const { data, error } = await App.db.auth.getSession();
    if (error || !data.session) { showLogin(); return; }
    await enter(data.session.user);
  }

  return { start, login, logout };
})();
