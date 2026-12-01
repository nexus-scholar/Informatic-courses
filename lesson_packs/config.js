// Shared identity and visual design for every generated document.
module.exports = {
  school: 'ثانوية المجاهد ذياب عمر',
  teacher: '', // left blank on purpose: written by hand or filled here
  year: '2026/2027',
  subject: 'الإعلام الآلي',
  level: 'السنة الأولى ثانوي',

  // Palette tuned for projection on a white wall: saturated, dark text colours and
  // tints strong enough to stay visible when the projector washes colours out.
  colors: {
    ink: '0B2A30',      // headings, header bands
    teal: '0E6B66',     // primary
    tealSoft: 'D3E9E5', // tinted panels
    sand: 'EDE8DC',     // neutral panel
    amber: 'D98A1C',    // accent (activities, numbers)
    amberDark: '8A5200',
    amberSoft: 'F8E3BF',
    key: 'C0161F',      // words to memorise (teacher copy)
    keySoft: 'F9D7D4',
    plum: '5A2D82',     // practice / exercise accent
    plumSoft: 'E7DAF2',
    blue: '1F4E9C',     // diagrams
    blueSoft: 'D9E4F5',
    green: '2E7D32',
    greenSoft: 'DCEFD9',
    text: '111816',
    muted: '3F4D4A',
    line: '9FB4B0',
    white: 'FFFFFF',
  },
  fonts: {
    office: 'Segoe UI',   // Word lesson plans (present on every Windows PC)
    deck: 'Tajawal',      // slides (embedded into the .pptx after generation)
    sheet: "'Tajawal', 'Segoe UI', Tahoma, sans-serif",
    svg: "Tajawal, 'Segoe UI', sans-serif",
  },
  // Track labels used in headers.
  tracks: {
    common: 'جذع مشترك علوم وتكنولوجيا / جذع مشترك آداب',
    sci: 'جذع مشترك علوم وتكنولوجيا',
    lit: 'جذع مشترك آداب',
  },
};
