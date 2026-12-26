/**
 * Notifies IndexNow (Bing, Yandex, Seznam, Naver, and participating engines)
 * that SharePlate's public URLs have been created or updated.
 *
 * Run AFTER deploying to production:
 *   npm run indexnow
 */
const HOST = 'shareplate.online';
const KEY = 'bd6195022dd24dc87c5c15c2961cb712';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/how-it-works`,
  `https://${HOST}/impact`,
  `https://${HOST}/about`,
  `https://${HOST}/leaderboard`,
  `https://${HOST}/flow-map`,
  `https://${HOST}/heatmap`,
  `https://${HOST}/terms`,
  `https://${HOST}/privacy`,
];

async function main() {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: URL_LIST,
    }),
  });

  const body = await res.text();
  if (!res.ok) {
    console.error(`[indexnow] Failed (${res.status}): ${body || res.statusText}`);
    process.exit(1);
  }
  console.log(`[indexnow] Submitted ${URL_LIST.length} URLs (HTTP ${res.status}).`);
}

main().catch((err) => {
  console.error('[indexnow] Error:', err);
  process.exit(1);
});
