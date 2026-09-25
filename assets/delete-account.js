// Exclusão de conta pelo site: POST /account/delete-request na API.
(function () {
  var api = (window.MFP_API_URL || '').replace(/\/+$/, '');
  var form = document.getElementById('delete-form');
  var message = document.getElementById('message');
  var submit = document.getElementById('submit');
  var codeField = document.getElementById('code-field');

  if (!api || api.indexOf('SEU_DOMINIO') !== -1) {
    form.classList.add('hidden');
    document.getElementById('unavailable').classList.remove('hidden');
    return;
  }

  function show(text, kind) {
    message.textContent = text;
    message.className = 'message ' + kind;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var email = form.email.value.trim();
    var password = form.password.value;
    var code = form.code.value.replace(/\s+/g, '').toLowerCase();

    if (!email || !password) return show('Informe e-mail e senha.', 'error');
    if (!document.getElementById('confirm').checked) {
      return show('Marque a confirmação para continuar.', 'error');
    }

    var body = { email: email, password: password };
    if (code) body.code = code;
    submit.disabled = true;
    show('Excluindo...', '');

    fetch(api + '/account/delete-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then(function (response) {
        if (response.status === 204) {
          form.reset();
          form.querySelectorAll('input, button').forEach(function (el) {
            el.disabled = true;
          });
          return show('Pronto. Sua conta e seus dados foram excluídos.', 'ok');
        }
        return response.json().then(function (data) {
          if (data && data.code === 'TWO_FACTOR_REQUIRED') {
            codeField.classList.remove('hidden');
            form.code.focus();
          }
          show((data && data.message) || 'Não foi possível excluir. Tente novamente.', 'error');
        });
      })
      .catch(function () {
        show('Não foi possível conectar. Verifique sua internet e tente de novo.', 'error');
      })
      .finally(function () {
        if (message.className.indexOf('ok') === -1) submit.disabled = false;
      });
  });
})();
