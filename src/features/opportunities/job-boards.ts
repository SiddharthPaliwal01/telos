/**
 * Private-sector job boards. Each builds a search URL from the user's role,
 * city and experience; we only link out (we never scrape these sites).
 */

export type JobSearch = { role: string; location: string; experience: string; remoteOnly: boolean };

type JobBoard = { name: string; note: string; url: (search: JobSearch) => string };

const slug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const q = encodeURIComponent;
const googleSite = (site: string, terms: string) =>
  `https://www.google.com/search?q=${q(`site:${site} ${terms}`)}`;

export const JOB_BOARDS: JobBoard[] = [
  {
    name: 'Naukri',
    note: 'Largest Indian job board',
    url: ({ role, location, experience }) => {
      const path = `${slug(role)}-jobs${location ? `-in-${slug(location)}` : ''}`;
      const params = new URLSearchParams({ k: role });
      if (location) params.set('l', location);
      if (experience) params.set('experience', experience);
      return `https://www.naukri.com/${path}?${params}`;
    },
  },
  {
    name: 'LinkedIn Jobs',
    note: 'Posted in the last week',
    url: ({ role, location, remoteOnly }) => {
      const params = new URLSearchParams({
        keywords: role,
        location: location || 'India',
        f_TPR: 'r604800',
      });
      if (remoteOnly) params.set('f_WT', '2');
      return `https://www.linkedin.com/jobs/search/?${params}`;
    },
  },
  {
    name: 'Indeed India',
    note: 'Posted in the last 7 days',
    url: ({ role, location, remoteOnly }) =>
      `https://in.indeed.com/jobs?${new URLSearchParams({ q: role, l: remoteOnly ? 'Remote' : location, fromage: '7' })}`,
  },
  {
    name: 'Google Jobs',
    note: 'Listings from many sites',
    url: ({ role, location, remoteOnly }) => {
      const where = remoteOnly ? 'remote India' : location ? `in ${location}` : 'India';
      return `https://www.google.com/search?q=${q(`${role} jobs ${where}`)}&ibp=htl;jobs`;
    },
  },
  {
    name: 'Foundit',
    note: 'Formerly Monster India',
    url: ({ role, location }) =>
      `https://www.foundit.in/srp/results?query=${q(role)}${location ? `&locations=${q(location)}` : ''}`,
  },
  {
    name: 'Glassdoor',
    note: 'Jobs, salaries and reviews',
    url: ({ role }) => `https://www.glassdoor.co.in/Job/jobs.htm?sc.keyword=${q(role)}`,
  },
  {
    name: 'Wellfound',
    note: 'Startup jobs',
    url: ({ role, remoteOnly }) =>
      googleSite('wellfound.com/jobs', `${role} India${remoteOnly ? ' remote' : ''}`),
  },
  {
    name: 'Internshala',
    note: 'Fresher jobs & internships',
    url: ({ role }) => `https://internshala.com/jobs/keywords-${q(slug(role))}/`,
  },
];
