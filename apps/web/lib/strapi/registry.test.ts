import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allTags, CACHE_TAGS, CONTENT_TYPES, pathsFor, previewPathFor } from './registry.ts';
import { EVENTS_CACHE_TAG } from '../events/data.ts';
import { SCHEDULE_CACHE_TAG } from '../schedule/data.ts';
import { SUMMIT_CACHE_TAG } from '../summit/data.ts';
import { NEWS_CACHE_TAG } from '../cms/announcements-data.ts';
import { PROJECT_PLATFORM_CACHE_TAG } from '../cms/project-platform-data.ts';
import { RESOURCES_CACHE_TAG } from '../cms/resources.ts';
import { PEOPLE_CACHE_TAG } from '../cms/people.ts';
import { PREVIEWABLE_UIDS } from '../../../cms/src/preview-url.ts';

test('registry covers exactly the content types a page reads, plus Sponsor', () => {
  assert.deepEqual(Object.keys(CONTENT_TYPES).sort(), [
    'api::announcement.announcement', 'api::galactic-summit.galactic-summit',
    'api::nebula-night.nebula-night', 'api::person.person', 'api::platform-project.platform-project', 'api::project-platform.project-platform',
    'api::resource.resource', 'api::schedule-event.schedule-event', 'api::sponsor.sponsor', 'api::stellar-talk.stellar-talk',
  ]);
});

test('merged loaders use the registry tags (no drift)', () => {
  assert.equal(EVENTS_CACHE_TAG, CACHE_TAGS.events);
  assert.equal(SCHEDULE_CACHE_TAG, CACHE_TAGS.schedule);
  assert.equal(SUMMIT_CACHE_TAG, CACHE_TAGS.summit);
  assert.equal(NEWS_CACHE_TAG, CACHE_TAGS.announcements);
  assert.equal(PROJECT_PLATFORM_CACHE_TAG, CACHE_TAGS.projectPlatform);
  assert.equal(RESOURCES_CACHE_TAG, CACHE_TAGS.resources);
  assert.equal(PEOPLE_CACHE_TAG, CACHE_TAGS.people);
});

test('paths cover both locales; Turkish fallback means both are always revalidated', () => {
  assert.deepEqual(pathsFor('api::stellar-talk.stellar-talk'), ['/en/events', '/tr/etkinlikler']);
  assert.deepEqual(pathsFor('api::schedule-event.schedule-event'), ['/en/schedule', '/tr/takvim']);
  assert.deepEqual(pathsFor('api::galactic-summit.galactic-summit'), ['/en/galactic-summit', '/tr/galactic-summit']);
  assert.deepEqual(pathsFor('api::announcement.announcement'), ['/en/news', '/tr/duyurular']);
  assert.deepEqual(pathsFor('api::person.person'), ['/en/team', '/tr/ekip', '/en/alumni', '/tr/mezunlar']);
  assert.deepEqual(pathsFor('api::project-platform.project-platform'), ['/en/projects', '/tr/projeler']);
  assert.deepEqual(pathsFor('api::platform-project.platform-project'), ['/en/projects', '/tr/projeler']);
  assert.deepEqual(pathsFor('api::resource.resource'), ['/en/resources', '/tr/kaynaklar']);
  assert.deepEqual(pathsFor('api::sponsor.sponsor'), []);
  assert.deepEqual(pathsFor('api::unknown.unknown'), []);
  assert.ok(allTags().includes('announcements') && allTags().includes('people'));
});

test('preview targets are derived from the registry only', () => {
  assert.equal(previewPathFor('api::schedule-event.schedule-event', 'tr'), '/tr/takvim');
  assert.equal(previewPathFor('api::sponsor.sponsor', 'en'), null);
  // The News route exists (launch/news), but preview stays off: the preview token is not
  // scoped to Announcement and the News loader is published-only. Enabling it is its own change.
  assert.equal(previewPathFor('api::announcement.announcement', 'en'), null, 'preview not enabled for Announcement');
  // Project Platform is published-only too (project-platform-page D7).
  assert.equal(previewPathFor('api::project-platform.project-platform', 'en'), null);
  assert.equal(previewPathFor('api::platform-project.platform-project', 'tr'), null);
  assert.equal(previewPathFor('api::resource.resource', 'en'), null);
});

test('CMS previewable list agrees with the registry', () => {
  const previewable = Object.entries(CONTENT_TYPES).filter(([, entry]) => entry.preview).map(([uid]) => uid).sort();
  assert.deepEqual([...PREVIEWABLE_UIDS].sort(), previewable);
});
