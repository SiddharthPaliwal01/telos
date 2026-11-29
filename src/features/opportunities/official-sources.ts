/** Extra official sites per category, shown next to each exam track's own site. */
export const OFFICIAL_SOURCES: Record<string, { name: string; url: string; note: string }[]> = {
  ssc: [{ name: 'SSC', url: 'https://ssc.gov.in', note: 'Notices, exam calendar, results' }],
  banking: [
    { name: 'IBPS', url: 'https://www.ibps.in', note: 'PO, Clerk, SO, RRB' },
    { name: 'SBI Careers', url: 'https://sbi.co.in/web/careers', note: 'SBI PO and Clerk' },
    {
      name: 'RBI Opportunities',
      url: 'https://opportunities.rbi.org.in',
      note: 'Grade B, Assistant',
    },
  ],
  railways: [
    { name: 'RRB Apply portal', url: 'https://www.rrbapply.gov.in', note: 'All railway CENs' },
  ],
  upsc: [
    {
      name: 'UPSC active exams',
      url: 'https://upsc.gov.in/examinations/active-exams',
      note: 'CSE, CAPF, CDS, NDA',
    },
  ],
  defence: [
    { name: 'AFCAT', url: 'https://afcat.cdac.in', note: 'Air Force' },
    { name: 'Join Indian Army', url: 'https://joinindianarmy.nic.in', note: 'Army entries' },
  ],
  insurance: [{ name: 'LIC Careers', url: 'https://licindia.in/careers', note: 'AAO, ADO' }],
  state: [
    {
      name: 'Employment News',
      url: 'https://www.employmentnews.gov.in',
      note: 'Weekly official job paper',
    },
  ],
};
