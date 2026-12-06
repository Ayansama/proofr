import type { ProfileFacts } from "./profile";

export type MatchCandidate = {
  slug: string; name: string; sector: string; city: string | null;
  description: string; reason: string; founderName: string; founderRole: string;
  founderBackground: string | null; companySource: string; founderSource: string;
};

const words = (value: string) => new Set(value.toLowerCase().match(/[a-z0-9]+/g) ?? []);
const overlap = (terms: string[], evidence: string) => {
  const reference = words(evidence);
  return terms.filter((term) => {
    const tokens = [...words(term)];
    return tokens.length > 0 && tokens.every((word) => reference.has(word));
  });
};

export function rankFounders(profile: ProfileFacts, candidates: MatchCandidate[]) {
  return candidates.map((candidate) => {
    const companyText = `${candidate.sector} ${candidate.description} ${candidate.reason}`;
    const sector = overlap(profile.interests, candidate.sector);
    const roles = overlap(profile.targetRoles, companyText);
    const skills = overlap(profile.skills, companyText);
    const background = candidate.founderBackground ?? "";
    const shared = overlap([...profile.education, ...profile.employers], background);
    const location = profile.preferredCity && candidate.city?.toLowerCase() === profile.preferredCity.toLowerCase();
    const score = (sector.length ? 30 : 0) + (roles.length ? 25 : 0) + (skills.length ? 20 : 0) + (shared.length ? 15 : 0) + (location ? 10 : 0);
    const reasons = [
      ...sector.map((value) => `Sector interest: ${value}`),
      ...roles.map((value) => `Role signal in company description: ${value}`),
      ...skills.map((value) => `Skill signal in company description: ${value}`),
      ...shared.map((value) => `Background mention: ${value}`),
      ...(location ? [`Preferred city: ${candidate.city}`] : []),
    ];
    return { ...candidate, score, reasons };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name) || a.founderName.localeCompare(b.founderName));
}
