function escapeXml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc2822(dateStr) {
  const date = dateStr ? new Date(dateStr) : new Date();
  return isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}

export function buildRss(episodes = [], config) {
  const {
    title,
    description,
    siteUrl,
    feedUrl,
    mediaBaseUrl,
    language = 'fr',
    author,
    ownerName,
    ownerEmail,
    coverUrl,
    category,
    subcategory,
    explicit = false,
    podcastGuid,
    useOp3 = true,
  } = config;

  const publishedEpisodes = episodes
    .filter((ep) => ep.status === 'published' && ep.audio_key)
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at));

  const cleanSiteUrl = siteUrl.replace(/\/$/, '');
  const cleanMediaUrl = mediaBaseUrl.replace(/\/$/, '');

  const itemsXml = publishedEpisodes
    .map((ep) => {
      const cleanKey = ep.audio_key.replace(/^\//, '');
      const rawAudioUrl = `${cleanMediaUrl}/${cleanKey}`;
      const enclosureUrl = useOp3
        ? `https://op3.dev/e/${rawAudioUrl.replace(/^https?:\/\//, '')}`
        : rawAudioUrl;

      const episodeLink = `${cleanSiteUrl}/episodes/${encodeURIComponent(ep.slug)}`;

      const optionalTags = [
        ep.duration_sec != null ? `      <itunes:duration>${Math.round(ep.duration_sec)}</itunes:duration>` : '',
        ep.season != null ? `      <itunes:season>${ep.season}</itunes:season>` : '',
        ep.episode_number != null ? `      <itunes:episode>${ep.episode_number}</itunes:episode>` : '',
      ]
        .filter(Boolean)
        .join('\n');

      return `    <item>
      <title>${escapeXml(ep.title)}</title>
      <link>${escapeXml(episodeLink)}</link>
      <guid isPermaLink="false">${escapeXml(ep.guid)}</guid>
      <pubDate>${toRfc2822(ep.published_at)}</pubDate>
      <description>${escapeXml(ep.summary)}</description>
      <itunes:summary>${escapeXml(ep.summary)}</itunes:summary>
      <itunes:author>${escapeXml(author)}</itunes:author>
      <itunes:explicit>${explicit ? 'true' : 'false'}</itunes:explicit>
      <enclosure url="${escapeXml(enclosureUrl)}" length="${ep.audio_bytes || 0}" type="audio/mpeg" />
${optionalTags}
    </item>`;
    })
    .join('\n');

  const categoryXml = subcategory
    ? `    <itunes:category text="${escapeXml(category)}">
      <itunes:category text="${escapeXml(subcategory)}" />
    </itunes:category>`
    : `    <itunes:category text="${escapeXml(category)}" />`;

  const podcastGuidXml = podcastGuid
    ? `    <podcast:guid>${escapeXml(podcastGuid)}</podcast:guid>\n`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
  xmlns:podcast="https://podcastindex.org/namespace/1.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(cleanSiteUrl)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(description)}</description>
    <language>${escapeXml(language)}</language>
    <itunes:author>${escapeXml(author)}</itunes:author>
    <itunes:summary>${escapeXml(description)}</itunes:summary>
    <itunes:type>episodic</itunes:type>
    <itunes:explicit>${explicit ? 'true' : 'false'}</itunes:explicit>
    <itunes:owner>
      <itunes:name>${escapeXml(ownerName || author)}</itunes:name>
      <itunes:email>${escapeXml(ownerEmail)}</itunes:email>
    </itunes:owner>
    <itunes:image href="${escapeXml(coverUrl)}" />
${categoryXml}
${podcastGuidXml}${itemsXml}
  </channel>
</rss>`;
}
