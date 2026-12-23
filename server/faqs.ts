export type FaqCategory =
  | 'Admissions'
  | 'Courses'
  | 'Fees'
  | 'Scholarships'
  | 'Examinations'
  | 'Faculty'
  | 'Placements'
  | 'College Timings'
  | 'Online Classes'
  | 'Contact Information';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  keywords: string[];
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Admissions',
  'Courses',
  'Fees',
  'Scholarships',
  'Examinations',
  'Faculty',
  'Placements',
  'College Timings',
  'Online Classes',
  'Contact Information',
];

export const FAQ_DATASET: FaqItem[] = [
  // 1. Admissions (4)
  {
    id: 'adm-1',
    category: 'Admissions',
    question: 'How can I apply for admission to Greenfield Institute?',
    answer:
      'Applications are submitted online through the Greenfield Admissions Portal. Create an account, fill in your academic details, upload scanned transcripts and a passport-size photo, pay the $40 application fee, and submit before the published deadline. Shortlisted applicants receive an interview or counseling invitation by email within 10 business days.',
    keywords: ['apply', 'application', 'admission process', 'enroll', 'join', 'registration', 'how to get in'],
  },
  {
    id: 'adm-2',
    category: 'Admissions',
    question: 'What are the eligibility criteria for undergraduate admission?',
    answer:
      'Applicants for undergraduate degree programs must have completed higher secondary school (Grade 12 or equivalent) from a recognized board with a minimum aggregate score of 60%. For B.Tech and B.Sc. Computer Science tracks, Mathematics and Physics are mandatory subjects.',
    keywords: ['eligibility', 'requirements', 'qualification', 'minimum marks', 'percentage', 'undergraduate', 'grade 12'],
  },
  {
    id: 'adm-3',
    category: 'Admissions',
    question: 'What documents are required during the admission process?',
    answer:
      'Please keep ready your Grade 10 and Grade 12 mark sheets, transfer certificate, character certificate, government-issued photo ID, two recent passport-size photographs, and entrance exam scorecard (if applicable). International students must also upload a valid passport copy and English proficiency certificate.',
    keywords: ['documents', 'certificates', 'marksheet', 'id proof', 'paperwork', 'upload', 'transcript'],
  },
  {
    id: 'adm-4',
    category: 'Admissions',
    question: 'When does the admission window open and close?',
    answer:
      'Regular admissions open on March 1 each year for the Fall semester beginning in August. The priority application deadline is May 31, and the final extended deadline is July 10, subject to seat availability in each department.',
    keywords: ['admission date', 'deadline', 'last date', 'when open', 'schedule', 'intake', 'fall semester'],
  },

  // 2. Courses (4)
  {
    id: 'crs-1',
    category: 'Courses',
    question: 'What undergraduate and postgraduate courses are offered?',
    answer:
      'Greenfield Institute offers B.Tech (Computer Science, Artificial Intelligence & Data Science, Electronics, Civil), B.Sc. (Computer Science, Mathematics, Environmental Science), BBA, and BCA at the undergraduate level. Postgraduate options include M.Tech (AI, Cybersecurity), M.Sc. (Data Science), MCA, and MBA.',
    keywords: ['courses', 'programs', 'degrees', 'branches', 'btech', 'mtech', 'mba', 'bca', 'mca', 'majors', 'subjects'],
  },
  {
    id: 'crs-2',
    category: 'Courses',
    question: 'What is the duration of the undergraduate and master degree programs?',
    answer:
      'B.Tech programs span 4 years (8 semesters), while B.Sc., BCA, and BBA programs span 3 years (6 semesters). All postgraduate programs—M.Tech, M.Sc., MCA, and MBA—are 2-year full-time programs divided into 4 semesters.',
    keywords: ['duration', 'years', 'semesters', 'how long', 'length', 'course length'],
  },
  {
    id: 'crs-3',
    category: 'Courses',
    question: 'Can students choose elective courses or interdisciplinary minors?',
    answer:
      'Yes. Starting from the third semester, students can select open electives across departments and pursue a 16-credit minor in areas such as Applied AI, Sustainability, Economics, Product Design, or Robotics alongside their major degree.',
    keywords: ['electives', 'minor', 'optional subjects', 'interdisciplinary', 'specialization', 'open elective'],
  },
  {
    id: 'crs-4',
    category: 'Courses',
    question: 'Is there a syllabus or curriculum handbook available for each course?',
    answer:
      'Yes. Complete semester-wise syllabi, credit structures, lab lists, and recommended textbooks are published under the Academics section of the institute website and inside the Student LMS portal for enrolled students.',
    keywords: ['syllabus', 'curriculum', 'handbook', 'course structure', 'credits', 'subjects list'],
  },

  // 3. Fees (4)
  {
    id: 'fee-1',
    category: 'Fees',
    question: 'What is the annual tuition fee structure?',
    answer:
      'Annual tuition fees vary by program: B.Tech is $4,800/year, BCA and B.Sc. are $3,200/year, BBA is $3,500/year, M.Tech and M.Sc. are $5,200/year, MCA is $4,400/year, and MBA is $6,000/year. Laboratory and library charges are included in the tuition fee.',
    keywords: ['fees', 'tuition', 'cost', 'fee structure', 'price', 'annual fee', 'how much'],
  },
  {
    id: 'fee-2',
    category: 'Fees',
    question: 'Can I pay my college fees in installments?',
    answer:
      'Yes. Students may pay tuition either annually or in two equal semester installments. An approved four-part monthly payment plan is also available through the Finance Office for families facing financial hardship, with zero added interest if paid on schedule.',
    keywords: ['installments', 'monthly payment', 'emi', 'pay fees', 'payment plan', 'semester fee', 'split payment'],
  },
  {
    id: 'fee-3',
    category: 'Fees',
    question: 'What payment methods are accepted for fee submission?',
    answer:
      'Tuition and examination fees can be paid online via debit card, credit card, ACH/bank transfer, or UPI on the Student Finance Portal. In-person demand drafts are accepted at the Accounts Counter in Block A between 9:30 AM and 3:30 PM on weekdays.',
    keywords: ['payment methods', 'online payment', 'card', 'bank transfer', 'upi', 'receipt', 'pay'],
  },
  {
    id: 'fee-4',
    category: 'Fees',
    question: 'What is the fee refund policy if I withdraw my admission?',
    answer:
      'Withdrawals submitted before classes begin receive a 100% refund minus a $50 processing fee. Withdrawals within the first 15 days of the semester qualify for an 80% refund, and between days 16 and 30 qualify for a 50% refund. No refunds are issued after day 30.',
    keywords: ['refund', 'withdrawal', 'cancel admission', 'money back', 'return fee'],
  },

  // 4. Scholarships (4)
  {
    id: 'sch-1',
    category: 'Scholarships',
    question: 'What scholarships are available for meritorious students?',
    answer:
      'Greenfield Institute offers three flagship merit awards: the Chancellor Gold Scholarship (100% tuition waiver for top 5% entrance scorers), the Merit Excellence Award (50% waiver for 90%+ board aggregate), and the Academic Progress Grant (25% waiver for 80–89% aggregate).',
    keywords: ['scholarship', 'merit', 'tuition waiver', 'discount', 'financial aid', 'grant', 'topper'],
  },
  {
    id: 'sch-2',
    category: 'Scholarships',
    question: 'Are need-based financial aid or student loans offered?',
    answer:
      'Yes. Need-based grants covering 25% to 75% of annual tuition are available to students whose annual household income is below $24,000. The Financial Aid Office also issues official fee-structure letters to support education loan applications with partner banks.',
    keywords: ['need based', 'financial aid', 'loan', 'education loan', 'low income', 'assistance', 'economic support'],
  },
  {
    id: 'sch-3',
    category: 'Scholarships',
    question: 'How do I apply for a scholarship and when is the deadline?',
    answer:
      'Complete the Scholarship Application Form inside the Admissions or Student Portal and attach income proofs, academic transcripts, and achievement certificates. Freshmen must apply by June 15, while returning students apply during July each year for renewal.',
    keywords: ['apply scholarship', 'scholarship form', 'scholarship deadline', 'renewal', 'financial aid form'],
  },
  {
    id: 'sch-4',
    category: 'Scholarships',
    question: 'What GPA is required to renew a scholarship each year?',
    answer:
      'To retain merit or need-based scholarships, recipients must maintain a minimum cumulative GPA of 3.2 (or 8.0/10 CGPA), have zero active disciplinary actions, and achieve at least 75% attendance across all registered courses.',
    keywords: ['renew scholarship', 'scholarship criteria', 'maintain gpa', 'cgpa requirement', 'keep scholarship'],
  },

  // 5. Examinations (4)
  {
    id: 'exm-1',
    category: 'Examinations',
    question: 'How is the examination and grading system structured?',
    answer:
      'Each course follows a 100-mark evaluation split: 40 marks for continuous internal assessment (quizzes, assignments, lab work, and mid-semester exam) and 60 marks for the end-semester final examination. Letter grades range from A+ (10) down to F (fail), with a 4.0/10 minimum passing grade per subject.',
    keywords: ['exam', 'grading', 'evaluation', 'marks', 'internal assessment', 'midterm', 'final exam', 'passing marks'],
  },
  {
    id: 'exm-2',
    category: 'Examinations',
    question: 'What is the minimum attendance required to sit for exams?',
    answer:
      'Students must maintain at least 75% attendance in each theory and laboratory course to be eligible for end-semester examinations. Medical condonation up to 10% may be approved by the Academic Council upon submission of certified medical records within 5 days of absence.',
    keywords: ['attendance', 'minimum attendance', '75 percent', 'detained', 'exam eligibility', 'medical leave'],
  },
  {
    id: 'exm-3',
    category: 'Examinations',
    question: 'How do I download my exam hall ticket and timetable?',
    answer:
      'Examination timetables are published 3 weeks before finals on the Student Portal noticeboard. Admit cards (hall tickets) become downloadable 7 days prior to the first paper once attendance clearance and semester fee verification are complete.',
    keywords: ['hall ticket', 'admit card', 'timetable', 'exam schedule', 'date sheet', 'download'],
  },
  {
    id: 'exm-4',
    category: 'Examinations',
    question: 'Can I apply for exam paper revaluation or supplementary exams?',
    answer:
      'Yes. Revaluation requests can be submitted online within 7 calendar days of result publication for a $15 fee per subject. Supplementary (re-sit) exams for failed or missed papers are conducted every July and January; registration closes 14 days before the supplementary cycle begins.',
    keywords: ['revaluation', 'rechecking', 'supplementary', 'backlog', 're-exam', 'result', 'failed'],
  },

  // 6. Faculty (4)
  {
    id: 'fac-1',
    category: 'Faculty',
    question: 'What are the qualifications of the faculty members?',
    answer:
      'Over 78% of Greenfield Institute’s 145 full-time faculty members hold doctoral (Ph.D.) degrees from accredited universities, while the remaining faculty hold master’s degrees with extensive industry or research experience. The campus maintains a 16:1 student-to-faculty ratio.',
    keywords: ['faculty', 'professors', 'teachers', 'qualification', 'phd', 'student ratio', 'staff'],
  },
  {
    id: 'fac-2',
    category: 'Faculty',
    question: 'How can students contact professors or book office hours?',
    answer:
      'Every faculty member posts weekly office hours (minimum 4 hours/week) on their department directory page and the LMS syllabus. You can email your professor directly using their @greenfield.edu address or reserve a 20-minute advising slot online.',
    keywords: ['contact professor', 'office hours', 'teacher email', 'advisor', 'meet faculty', 'mentoring'],
  },
  {
    id: 'fac-3',
    category: 'Faculty',
    question: 'Does the institute provide academic advisors or mentors?',
    answer:
      'Yes. Each incoming student is assigned a faculty mentor during orientation week who guides course selection, research projects, internship readiness, and academic progress check-ins twice per semester.',
    keywords: ['mentor', 'advisor', 'guidance', 'counseling', 'faculty advisor', 'academic support'],
  },
  {
    id: 'fac-4',
    category: 'Faculty',
    question: 'Are guest lectures and industry workshops conducted by visiting faculty?',
    answer:
      'Yes. Departments host bi-weekly guest lectures, coding clinics, and executive seminars led by industry engineers, researchers, and alumni. Attendance is free for all enrolled students and counts toward optional co-curricular seminar credits.',
    keywords: ['guest lecture', 'workshop', 'seminar', 'visiting faculty', 'industry experts', 'events'],
  },

  // 7. Placements (4)
  {
    id: 'plc-1',
    category: 'Placements',
    question: 'How is the placement record at Greenfield Institute?',
    answer:
      'For the 2025 graduating batch, 91% of eligible students secured job offers through campus recruitment, with more than 120 hiring companies participating. Top sectors include software engineering, data analytics, consulting, fintech, and core electronics.',
    keywords: ['placements', 'jobs', 'placement record', 'companies', 'campus drive', 'recruitment', 'hiring'],
  },
  {
    id: 'plc-2',
    category: 'Placements',
    question: 'What is the average and highest salary package offered?',
    answer:
      'The average annual salary package for the 2025 batch was $64,000 for B.Tech and postgraduate tech graduates, with a median of $58,500 and the highest domestic offer reaching $118,000. Across all disciplines combined, the overall campus average was $54,200.',
    keywords: ['salary', 'package', 'ctc', 'average package', 'highest package', 'compensation', 'lpa', 'pay'],
  },
  {
    id: 'plc-3',
    category: 'Placements',
    question: 'Does the placement cell offer interview preparation and training?',
    answer:
      'Yes. The Career & Placement Cell runs structured readiness programs starting in the pre-final year, covering aptitude tests, data structures and algorithms labs, resume reviews, group discussions, and one-on-one mock technical interviews with alumni.',
    keywords: ['placement training', 'interview preparation', 'resume', 'mock interview', 'career cell', 'aptitude'],
  },
  {
    id: 'plc-4',
    category: 'Placements',
    question: 'Are summer internships mandatory and does the college help find them?',
    answer:
      'Yes. Undergraduate students complete a mandatory 6–8 week summer internship after their second or third year. The Placement Cell shares curated partner openings on the Career Portal, hosts an annual Internship Fair in February, and supports credit verification.',
    keywords: ['internship', 'summer internship', 'industrial training', 'placement fair', 'mandatory internship'],
  },

  // 8. College Timings (4)
  {
    id: 'tim-1',
    category: 'College Timings',
    question: 'What are the regular college timings and working days?',
    answer:
      'Regular academic classes run Monday through Friday from 8:30 AM to 4:30 PM, with a scheduled lunch break from 12:30 PM to 1:30 PM. Saturday mornings (9:00 AM to 1:00 PM) are reserved for project labs, club activities, make-up classes, and seminars.',
    keywords: ['timings', 'college hours', 'working days', 'opening hours', 'class time', 'schedule', 'start time'],
  },
  {
    id: 'tim-2',
    category: 'College Timings',
    question: 'What are the opening hours of the central library?',
    answer:
      'The Central Library is open from 8:00 AM to 9:00 PM Monday to Friday, and 9:00 AM to 5:00 PM on Saturdays. During midterm and final examination weeks, reading rooms remain open until 11:30 PM. The library is closed on national holidays.',
    keywords: ['library', 'library hours', 'reading room', 'study hall', 'library timing', 'open late'],
  },
  {
    id: 'tim-3',
    category: 'College Timings',
    question: 'When is the administrative and admissions office open?',
    answer:
      'The Administrative Block, Registrar, Accounts Counter, and Admissions Office operate Monday through Friday from 9:00 AM to 5:00 PM, and on the first and third Saturdays of each month from 9:30 AM to 1:00 PM.',
    keywords: ['office hours', 'admin office', 'registrar', 'accounts office', 'admissions timing', 'desk hours'],
  },
  {
    id: 'tim-4',
    category: 'College Timings',
    question: 'What are the cafeteria and sports facility timings?',
    answer:
      'The main campus cafeteria serves breakfast, lunch, and evening snacks from 7:30 AM to 7:00 PM daily. Outdoor sports fields and the indoor fitness center are open from 6:00 AM to 8:30 AM in the morning and 4:30 PM to 8:30 PM in the evening.',
    keywords: ['cafeteria', 'canteen', 'food court', 'gym', 'sports complex', 'timing', 'breakfast'],
  },

  // 9. Online Classes (4)
  {
    id: 'onl-1',
    category: 'Online Classes',
    question: 'Does Greenfield Institute offer online classes or hybrid courses?',
    answer:
      'Yes. While core undergraduate degrees are primarily on-campus, select electives, weekend executive certificates, and remedial workshops are delivered in hybrid or fully live online formats. Emergency weather shifts also move scheduled lectures online seamlessly.',
    keywords: ['online classes', 'hybrid', 'remote learning', 'virtual class', 'distance learning', 'e-learning'],
  },
  {
    id: 'onl-2',
    category: 'Online Classes',
    question: 'Which learning management system (LMS) is used for online classes?',
    answer:
      'Students access live classes, lecture recordings, slide decks, quizzes, and assignment dropboxes through the Greenfield LMS (lms.greenfield.edu) integrated with Zoom for live sessions. Credentials are emailed automatically before orientation week.',
    keywords: ['lms', 'portal', 'zoom', 'platform', 'online portal', 'login', 'software'],
  },
  {
    id: 'onl-3',
    category: 'Online Classes',
    question: 'Are recorded lectures available if I miss an online class?',
    answer:
      'Yes. Every live online and hybrid lecture is automatically recorded and posted to the corresponding course module on the LMS within 2 hours of session completion. Recordings remain accessible throughout the entire semester for revision.',
    keywords: ['recorded lectures', 'recording', 'missed class', 'replay', 'video lecture', 'watch later'],
  },
  {
    id: 'onl-4',
    category: 'Online Classes',
    question: 'How do I get technical support for LMS or online class issues?',
    answer:
      'For login resets, audio/video troubleshooting, or LMS access issues, email it-helpdesk@greenfield.edu or call the IT Helpdesk at (555) 234-8910. Live technical support operates Monday to Saturday from 8:00 AM to 8:00 PM.',
    keywords: ['technical support', 'it helpdesk', 'password reset', 'lms problem', 'login issue', 'cant join class'],
  },

  // 10. Contact Information (4)
  {
    id: 'cnt-1',
    category: 'Contact Information',
    question: 'What is the campus address and phone number of Greenfield Institute?',
    answer:
      'Greenfield Institute of Technology & Sciences is located at 420 Oakridge Avenue, Academic Park, Portland, OR 97205. You can reach the main reception desk at (555) 234-8800 during business hours or write to info@greenfield.edu.',
    keywords: ['address', 'location', 'phone number', 'contact', 'where is', 'directions', 'reception'],
  },
  {
    id: 'cnt-2',
    category: 'Contact Information',
    question: 'How do I contact the Admissions Office directly?',
    answer:
      'Reach the Admissions Office by email at admissions@greenfield.edu or by phone at (555) 234-8820. Dedicated counselors answer inquiries Monday through Friday from 9:00 AM to 5:00 PM, and prospective families may also book a guided campus tour online.',
    keywords: ['admissions email', 'admissions phone', 'admissions contact', 'campus tour', 'counselor', 'call admissions'],
  },
  {
    id: 'cnt-3',
    category: 'Contact Information',
    question: 'Who should I contact for examination, transcript, or fee queries?',
    answer:
      'For examination schedules, transcripts, and grade reports, email exams@greenfield.edu or call (555) 234-8855. For tuition payments, installment plans, and receipts, email finance@greenfield.edu or call (555) 234-8840.',
    keywords: ['exam office', 'finance email', 'accounts contact', 'transcript contact', 'fee query', 'controller'],
  },
  {
    id: 'cnt-4',
    category: 'Contact Information',
    question: 'Is there an emergency or student welfare helpline on campus?',
    answer:
      'Yes. Campus Security operates 24/7 at (555) 234-9111 for emergencies and safe escort requests across campus. Confidential student counseling and wellness appointments can be scheduled through wellness@greenfield.edu or at Room 210, Student Center.',
    keywords: ['emergency', 'helpline', 'security', 'wellness', 'counselor', 'support number', '24/7'],
  },
];
