import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: '2024-01-01',
  useCdn: false,
})

const builder = imageUrlBuilder(client)

export function urlFor(source: any) {
  return builder.image(source)
}

const NO_CACHE = { cache: 'no-store' } as const

export type Cohort = { _id?: string; label?: string; startYear?: number; endYear?: number; isCurrent?: boolean };

// Formats a cohort into a short "25/26" label; falls back to its `label` field.
export function formatCohort(cohort: Cohort | null | undefined): string {
  if (!cohort) return '';
  if (cohort.startYear) {
    const end = cohort.endYear ?? cohort.startYear + 1;
    return `${String(cohort.startYear).slice(-2)}/${String(end).slice(-2)}`;
  }
  return cohort.label ?? '';
}

// Queries
export async function getProjects() {
    return client.fetch(`
      *[_type == "project"] | order(_createdAt desc) {
        _id,
        title,
        slug,
        description,
        shortDescription,
        thumbnail,
        techStack,
        githubUrl,
        liveUrl,
        author
      }
    `, {}, NO_CACHE)
  }

  export async function getProjectBySlug(slug: string) {
    return client.fetch(`
      *[_type == "project" && slug.current == $slug][0] {
        _id,
        title,
        slug,
        description,
        shortDescription,
        thumbnail,
        techStack,
        githubUrl,
        liveUrl,
        author
      }
    `, { slug }, NO_CACHE)
  }

  export async function getPosts() {
    return client.fetch(`
      *[_type == "post"] | order(publishedAt desc) {
        _id,
        title,
        slug,
        thumbnail,
        "author": author->name,
        publishedAt,
        body
      }
    `, {}, NO_CACHE)
  }

  export async function getPostBySlug(slug: string) {
    return client.fetch(`
      *[_type == "post" && slug.current == $slug][0] {
        _id,
        title,
        slug,
        thumbnail,
        "author": author->name,
        publishedAt,
        body
      }
    `, { slug }, NO_CACHE)
  }

  export async function getCurrentCohort() {
    return client.fetch(`
      *[_type == "teamCohort" && isCurrent == true] | order(startYear desc)[0] {
        _id,
        label,
        startYear,
        endYear
      }
    `, {}, NO_CACHE)
  }

  // Cohorts that have at least one member, newest first — feeds the team page year dropdown.
  export async function getCohorts() {
    return client.fetch(`
      *[_type == "teamCohort" && count(*[_type == "teamMember" && references(^._id)]) > 0] | order(startYear desc) {
        _id,
        label,
        startYear,
        endYear,
        isCurrent
      }
    `, {}, NO_CACHE)
  }

  // No cohortId → current cohort's members.
  export async function getTeamMembers(cohortId?: string) {
    const filter = cohortId ? 'cohort._ref == $cohortId' : 'cohort->isCurrent == true'
    return client.fetch(`
      *[_type == "teamMember" && ${filter}] | order(isLead desc, displayOrder asc) {
        _id,
        name,
        role,
        domain,
        photo,
        displayOrder,
        instagram,
        github,
        linkedin,
        personalSite
      }
    `, { cohortId: cohortId ?? null }, NO_CACHE)
  }

  export async function getSiteSettings() {
    return client.fetch(
      `*[_type == "siteSettings" && _id == "siteSettings"][0] {
        tagline,
        contactEmail,
        social {
          instagram,
          github,
          linkedin,
          twitter,
          facebook
        }
      }`,
      {},
      NO_CACHE,
    )
  }

  export async function getHistoryEvents() {
    return client.fetch(`
      *[_type == "historyEvent"] | order(startYear desc, order desc) {
        _id,
        title,
        description,
        startYear,
        endYear,
        image,
        order
      }
    `, {}, NO_CACHE)
  }