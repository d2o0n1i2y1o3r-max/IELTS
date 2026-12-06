import { Unit } from './types';
import { getLearnLessonsData } from './db';

const TOPICS_PER_LEVEL = 50;

const LEVEL_THEMES: Record<string, string[]> = {
  beginner: [
    'To Be & Shaxs olmoshlari', 'Present Simple: Odatlar', 'Oila va Do‘stlar lug‘ati', 'Wh- Savollar tuzish',
    'Artikllar (a, an, the)', 'Ko‘plik otlar (-s, -es)', 'There is / There are', 'Sanaladigan va sanalmaydigan otlar',
    'Possessive (my, your, his)', 'Vaqt va soat aytish', 'Hafta kunlari va oylar', 'Kundalik fe’llar',
    'Can / Can’t (Qobiliyat)', 'Present Continuous (Hozir)', 'Shahar va Joy nomlari', 'Transport va Yo‘nalishlar',
    'Ovqat va Ichimliklar', 'Kiyim-kechak va Ranglar', 'Ob-havo va Fasllar', 'Sifatlar (Big, Fast, Good)',
    'Love / Like / Hate + V-ing', 'Want / Need + to V1', 'Imperative (Buyruq gaplar)', 'This / That / These / Those',
    'Prepositions (in, on, at)', 'Have got / Has got', 'Kundalik suhbat iboralari', 'Maktab va Sinfxona',
    'Kasb-hunarlar', 'Sport va Hobbi', 'Uy va Mebellar', 'Salomatlik va Tana',
    'Do‘konda xarid qilish', 'Raqamlar va Narxlar', 'Past Simple (was / were)', 'Past Simple (-ed fe’llar)',
    'Noto‘g‘ri fe’llar (go, see, eat)', 'Future (going to)', 'Will bilan kelajak', 'Frequency (always, never)',
    'Some / Any / No', 'Much / Many / A lot of', 'Object Pronouns (me, him)', 'Listening A1 Mashqi',
    'Reading A1 Qisqa Matn', 'Speaking Part 1 Tanishuv', 'Yozish A1 Xat asoslari', 'Imlo va Tinish belgilari',
    'So‘z boyligi mustahkamlash', 'Boshlang‘ich Yakuniy Sinov',
  ],
  elementary: [
    'Past Simple Hikoyalar', 'Comparative Sifatlar (-er/more)', 'Superlative Daraja (the -est)', 'Joy va Vaqt Predloglari',
    'Past Continuous (was doing)', 'Past Simple vs Continuous', 'Present Perfect Asoslari', 'For va Since farqi',
    'Already / Yet / Just', 'Modal Fe’llar (Must / Have to)', 'Should bilan maslahat', 'May / Might ehtimoli',
    'First Conditional (1-tur)', 'Future Plans (Present Cont.)', 'Gerund vs Infinitive', 'Too / Enough ishlatilishi',
    'So / Neither bilan rozilik', 'Say vs Tell farqi', 'Make vs Do kollokatsiya', 'Sayohat va Turizm',
    'Mehmonxona va Aeroport', 'Taʼlim va Imtihonlar', 'Texnologiya va Internet', 'Tabiat va Atrof-muhit',
    'Sog‘lom turmush tarzi', 'Madaniyat va Anʼanalar', 'Kitoblar va Filmlar', 'Do‘stlik va Jamiyat',
    'Relative Clauses (who, which)', 'Passive Voice Asoslari', 'Reported Speech Kirish', 'Question Tags',
    'Adverbs (-ly ravishlar)', 'Indefinite Pronouns (someone)', 'Both / Either / Neither', 'Used to (O‘tgan odatlar)',
    'Linking Words (and, but, so)', 'Because / Although farqi', 'Listening Part 1 Tushunish', 'Reading True/False/Not Given',
    'Speaking Part 1 Kengaytirilgan', 'Speaking Part 2 Kirish', 'Writing Task 1 Grafik Asoslari', 'Rasmiy Xat Yozish',
    'Paragraph Tuzilishi', 'Xatolarni Topish Mashqi', 'IELTS A2-B1 Lug‘at', 'Tezkor O‘qish Texnikasi',
    'Elementary Takrorlash', 'Elementary Yakuniy Sinov',
  ],
  intermediate: [
    'Akademik Lug‘at Asoslari', 'Taʼlim Kollokatsiyalari', 'Akademik Bog‘lovchilar', 'Umumiy Grammatika Xatolari',
    'Ish va Karyera Lug‘ati', 'Ishxona Kollokatsiyalari', 'Rasmiy Muloqot', 'Biznes Hujjatlar',
    'Atrof-muhit Lug‘ati', 'Ekologik Muammolar', 'Ekologik Yechimlar', 'Iqlim O‘zgarishi Taʼsiri',
    'Present Perfect Continuous', 'Past Perfect Zamonlar', 'Used to vs Be used to', 'Second Conditional (2-tur)',
    'Passive Voice (Zamonlarda)', 'Relative Clauses (where, whose)', 'Modals of Deduction (must be)', 'Cause & Effect Iboralari',
    'Contrast Linkers (Whereas)', 'Line Graph Tasvirlash', 'Bar Chart Taqqoslash', 'Pie Chart Proportsiyalar',
    'Table Data Tahlili', 'Process Diagramma Bosqichlari', 'Map Changes Tasvirlash', 'Opinion Essay Rejasi',
    'Discussion Essay (Both Views)', 'Problem & Solution Essay', 'Advantage/Disadvantage Essay', 'Hedging Language (may, tends)',
    'Urbanizatsiya va Shaharlar', 'Sog‘liqni Saqlash Tizimi', 'Media va Reklama', 'Fan va Sunʼiy Intellekt',
    'Jinoyatchilik va Qonun', 'Iqtisodiyot va Moliya', 'Globallashuv Taʼsiri', 'Reading Matching Headings',
    'Reading Summary Completion', 'Listening Part 2–3 Strategiya', 'Listening Multiple Choice', 'Speaking Part 2 Storytelling',
    'Speaking Part 3 Fikrlash', 'Talaffuz va Intonatsiya', 'Paraphrasing Texnikasi', 'Cohesion va Coherence',
    'Intermediate Takrorlash', 'Intermediate Yakuniy Test',
  ],
  upper: [
    'Akademik Passive Voice', 'Conditionals 1, 2, 3', 'Task 2 Kollokatsiyalar', 'Mixed Conditionals',
    'Participle Clauses (-ing/-ed)', 'Cleft Sentences (It is... that)', 'Subjunctive Mood', 'Complex Noun Phrases',
    'Modal Perfects (should have)', 'Future Perfect & Continuous', 'Academic Register & Tone', 'Nominalization (Otlashtirish)',
    'Band 7+ Task 1 Overview', 'Multi-Chart Synthesis', 'Dynamic vs Static Charts', 'Task 2 Thesis Craft',
    'Topic Sentence Kuchaytirish', 'Counter-Arguments (Concession)', 'Lexical Resource B2-C1', 'Idiomatic Precision (Formal)',
    'Taʼlim Siyosati Insholari', 'Texnologiya va Maxfiylik', 'Ekologiya va Energiya', 'Mehnat Bozori Kelajagi',
    'Sog‘liq va Genetika', 'Sanʼat va Madaniy Meros', 'Transport Infratuzilmasi', 'Demografik O‘zgarishlar',
    'Reading Inference Savollar', 'Reading Yes/No/Not Given', 'Listening Lecture Note-Taking', 'Listening Distractors Tuzog‘i',
    'Speaking Abstract Part 3', 'Speculating ( Kelajak taxmini)', 'Agree/Disagree Nuances', 'Grammar Range Band 7.5',
    'Collocation Accuracy', 'Avoiding Repetition', 'Punctuation (Semicolon)', 'Prepositional Verbs',
    'Phrasal Verbs (Academic)', 'Word Formation C1', 'Sentence Variety Mashqi', 'Argument Mantiqiyligi',
    'Proofreading Mahorati', 'Academic Vocabulary Drill', 'Fast Reading Skimming', 'Listening Speed Focus',
    'Upper-Intermediate Takrorlash', 'Upper-Intermediate Imtihon',
  ],
  advanced: [
    'C1 Idiomatik Iboralar', 'Inversiya va Murakkab Tuzilma', 'Task 1 & 2 Nyuanlari', 'Negative Inversion (Seldom)',
    'Subjunctive & Formal Wishes', 'Fronting & Emphasis', 'Ellipsis & Substitution', 'Distancing & Hedging C2',
    'High-Level Concession', 'Rhetorical Precision', 'Band 8.5–9 Lexical Range', 'Academic Collocation Mastery',
    'Synthesizing Complex Data', 'Statistical Precision (Ratios)', 'Nuanced Evaluation Essays', 'Philosophical Task 2 Topics',
    'AI Ethics & Regulation', 'Macroeconomics & Inequality', 'Biotechnology & Morality', 'Climate Geopolitics',
    'Urban Sociology', 'Cognitive Psychology', 'Cultural Preservation vs Modernity', 'Public Policy Trade-offs',
    'Reading C2 Nuance Detection', 'Author Tone & Purpose', 'Complex Paragraph Matching', 'Listening Academic Seminars',
    'Accents & Rapid Speech', 'Speaking Band 9 Fluency', 'Sophisticated Idioms in Context', 'Self-Correction Mastery',
    'Abstract Speculation Part 3', 'Evaluating Hypotheses', 'Syntactic Complexity', 'Register Control',
    'Subtle Synonym Distinctions', 'Discourse Markers Mastery', 'Zero-Redundancy Editing', 'High-Density Nominal Styles',
    'Cohesive Chains C2', 'Critical Reasoning Drills', 'Timed Essay Strategy', 'Complex Diagram Analysis',
    'Academic Metaphors', 'Precision Verbs (Exacerbate)', 'Formal Adverbials', 'Proofreading Band 9',
    'Advanced Master Takrorlash', 'IELTS Band 9 Yakuniy Sinov',
  ],
};

/**
 * Expands the base units in `units.json` into 50 full sequential topics per CEFR level
 * ("darajalar orasidagi masofa 50 ta mavzu bo'lsin"), mapping each topic cleanly onto real lessons.
 */
export function expandUnitsTo50PerLevel(baseUnits: Unit[]): Unit[] {
  const allLessons = getLearnLessonsData();
  const levels: Array<'beginner' | 'elementary' | 'intermediate' | 'upper' | 'advanced'> = [
    'beginner',
    'elementary',
    'intermediate',
    'upper',
    'advanced',
  ];

  const expanded: Unit[] = [];

  for (const level of levels) {
    const levelLessons = allLessons.filter(
      (l) => (l.level || 'intermediate') === level
    );
    const fallbackLessons = levelLessons.length > 0 ? levelLessons : allLessons;
    const baseForLevel = baseUnits.filter((u) => (u.level || 'intermediate') === level);
    const themes = LEVEL_THEMES[level] || [];

    for (let i = 0; i < TOPICS_PER_LEVEL; i++) {
      const existingUnit = baseForLevel[i];
      if (existingUnit) {
        expanded.push({
          ...existingUnit,
          order: i + 1,
        });
        continue;
      }

      // Cycle across real lessons in this CEFR level so all 50 topics are fully playable
      const rotatedLessons: string[] = [];
      for (let j = 0; j < 4; j++) {
        const picked = fallbackLessons[(i + j) % fallbackLessons.length];
        if (picked) rotatedLessons.push(picked.id);
      }

      const title = themes[i] || `${level.toUpperCase()} Mavzu ${i + 1}`;
      const templateTheory = baseForLevel[0]?.theory;

      expanded.push({
        id: `unit-${level}-t${i + 1}`,
        order: i + 1,
        topic: title,
        level,
        theory: templateTheory
          ? {
              ...templateTheory,
              title: `${title} — Nazariya va Qoidalar`,
            }
          : undefined,
        lessons: rotatedLessons,
      });
    }
  }

  return expanded;
}
