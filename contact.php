<?php
/**
 * HIE GAMES - お問い合わせフォーム 送信処理
 * Version: 1.0
 *
 * ロリポップ！レンタルサーバー（PHP対応）向け。
 * mb_send_mail() を使ってサーバー内の PHP から直接メール送信する。
 * 外部サービス（Formspree等）への連携は不要。
 */

// 問い合わせ内容の送信先メールアドレス
define('CONTACT_TO_EMAIL', 'info@hie-games.com');

// 送信元（From）に使うアドレス。存在しないアドレス（noreply@等）だと
// 迷惑メール判定されやすいため、実在するinfo@をそのまま使う。
define('CONTACT_FROM_EMAIL', 'info@hie-games.com');
define('CONTACT_FROM_NAME', 'HIE GAMES 公式サイト');

// 送信完了後・エラー時の戻り先
define('REDIRECT_URL', 'contact.html');

/* ------------------------------------------------------------- */

mb_language('Japanese');
mb_internal_encoding('UTF-8');

function redirect_with_status($sent) {
  header('Location: ' . REDIRECT_URL . '?sent=' . ($sent ? '1' : '0'));
  exit;
}

// POST以外のアクセスは弾く
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: ' . REDIRECT_URL);
  exit;
}

// ハニーポット：botが埋めていたら何もせず成功扱いで返す（不審な相手に気づかせない）
if (!empty($_POST['website']) || !empty($_POST['subject'])) {
  redirect_with_status(true);
}

// タイムスタンプチェック：JSが値をセットするため、
// (a) 値が無い・数字じゃない → JSを実行しない機械的なbot
// (b) 3秒未満で送信 → フォームを読まずに即送信してくるbot
// のどちらも弾く
$formTs = isset($_POST['form_ts']) ? (float) $_POST['form_ts'] : 0;
$elapsedSeconds = $formTs > 0 ? (microtime(true) * 1000 - $formTs) / 1000 : -1;
if ($elapsedSeconds < 3) {
  redirect_with_status(true);
}

// 入力値の取得・サニタイズ
$name     = isset($_POST['name']) ? trim($_POST['name']) : '';
$email    = isset($_POST['email']) ? trim($_POST['email']) : '';
$phone    = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$company  = isset($_POST['company']) ? trim($_POST['company']) : '';
$category = isset($_POST['category']) ? trim($_POST['category']) : 'product';
$message  = isset($_POST['message']) ? trim($_POST['message']) : '';

$category_labels = [
  'product'  => '商品やサービスに関するご質問・ご意見',
  'business' => 'お仕事のご依頼・協業のご相談',
  'press'    => '取材・メディア関連のお問い合わせ',
  'recruit'  => '採用に関するお問い合わせ',
  'other'    => 'その他',
];
$category_label = $category_labels[$category] ?? 'その他';

// バリデーション
$errors = [];
if ($name === '') {
  $errors[] = 'name';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  $errors[] = 'email';
}
if ($message === '') {
  $errors[] = 'message';
}

if (!empty($errors)) {
  redirect_with_status(false);
}

// 入力内容の明細（管理者宛通知・問い合わせ主への自動返信の両方で共通利用。
// 双方に届く内容を必ず一致させるため、ここで1回だけ組み立てる）
$detail_block  = "---------------------------------------------\n";
$detail_block .= "お名前：" . $name . "\n";
$detail_block .= "メールアドレス：" . $email . "\n";
$detail_block .= "電話番号：" . ($phone !== '' ? $phone : '（記入なし）') . "\n";
$detail_block .= "会社名・所属：" . ($company !== '' ? $company : '（記入なし）') . "\n";
$detail_block .= "種別：" . $category_label . "\n";
$detail_block .= "---------------------------------------------\n\n";
$detail_block .= "【お問い合わせ内容】\n" . $message . "\n";

/* ---------------------------------------------
   1. 管理者（info@）宛の通知メール
   --------------------------------------------- */
// mb_send_mail() は mb_language('Japanese') 設定時、渡した件名を
// 自動でMIMEエンコードして送信する。ここで事前に mb_encode_mimeheader() を
// かけてしまうと二重エンコードになり、受信側で件名が
// "=?UTF-8?B?...?=" のまま生表示される不具合の原因になるため、
// 生のUTF-8文字列をそのまま渡す。
$subject = '【HIE GAMES】お問い合わせ（' . $category_label . '）';

$body = "HIE GAMES 公式サイトのお問い合わせフォームより送信されました。\n\n" . $detail_block;

// ヘッダー（From はドメイン所有アドレス、Reply-To に送信者アドレス）
$headers  = 'From: ' . mb_encode_mimeheader(CONTACT_FROM_NAME) . ' <' . CONTACT_FROM_EMAIL . ">\r\n";
$headers .= 'Reply-To: ' . $email . "\r\n";

$sent = mb_send_mail(CONTACT_TO_EMAIL, $subject, $body, $headers);

/* ---------------------------------------------
   2. 問い合わせ主への自動返信メール
   件名・冒頭挨拶文は仮文面。ボスが用意する正式文面が
   決まり次第、$autoreply_subject / $autoreply_greeting を差し替える。
   入力内容の明細（$detail_block）は管理者宛と完全に同一。
   --------------------------------------------- */
$autoreply_subject = '【HIE GAMES】お問い合わせありがとうございます';

$autoreply_greeting  = "この度はHIE GAMESへお問い合わせいただき、誠にありがとうございます。\n";
$autoreply_greeting .= "以下の内容で承りました。内容をご確認のうえ、担当より改めてご連絡いたします。\n\n";

$autoreply_body = $autoreply_greeting . $detail_block;

$autoreply_headers = 'From: ' . mb_encode_mimeheader(CONTACT_FROM_NAME) . ' <' . CONTACT_FROM_EMAIL . ">\r\n";

// 自動返信の送否は管理者宛通知の成否（$sent）には影響させない
// （通知メールが正しく送れていれば、問い合わせ自体は受理されたものとして扱う）
mb_send_mail($email, $autoreply_subject, $autoreply_body, $autoreply_headers);

redirect_with_status($sent);
