import SectionHeader from '@/components/ui/SectionHeader';
import TeamCard from '@/components/team/TeamCard';
import { getTeamMembers, getCurrentCohort, formatCohort, urlFor } from '@/lib/sanity';

export default async function TeamSection({ showHeader = true }: { showHeader?: boolean }) {
  const [teamMembers, cohort] = await Promise.all([getTeamMembers(), getCurrentCohort()]);
  const cohortLabel = formatCohort(cohort);
  const title = `EXECUTIVE TEAM${cohortLabel ? ` ${cohortLabel}` : ''}`;

  return (
    <section className={`${showHeader ? 'py-20' : 'pb-20'} max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-[150px]`}>
      {showHeader && <SectionHeader title={title} arrowHref="/team" />}
      <ul className="grid grid-cols-2 min-[780px]:grid-cols-3 min-[1100px]:grid-cols-4 gap-x-3 gap-y-11 min-[780px]:gap-x-6 min-[780px]:gap-y-10">
        {teamMembers.map((member: any, i: number) => (
          <TeamCard
            key={member._id}
            index={i}
            name={member.name}
            role={member.role}
            domain={member.domain}
            // Square crop honours the hotspot set in Studio
            photoUrl={member.photo ? urlFor(member.photo).width(400).height(400).fit('crop').url() : undefined}
            links={{
              instagram: member.instagram,
              github: member.github,
              linkedin: member.linkedin,
              personalSite: member.personalSite,
            }}
          />
        ))}
      </ul>
    </section>
  );
}
