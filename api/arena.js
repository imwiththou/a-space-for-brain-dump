const USERNAME = 'imwiththou';

export default async function handler(_request, response) {
  const blocks = [];
  const token = process.env.ARENA_ACCESS_TOKEN;

  try {
    // Authenticated responses can include private blocks. Only publish public ones,
    // and inspect a bounded number of pages when private blocks appear first.
    for (let page = 1; page <= (token ? 3 : 1) && blocks.length < 12; page++) {
      const url = new URL(`https://api.are.na/v3/users/${USERNAME}/contents`);
      url.search = new URLSearchParams({ per: token ? '24' : '12', page: String(page), type: 'Block', sort: 'created_at_desc' }).toString();
      const headers = { 'User-Agent': 'A-Space-for-Brain-Dump/1.0 (+https://imwiththou.com)' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const result = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
      if (!result.ok) throw new Error(`Are.na returned ${result.status}`);
      const body = await result.json();
      if (!Array.isArray(body.data)) throw new Error('Unexpected Are.na response');
      blocks.push(...body.data.filter((block) => block.visibility === 'public'));
      if (!body.meta?.has_more_pages) break;
    }

    // Send only the fields needed by the public preview.
    const data = blocks.slice(0, 12).map(({ id, type, title, content, description, image, embed }) => ({
      id, type, title,
      content: content ? { plain: content.plain } : null,
      description: description ? { plain: description.plain } : null,
      image: image ? { src: image.src, small: image.small, alt_text: image.alt_text } : null,
      embed: embed ? { thumbnail_url: embed.thumbnail_url } : null,
    }));
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=300');
    response.status(200).json({ data });
  } catch (error) {
    console.error('Could not load Are.na blocks:', error);
    response.setHeader('Cache-Control', 'no-store');
    response.status(502).json({ error: 'Recent blocks are unavailable.' });
  }
}
