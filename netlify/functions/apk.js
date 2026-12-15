// Serves the newest HTAB APK from the GitHub release through this domain,
// so a download never sends the visitor to github.com. Version-agnostic:
// the release and its .apk asset are looked up on every request.
const RELEASES = 'https://api.github.com/repos/801012801012/tabgo/releases?per_page=100';

exports.handler = async () => {
  try {
    const res = await fetch(RELEASES, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'htab-site' },
    });
    if (!res.ok) return { statusCode: 502, body: 'release lookup failed' };
    const releases = await res.json();
    if (!Array.isArray(releases)) return { statusCode: 502, body: 'unexpected release payload' };
    const release = releases.find((r) => r && !r.draft && !r.prerelease);
    const asset = release && Array.isArray(release.assets)
      ? release.assets.find((a) => a && /\.apk$/i.test(a.name || '') && a.browser_download_url)
      : null;
    if (!asset) return { statusCode: 404, body: 'no apk in the latest release' };
    const file = await fetch(asset.browser_download_url, { redirect: 'follow' });
    if (!file.ok) return { statusCode: 502, body: 'apk fetch failed' };
    const buf = Buffer.from(await file.arrayBuffer());
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="' + asset.name + '"',
        'Content-Length': String(buf.length),
        'Cache-Control': 'public, max-age=300',
      },
      body: buf.toString('base64'),
      isBase64Encoded: true,
    };
  } catch (e) {
    return { statusCode: 502, body: 'download proxy error' };
  }
};
