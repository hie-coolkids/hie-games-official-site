/* ==============================================
   HIE GAMES - Common JavaScript
   Version: 1.3
   Last Updated: 2026-01-14
   変更点: ポップアップ×ボタン対応
   ============================================== */

/* ==============================================
   Language Manager
   言語切替機能の管理
   ============================================== */
const LanguageManager = {
  // キャッシュされた翻訳データ
  translations: {},
  
  // 現在の言語を取得
  getCurrentLang() {
    return localStorage.getItem('hie-games-lang') || this.detectBrowserLang();
  },
  
  // ブラウザの言語を検出
  detectBrowserLang() {
    const browserLang = navigator.language || navigator.userLanguage;
    return browserLang.startsWith('ja') ? 'ja' : 'en';
  },
  
  // 言語を設定
  setLang(lang) {
    localStorage.setItem('hie-games-lang', lang);
    this.applyLang(lang);
  },
  
  // 言語を切り替え
  toggleLang() {
    const currentLang = this.getCurrentLang();
    const newLang = currentLang === 'ja' ? 'en' : 'ja';
    this.setLang(newLang);
  },
  
  // 言語をDOMに適用
  async applyLang(lang) {
    try {
      // キャッシュがあればそれを使用
      if (!this.translations[lang]) {
        const response = await fetch(`lang/${lang}.json`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        this.translations[lang] = await response.json();
      }
      
      const translations = this.translations[lang];
      
      // data-lang属性を持つ全要素を更新
      document.querySelectorAll('[data-lang]').forEach(element => {
        const key = element.getAttribute('data-lang');
        const value = this.getNestedValue(translations, key);
        if (value) {
          // alt属性の場合
          if (element.hasAttribute('alt')) {
            element.setAttribute('alt', value);
          } else {
            // HTMLタグを含む場合はinnerHTMLを使用
            if (value.includes('<br>') || value.includes('<br/>') || value.includes('<br />')) {
              element.innerHTML = value;
            } else {
              element.textContent = value;
            }
          }
        }
      });
      
      // 言語ボタンの表示を更新
      this.updateLangButton(lang);
      
      // html要素のlang属性を更新
      document.documentElement.lang = lang;
      
    } catch (error) {
      console.error('言語ファイルの読み込みに失敗しました:', error);
    }
  },
  
  // ネストされたキーから値を取得（例: "top.message_line1"）
  getNestedValue(obj, key) {
    return key.split('.').reduce((o, k) => (o || {})[k], obj);
  },
  
  // 言語ボタンの表示を更新
  updateLangButton(lang) {
    const jaSpan = document.querySelector('.lang-ja');
    const enSpan = document.querySelector('.lang-en');
    
    if (jaSpan && enSpan) {
      jaSpan.classList.toggle('active', lang === 'ja');
      enSpan.classList.toggle('active', lang === 'en');
    }
  }
};

/* ==============================================
   Popup Manager
   ポップアップ機能の管理
   ============================================== */
const PopupManager = {
  // ポップアップを表示
  show(popupId) {
    const popup = document.getElementById(popupId);
    if (popup) {
      popup.classList.remove('hidden');
      document.body.style.overflow = 'hidden'; // スクロール無効化
    }
  },
  
  // ポップアップを非表示
  hide(popupId) {
    const popup = document.getElementById(popupId);
    if (popup) {
      popup.classList.add('hidden');
      // top-pageクラスがある場合はoverflow: hiddenを維持
      if (!document.body.classList.contains('top-page')) {
        document.body.style.overflow = '';
      }
    }
  },
  
  // すべてのポップアップを閉じる
  hideAll() {
    document.querySelectorAll('.popup:not(.hidden)').forEach(popup => {
      this.hide(popup.id);
    });
  },
  
  // 初期化
  init() {
    // トリガー要素のイベントリスナー
    document.querySelectorAll('[data-popup-trigger]').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const triggerType = trigger.getAttribute('data-popup-trigger');
        if (triggerType === 'hie') {
          this.show('hie-popup');
        } else {
          this.show('about-popup');
        }
      });
    });
    
    // オーバーレイクリックで閉じる
    document.querySelectorAll('.popup-overlay').forEach(overlay => {
      overlay.addEventListener('click', () => {
        const popup = overlay.closest('.popup');
        if (popup) {
          this.hide(popup.id);
        }
      });
    });
    
    // ×ボタンで閉じる
    document.querySelectorAll('.popup-close').forEach(closeBtn => {
      closeBtn.addEventListener('click', () => {
        const popup = closeBtn.closest('.popup');
        if (popup) {
          this.hide(popup.id);
        }
      });
    });
    
    // Escキーで閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.hideAll();
      }
    });
  }
};

/* ==============================================
   Initialize Language
   言語機能の初期化
   ============================================== */
function initLanguage() {
  const currentLang = LanguageManager.getCurrentLang();
  LanguageManager.applyLang(currentLang);
  
  // 言語切替ボタンのイベントリスナー
  const langToggle = document.getElementById('lang-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', () => {
      LanguageManager.toggleLang();
    });
  }
}

/* ==============================================
   DOMContentLoaded
   DOM読み込み完了時の初期化
   ============================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 言語機能の初期化
  initLanguage();
  
  // ポップアップ機能の初期化
  PopupManager.init();
  
  // bodyにloaded クラスを追加（アニメーション用）
  setTimeout(() => {
    document.body.classList.add('loaded');
  }, 100);
});
