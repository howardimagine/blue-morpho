/* 訂閱送出:只有「2xx 且回應 JSON 的 ok === true」才算成功。
   網路錯誤、非 2xx、回應不是 JSON、或內容沒有 ok:true,一律回傳 false。 */
const SUBSCRIBE_FAIL_MSG = '訂閱沒有完成，請稍後再試';

async function subscribeRequest(email, nickname) {
  try {
    const res = await fetch('/subscribe', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, nickname })
    });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data && data.ok === true;
  } catch {
    return false;
  }
}
