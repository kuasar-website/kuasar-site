import { factories } from '@strapi/strapi';

const UID = 'api::person.person';

/**
 * `linkedinUrl` is `private`, so no Content API caller can read, filter or sort on a current
 * member's address. The list adds it back for published alumni only, the people whose link
 * the site shows (design/content-model.md, People).
 */
export default factories.createCoreController(UID, ({ strapi }) => ({
  async find(ctx) {
    const { data, meta } = (await super.find(ctx)) as { data: { documentId: string }[]; meta: unknown };
    const alumni = await strapi.documents(UID).findMany({
      filters: { documentId: { $in: data.map((row) => row.documentId) }, membership: 'alumni' },
      fields: ['linkedinUrl'],
      status: 'published',
      limit: -1,
    });
    const links = new Map(alumni.map((row) => [row.documentId, row.linkedinUrl]));
    return {
      data: data.map((row) => (links.has(row.documentId) ? { ...row, linkedinUrl: links.get(row.documentId) } : row)),
      meta,
    };
  },
}));
