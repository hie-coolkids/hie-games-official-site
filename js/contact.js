/* ==============================================
   HIE GAMES - Contact Page JavaScript
   Version: 1.0
   ============================================== */

document.addEventListener('DOMContentLoaded', () => {
  // スパム対策：JSが動く環境でだけ入力される「フォームを開いた時刻」
  // （JSを実行しない機械的なbotはこの値が空のまま送信してくる）
  const formTs = document.getElementById('form-ts');
  if (formTs) formTs.value = Date.now();

  // contact.php からのリダイレクト結果（?sent=1 / ?sent=0）をポップアップで表示
  const params = new URLSearchParams(window.location.search);
  const sent = params.get('sent');

  if (sent !== null) {
    const successText = document.getElementById('sent-success-text');
    const errorText = document.getElementById('sent-error-text');

    if (sent === '1') {
      if (successText) successText.classList.remove('hidden');
      if (errorText) errorText.classList.add('hidden');
      const form = document.getElementById('contact-form');
      if (form) form.reset();
    } else {
      if (successText) successText.classList.add('hidden');
      if (errorText) errorText.classList.remove('hidden');
    }

    if (typeof PopupManager !== 'undefined') {
      PopupManager.show('sent-popup');
    }

    // リロード時に同じ結果が再表示されないよう、URLから ?sent= を消しておく
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // 二重送信防止
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', () => {
      const submitBtn = form.querySelector('#confirm-view button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '送信中…';
      }
    });
  }

  // ==============================================
  // 入力 → 確認 → 送信 のステップ切り替え
  // ==============================================
  const formFields = document.getElementById('form-fields');
  const confirmView = document.getElementById('confirm-view');
  const reviewBtn = document.getElementById('review-btn');
  const editBtn = document.getElementById('edit-btn');
  const container = document.querySelector('.contact-container');
  const contactIntro = document.getElementById('contact-intro');

  if (form && formFields && confirmView && reviewBtn && editBtn) {
    reviewBtn.addEventListener('click', () => {
      // ネイティブのバリデーション（必須項目・メール形式）を実行
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // 確認画面へ値を転記（textContentのみ使用しHTML挿入を避ける）
      const emptyPlaceholder = '－';
      const nameVal = document.getElementById('name').value;
      const emailVal = document.getElementById('email').value;
      const phoneVal = document.getElementById('phone').value;
      const companyVal = document.getElementById('company').value;
      const messageVal = document.getElementById('message').value;
      const categorySelect = document.getElementById('category');
      const categoryLabel = categorySelect.options[categorySelect.selectedIndex].text;

      document.getElementById('confirm-name').textContent = nameVal;
      document.getElementById('confirm-email').textContent = emailVal;
      document.getElementById('confirm-phone').textContent = phoneVal || emptyPlaceholder;
      document.getElementById('confirm-company').textContent = companyVal || emptyPlaceholder;
      document.getElementById('confirm-category').textContent = categoryLabel;
      document.getElementById('confirm-message').textContent = messageVal;

      if (contactIntro) contactIntro.classList.add('hidden');
      formFields.classList.add('hidden');
      confirmView.classList.remove('hidden');
      if (container) container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    editBtn.addEventListener('click', () => {
      confirmView.classList.add('hidden');
      formFields.classList.remove('hidden');
      if (contactIntro) contactIntro.classList.remove('hidden');
      if (container) container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
});
