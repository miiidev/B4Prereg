// IIUM KICT Study Plans — BCS & BIT (Batch 261 and above)
// rel: 'M' (Muslim) | 'NM' (Non-Muslim)
// nat: ['MY'] (Malaysian) | ['N'] (Nusantara) | ['I'] (Other International)

const C = (code, title, chr, o = {}) => ({ code, title, chr, ...o });

const UNI_Y1S1 = [
  C('MPUG 3122', 'Falsafah dan Cabaran Semasa', 2, { nat: ['MY'] }),
  C('UNGS 3122', 'Philosophy and Contemporary Challenges', 2, { nat: ['N', 'I'] }),
  C('TQTD 1002', 'Tilawah Al-Quran 1', 0.5, { rel: 'M' }),
  C('CCUB 1000', 'Usrah', 1),
  C('UNGS 1213', 'Tawhidic Epistemology and Islamic Worldview', 2),
  C('LQAD 1113', 'Arabic for Understanding Ibadah I', 1, { rel: 'M' }),
  C('LQAD 1131', 'Arabic for Effective Communication I', 1, { rel: 'NM' }),
];

const UNI_Y1S2 = [
  C('LMBD 3204', 'Bahasa Melayu Kerjaya (Science & Tech)', 2, { nat: ['MY'] }),
  C('MPUG 3162', 'Bahasa Melayu Komunikasi (Nusantara)', 2, { nat: ['N'] }),
  C('MPUG 3152', 'Bahasa Melayu Komunikasi', 2, { nat: ['I'] }),
  C('TQTD 2002', 'Tilawah Al-Quran 2', 0.5, { rel: 'M' }),
  C('LQAD 2123', 'Arabic for Understanding Ibadah II', 1, { rel: 'M' }),
  C('LQAD 2232', 'Arabic for Effective Communication II', 2, { rel: 'NM' }),
  C('LEED 1201', 'Academic English for Sustainability', 2),
  C('MPUG 3112', 'Aspirasi Negara Bangsa', 2, { nat: ['MY'] }),
  C('MPUG 3142', 'Malaysian Citra', 2, { nat: ['N', 'I'] }),
];

export const PROGRAMMES = {
  BCS: {
    id: 'BCS',
    short: 'BCS',
    name: 'Bachelor of Computer Science (Honours)',
    batch: 'Batch 261+',
    plans: {
      Y1S1: {
        n: 'Year 1, Semester 1',
        c: [
          ...UNI_Y1S1,
          C('BICS 1301', 'Elements of Programming', 3),
          C('BICS 1302', 'Introduction to Computer Organisation', 3),
          C('BIIT 1301', 'Database Programming', 3),
          C('BICS 1305', 'Discrete Structures', 3),
        ],
      },
      Y1S2: {
        n: 'Year 1, Semester 2',
        c: [
          ...UNI_Y1S2,
          C('BICS 1303', 'Computer Networking', 3),
          C('BICS 1304', 'Object-Oriented Programming', 3),
          C('BIIT 1303', 'System Analysis & Design', 3),
          C('BICS 1306', 'Digital & Embedded Systems', 3),
        ],
      },
      Y2S1: {
        n: 'Year 2, Semester 1',
        c: [
          C('BICS 2301', 'Enterprise Networks', 3),
          C('BICS 2302', 'Data Structures and Algorithms', 3),
          C('BICS 2303', 'Intelligent Systems', 3),
          C('BICS 2306', 'Software Engineering', 3),
          C('BIIT 2301', 'User Experience Design', 3),
        ],
        x: ['Free elective I'],
      },
      Y2S2: {
        n: 'Year 2, Semester 2',
        c: [
          C('CCSS 3000', 'Skill', 1),
          C('BICS 2304', 'Computer Architecture & Assembly Language', 3),
          C('BICS 2305', 'Operating Systems', 3),
        ],
        x: ['Field electives I, II and III', 'Free elective II'],
      },
      Y3S1: {
        n: 'Year 3, Semester 1',
        c: [
          C('MPUG 3132', 'Integrity and Anti-Corruption', 2),
          C('BICS 3301', 'Cross-Platform Software Development', 3),
          C('BICS 3302', 'Computation and Complexity', 3),
          C('BICS 4321', 'Final Year Project I', 3),
        ],
        x: ['Field electives IV and V', 'Free elective III'],
      },
      Y3S2: {
        n: 'Year 3, Semester 2',
        c: [
          C('CCLF 2000', 'Leadership and Family Management', 1),
          C('BICS 3303', 'Parallel & Distributed Systems', 3),
          C('BIIT 3304', 'ICT & Islam', 3),
          C('BICS 4421', 'Final Year Project II', 4),
        ],
        x: ['Field elective VI', 'Free elective IV'],
      },
    },
    tracks: {
      'Software Engineering': [
        ['BICS 4330', 'Project Management in Software Engineering'],
        ['BICS 4331', 'Requirements Engineering'],
        ['BICS 4332', 'Software Design and Architecture'],
        ['BICS 4333', 'Software Testing'],
        ['BICS 4334', 'Software Quality Assurance & Metrics'],
        ['BICS 4335', 'Software Maintenance & Configuration Management'],
        ['BICS 4336', 'Blockchain and Applications'],
      ],
      'Artificial Intelligence': [
        ['BICS 4340', 'Machine Learning'],
        ['BICS 4341', 'Natural Language Processing'],
        ['BICS 4342', 'Image Processing and Computer Vision'],
        ['BICS 4343', 'Neural Networks and Deep Learning'],
        ['BICS 4344', 'Bio-inspired Computing'],
        ['BICS 4345', 'Generative AI Fundamentals'],
      ],
      'Cybersecurity': [
        ['BICS 4350', 'Privacy Engineering'],
        ['BICS 4351', 'Malware Analysis'],
        ['BICS 4352', 'Penetration Testing'],
        ['BICS 4353', 'Cyber Physical Systems Security'],
        ['BICS 4354', 'Digital Forensics and Incident Response'],
        ['BICS 4355', 'Applied Cryptography'],
      ],
      'Data Science': [
        ['BICS 4360', 'Statistics for Data Science'],
        ['BICS 4361', 'Data Science'],
        ['BICS 4362', 'Big Data Analytics'],
        ['BICS 4363', 'Pattern Mining in Large Datasets'],
        ['BICS 4364', 'Brain Computational Analytics'],
        ['BIIT 4363', 'Data Visualisation'],
      ],
      'Network & Systems': [
        ['BICS 4370', 'Network and Systems Administration'],
        ['BICS 4371', 'Advance Routing and Switching'],
        ['BICS 4372', 'Cloud Infrastructure'],
        ['BICS 4373', 'Network Security'],
        ['BICS 4374', 'Internet-of-Things Applications'],
        ['BICS 4375', 'Wireless Networks'],
      ],
    },
  },
  BIT: {
    id: 'BIT',
    short: 'BIT',
    name: 'Bachelor in Information Technology (Honours)',
    batch: 'Batch 261+',
    plans: {
      Y1S1: {
        n: 'Year 1, Semester 1',
        c: [
          ...UNI_Y1S1,
          C('BIIT 1301', 'Database Programming', 3),
          C('BICS 1301', 'Elements of Programming', 3),
          C('BICS 1302', 'Introduction to Computer Organisation', 3),
          C('BICS 1305', 'Discrete Structures', 3),
        ],
      },
      Y1S2: {
        n: 'Year 1, Semester 2',
        c: [
          ...UNI_Y1S2,
          C('BIIT 1302', 'Organisational Informatics', 3),
          C('BIIT 1303', 'System Analysis and Design', 3),
          C('BICS 1303', 'Computer Networking', 3),
          C('BICS 1304', 'Object-Oriented Programming', 3),
        ],
      },
      Y2S1: {
        n: 'Year 2, Semester 1',
        c: [
          C('BIIT 2301', 'User Experience Design', 3),
          C('BIIT 2302', 'Management of Information Security', 3),
          C('BIIT 2303', 'Network Infrastructure Management', 3),
          C('BIIT 2304', 'Technopreneurship', 3),
          C('BICS 2305', 'Operating Systems', 3),
        ],
        x: ['Free elective I'],
      },
      Y2S2: {
        n: 'Year 2, Semester 2',
        c: [
          C('CCSS 3000', 'Skill', 1),
          C('BIIT 2305', 'Web Application Development', 3),
          C('BICS 2303', 'Intelligent Systems', 3),
        ],
        x: ['Field electives I, II and III', 'Free elective II'],
      },
      Y3S1: {
        n: 'Year 3, Semester 1',
        c: [
          C('MPUG 3132', 'Integrity and Anti-Corruption', 2),
          C('BIIT 3301', 'Cloud Computing', 3),
          C('BIIT 3302', 'Mobile Application Development', 3),
          C('BIIT 4321', 'Final Year Project I', 3),
        ],
        x: ['Field electives IV and V', 'Free elective III'],
      },
      Y3S2: {
        n: 'Year 3, Semester 2',
        c: [
          C('CCLF 2000', 'Leadership and Family Management', 1),
          C('BIIT 3303', 'Cyber Law and Ethics', 3),
          C('BIIT 3304', 'ICT and Islam', 3),
          C('BIIT 4421', 'Final Year Project II', 4),
        ],
        x: ['Field elective VI', 'Free elective IV'],
      },
    },
    tracks: {
      'Cybersecurity': [
        ['BIIT 4330', 'Cyber Risk Management'],
        ['BIIT 4331', 'Business Continuity and Disaster Recovery'],
        ['BIIT 4332', 'IT Control and Audit'],
        ['BIIT 4333', 'Web Application Security'],
        ['BIIT 4334', 'Information Privacy and Protection'],
        ['BIIT 4335', 'Critical Infrastructure and Physical Security'],
        ['BIIT 4336', 'Incident Handling and Response'],
      ],
      'Cloud Computing & System Paradigm': [
        ['BIIT 4340', 'Cloud Computing Services'],
        ['BIIT 4341', 'Information Resource and Strategy Management'],
        ['BIIT 4342', 'Integrated Business Process and ERP Systems'],
        ['BICS 4336', 'Blockchain and Applications'],
        ['BIIT 4343', 'Knowledge Management Practices and Applications'],
        ['BICS 4374', 'Internet-of-Things Applications'],
      ],
      'Innovative Digital Experience (IDEx)': [
        ['BIIT 4350', 'Sustainable Content Design'],
        ['BIIT 4351', 'Applied Motion Design'],
        ['BIIT 4352', 'Audio and Video Communication Design'],
        ['BIIT 4353', 'Visual Communication Technology'],
        ['BIIT 4354', 'CGI Content Creation'],
        ['BIIT 4355', 'Application Game Design'],
      ],
      'Data Analytics': [
        ['BIIT 4360', 'Business Intelligence and Data Modelling'],
        ['BIIT 4361', 'Data Mining in Business'],
        ['BIIT 4362', 'Business Data Analytics'],
        ['BIIT 4363', 'Data Visualisation'],
        ['BIIT 4364', 'Artificial Intelligence in Business'],
      ],
      'Digital Transformation': [
        ['BIIT 4370', 'Digital Commerce Platform'],
        ['BIIT 4371', 'Agile Project Management'],
        ['BIIT 4372', 'Digital and Sejahtera Society'],
        ['BIIT 4373', 'Customer Journey Centred Digital Marketing'],
        ['BIIT 4374', 'Digital Resources, Strategy and Governance'],
      ],
    },
  },
};

export const ALL_PLAN_CODES = new Set(
  Object.values(PROGRAMMES).flatMap((prog) =>
    Object.values(prog.plans).flatMap((sem) => sem.c.map((c) => c.code))
  )
);

export function buildBaseInfo(titlesRaw) {
  const info = {};
  for (const prog of Object.values(PROGRAMMES)) {
    for (const sem of Object.values(prog.plans)) {
      for (const c of sem.c) info[c.code] = c;
    }
    for (const courses of Object.values(prog.tracks)) {
      for (const [code, title] of courses) {
        if (!info[code]) info[code] = { code, title, chr: 3 };
      }
    }
  }
  for (const line of titlesRaw.trim().split('\n')) {
    const [code, title, chr] = line.split('|');
    if (code) info[code] = { ...(info[code] || {}), code, title, chr: +chr };
  }
  return info;
}
