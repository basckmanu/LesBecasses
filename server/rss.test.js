import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildRss } from './rss.js';

const mockConfig = {
  title: 'Les Bécasses',
  description: 'Le podcast étudiant.',
  siteUrl: 'https://www.lesbecasses.fr',
  feedUrl: 'https://www.lesbecasses.fr/rss.xml',
  mediaBaseUrl: 'https://media.lesbecasses.fr',
  language: 'fr',
  author: 'Les Bécasses',
  ownerName: 'Chloé Fontes & Emilie Tombolato',
  ownerEmail: 'contact@lesbecasses.fr',
  coverUrl: 'https://media.lesbecasses.fr/cover.jpg',
  category: 'Society & Culture',
  explicit: false,
  podcastGuid: '917393e3-1b1e-5cef-ace4-edaa54e1f810',
  useOp3: true,
};

const mockEpisodes = [
  {
    id: 1,
    slug: 'ep-1-pilote',
    guid: '550e8400-e29b-41d4-a716-446655440001',
    title: 'Épisode 1 : Le lancement & les coulisses',
    summary: 'Présentation du projet <Les Bécasses> & de l’équipe.',
    status: 'published',
    published_at: '2026-12-10T08:00:00Z',
    audio_key: 'episodes/ep1.mp3',
    audio_bytes: 45123456,
    duration_sec: 2710,
    season: 1,
    episode_number: 1,
  },
  {
    id: 2,
    slug: 'ep-2-brouillon',
    guid: '550e8400-e29b-41d4-a716-446655440002',
    title: 'Épisode 2 (Brouillon)',
    summary: 'Ne doit pas apparaître dans le RSS.',
    status: 'draft',
    published_at: null,
    audio_key: 'episodes/ep2.mp3',
    audio_bytes: 12000000,
    duration_sec: 900,
    season: 1,
    episode_number: 2,
  },
];

describe('Module buildRss', () => {
  it('génère un XML valide et filtre les brouillons', () => {
    const xml = buildRss(mockEpisodes, mockConfig);
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(xml.includes('<title>Épisode 1 : Le lancement &amp; les coulisses</title>'));
    assert.ok(!xml.includes('Épisode 2 (Brouillon)'));
  });

  it('applique correctement le préfixe OP3 sur enclosure uniquement', () => {
    const xml = buildRss(mockEpisodes, mockConfig);
    assert.ok(xml.includes('url="https://op3.dev/e/media.lesbecasses.fr/episodes/ep1.mp3"'));
    assert.ok(xml.includes('length="45123456" type="audio/mpeg"'));
  });

  it('inclut les balises obligatoires Apple Podcasts et Podcasting 2.0', () => {
    const xml = buildRss(mockEpisodes, mockConfig);
    assert.ok(xml.includes('<guid isPermaLink="false">550e8400-e29b-41d4-a716-446655440001</guid>'));
    assert.ok(xml.includes('<podcast:guid>917393e3-1b1e-5cef-ace4-edaa54e1f810</podcast:guid>'));
    assert.ok(xml.includes('<itunes:email>contact@lesbecasses.fr</itunes:email>'));
  });
});
