export const loginPage = { title: 'Đăng nhập', description: 'Đăng nhập vào Lab An Toàn Số.' };
export const registerPage = { title: 'Đăng ký', description: 'Tạo tài khoản Lab An Toàn Số.' };

export function authForm(mode, { escape, username = '', error = '', registered = false }) {
  const registering = mode === 'register';
  const title = registering ? registerPage.title : loginPage.title;
  const notice = error ? `<p class="auth-notice auth-error" role="alert" tabindex="-1" autofocus>${escape(error)}</p>` :
    registered ? '<p class="auth-notice" role="status">Đã tạo tài khoản. Bạn có thể đăng nhập.</p>' : '';
  return `
    <section class="auth-card" aria-labelledby="auth-title">
      <h1 class="page-heading" id="auth-title">${title}</h1>
      ${notice}
      <form class="auth-form" action="/api/auth/${mode}" method="post">
        <div class="auth-field">
          <label for="username">Tên đăng nhập</label>
          <input id="username" name="username" value="${escape(username)}" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="32" required${registering ? ' aria-describedby="username-hint"' : ''}>
          ${registering ? '<small id="username-hint">3–32 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.</small>' : ''}
        </div>
        <div class="auth-field">
          <label for="password">Mật khẩu</label>
          <input id="password" name="password" type="password" autocomplete="${registering ? 'new-password' : 'current-password'}" maxlength="256" required${registering ? ' aria-describedby="password-hint"' : ''}>
          ${registering ? '<small id="password-hint">Từ 15 đến 128 ký tự.</small>' : ''}
        </div>
        ${registering ? `<div class="auth-field">
          <label for="password-confirm">Nhập lại mật khẩu</label>
          <input id="password-confirm" name="passwordConfirm" type="password" autocomplete="new-password" maxlength="256" required>
        </div>` : ''}
        <button class="button button-primary" type="submit">${title}</button>
      </form>
      <div class="auth-links">
        <p>${registering ? 'Đã có tài khoản? <a href="/login.html">Đăng nhập</a>' : 'Chưa có tài khoản? <a href="/register.html">Đăng ký</a>'}</p>
        ${registering ? '' : '<p class="auth-help">Quên mật khẩu? Hãy liên hệ quản trị viên.</p>'}
      </div>
    </section>`;
}
