/* ==============================================
   HIE GAMES - Top Page JavaScript
   Version: 1.3
   Last Updated: 2026-01-14
   変更点: 時間変化ギミック（夜空/朝焼け）、星、流れ星
   
   時間変化の意味:
   - 19:00〜7:00（夜空）：物語を作っている最中
   - 7:00〜19:00（朝焼け）：物語が発表される間近
   ============================================== */

/* ==============================================
   Time of Day Detection
   時間帯を判定
   ============================================== */
function getTimeOfDay() {
  const hour = new Date().getHours();
  
  // 7:00〜18:59 → dawn（朝焼け）：物語が発表される間近
  // 19:00〜6:59 → night（夜空）：物語を作っている最中
  if (hour >= 7 && hour < 19) {
    return 'dawn';
  } else {
    return 'night';
  }
}

/* ==============================================
   Star Creation
   星を生成（夜空モード用）
   ============================================== */
function createStars(count = 100) {
  const container = document.getElementById('stars-container');
  if (!container) return;
  
  // 既存の星をクリア
  container.innerHTML = '';
  
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${Math.random() * 3}s`;
    star.style.animationDuration = `${2 + Math.random() * 3}s`;
    
    // 星のサイズをランダムに
    const size = Math.random() * 2 + 1;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    
    container.appendChild(star);
  }
}

/* ==============================================
   Shooting Star Creation
   流れ星を生成
   ============================================== */
function createShootingStar() {
  const container = document.getElementById('stars-container');
  if (!container) return;
  
  const star = document.createElement('div');
  star.className = 'shooting-star';
  
  // ランダムな開始位置（上部から）
  star.style.left = `${Math.random() * 80 + 10}%`;
  star.style.top = `${Math.random() * 30}%`;
  
  container.appendChild(star);
  
  // アニメーション終了後に削除
  setTimeout(() => star.remove(), 1500);
}

/* ==============================================
   Shooting Stars Manager
   流れ星を定期的に発生
   ============================================== */
let shootingStarInterval = null;

function startShootingStars() {
  if (shootingStarInterval) clearInterval(shootingStarInterval);
  
  // 最初の流れ星（3秒後）
  setTimeout(createShootingStar, 3000);
  
  // 5〜15秒ごとにランダムに発生
  shootingStarInterval = setInterval(() => {
    createShootingStar();
  }, 5000 + Math.random() * 10000);
}

function stopShootingStars() {
  if (shootingStarInterval) {
    clearInterval(shootingStarInterval);
    shootingStarInterval = null;
  }
}

/* ==============================================
   Apply Time of Day Background
   時間帯に応じた背景を適用
   ============================================== */
function applyTimeOfDay() {
  const timeOfDay = getTimeOfDay();
  const main = document.getElementById('top-main');
  const starsContainer = document.getElementById('stars-container');
  
  if (!main) return;
  
  if (timeOfDay === 'night') {
    // 夜空モード：物語を作っている最中
    main.classList.add('sky-night');
    main.classList.remove('sky-dawn');
    createStars(100);
    startShootingStars();
    
    console.log('🌙 夜空モード：物語を作っている最中...');
  } else {
    // 朝焼けモード：物語が発表される間近
    main.classList.add('sky-dawn');
    main.classList.remove('sky-night');
    
    // 朝焼けモードでは星を非表示
    if (starsContainer) starsContainer.innerHTML = '';
    stopShootingStars();
    
    console.log('🌅 朝焼けモード：物語が発表される間近...');
  }
}

/* ==============================================
   CTA Button Mobile Support
   CTAボタンのモバイル対応
   ============================================== */
function initCTAButton() {
  const ctaButton = document.querySelector('.cta-button');
  
  if (ctaButton) {
    // タッチデバイス対応
    ctaButton.addEventListener('touchstart', function(e) {
      this.classList.add('touched');
    }, { passive: true });
    
    ctaButton.addEventListener('touchend', function(e) {
      this.classList.remove('touched');
    }, { passive: true });
    
    // キーボード対応（アクセシビリティ）
    ctaButton.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.click();
      }
    });
  }
}

/* ==============================================
   Initialization
   初期化
   ============================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 時間帯に応じた背景を適用
  applyTimeOfDay();
  
  // CTAボタンの初期化
  initCTAButton();
  
  // bodyにloadedクラスを追加（フェードイン用）
  setTimeout(() => {
    document.body.classList.add('loaded');
  }, 100);
});

/* ==============================================
   Debug: 時間帯を手動で切り替えるテスト用関数
   （開発時のみ使用）
   ============================================== */
function debugSetTimeOfDay(mode) {
  const main = document.getElementById('top-main');
  const starsContainer = document.getElementById('stars-container');
  
  if (!main) return;
  
  if (mode === 'night') {
    main.classList.add('sky-night');
    main.classList.remove('sky-dawn');
    createStars(100);
    startShootingStars();
    console.log('🌙 デバッグ：夜空モードに切り替えました');
  } else if (mode === 'dawn') {
    main.classList.add('sky-dawn');
    main.classList.remove('sky-night');
    if (starsContainer) starsContainer.innerHTML = '';
    stopShootingStars();
    console.log('🌅 デバッグ：朝焼けモードに切り替えました');
  }
}

// コンソールから呼び出し可能にする
window.debugSetTimeOfDay = debugSetTimeOfDay;
