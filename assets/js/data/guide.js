/* Tallawah — Standards, partnership, inclusion and services content
   Content written with AI assistance.
   Legal summaries are simplified for teachers and are not legal advice. Last checked: December 2026. */
(function (T) {
  "use strict";

  T.FRAMEWORKS = [
    { region: "United Kingdom (England)", items: [
      { name: "Children and Families Act 2014, Part 3", note: "Section 19 principles: the views, wishes and feelings of the child and parents; their full participation in decisions; and support to achieve the best possible outcomes." },
      { name: "SEND Code of Practice: 0 to 25 years (2015, updated 2024)", note: "Statutory guidance. Four broad areas of need. SEN Support through the graduated approach: Assess, Plan, Do, Review. Education, Health and Care (EHC) plans for children with greater needs, with sections A to K. A SENCO coordinates provision." },
      { name: "SEND reform White Paper (February 2026)", note: "'Every Child Achieving and Thriving' proposes national inclusion standards, an updated Code and changes to plans. These are proposals; the 2015 Code remains in force until the law changes." },
      { name: "Equality Act 2010", note: "Duty to make reasonable adjustments for disabled pupils and to plan for improving access." }
    ]},
    { region: "United States", items: [
      { name: "Individuals with Disabilities Education Act (IDEA)", note: "Free appropriate public education (FAPE) in the least restrictive environment (LRE). The IEP contents are set out in 34 CFR §300.320; the IEP team in §300.321. IEPs are reviewed at least once a year; re-evaluation at least every three years." },
      { name: "Section 504 of the Rehabilitation Act / ADA", note: "Civil-rights protection. A '504 plan' provides accommodations for students whose disability limits a major life activity but who may not need specially designed instruction." },
      { name: "Multi-Tiered System of Supports (MTSS) / Response to Intervention (RTI)", note: "Tier 1 high-quality teaching for all; Tier 2 targeted small-group support; Tier 3 intensive individual support, with progress monitoring." }
    ]},
    { region: "Design for every learner", items: [
      { name: "Universal Design for Learning (CAST UDL Guidelines 3.0, 2024)", note: "Multiple means of engagement, representation, and action and expression: design for variability from the start." }
    ]}
  ];

  /* Crosswalk: what a quality plan must contain, under each framework. */
  T.CROSSWALK = [
    { c: "Child's and family's views, interests, aspirations", us: "Parent concerns considered (§300.324); student invited when transition is discussed", uk: "EHCP Section A; SEN Support plans start with the child's voice", jm: "National education policies and the CRPD (Art. 7) and UNCRC (Art. 12): the child's voice and parent participation", app: "Step 3: Voice & strengths" },
    { c: "Present levels / description of needs", us: "Present levels of academic achievement and functional performance (PLAAFP)", uk: "Section B: special educational needs; graduated approach 'Assess'", jm: "Psycho-educational assessment (Ministry or national assessment centre), national diagnostic and primary-exit data", app: "Step 4: Present levels + notes parser" },
    { c: "Health and social care needs", us: "Related services (§300.34)", uk: "Sections C, D (needs); G, H (provision)", jm: "Coordination with health, child-protection and social-protection agencies", app: "Step 6 + Services tracker" },
    { c: "Measurable goals / outcomes", us: "Measurable annual goals; short-term objectives for students on alternate assessment", uk: "Section E: outcomes (SMART)", jm: "Individual Learning Support Plan targets", app: "Step 5: SMART goal composer" },
    { c: "How progress is measured and reported", us: "Required (§300.320(a)(3)): method and frequency of reports to parents", uk: "'Review' in Assess-Plan-Do-Review; annual review of EHCP", jm: "Termly reports; review with parents", app: "Measure + schedule on every goal" },
    { c: "Provision: teaching, services, aids", us: "Special education, related services, supplementary aids; based on peer-reviewed research where practicable", uk: "Section F: specified and quantified provision", jm: "Resource teacher, shadow / aide, therapy, Ministry special education materials", app: "Step 6: strategies, accommodations, services" },
    { c: "Frequency, location, duration of services", us: "Required (§300.320(a)(7))", uk: "Section F must specify and quantify", jm: "Good practice", app: "Services table fields" },
    { c: "Inclusion with peers / least restrictive environment", us: "Extent of non-participation with non-disabled peers must be explained", uk: "Presumption of mainstream education (s.33 CFA 2014)", jm: "Least restrictive environment in national policy (e.g. Jamaica); CRPD Art. 24", app: "Step 6: placement & inclusion statement" },
    { c: "Assessment and examination accommodations", us: "Accommodations in state and district assessments, or alternate assessment", uk: "Access arrangements (JCQ)", jm: "National primary-exit assessments and CXC special arrangements", app: "Step 6: assessment accommodations" },
    { c: "Transition planning", us: "From the IEP in effect at age 16: post-secondary goals and transition services", uk: "Preparing for adulthood from Year 9 (age 13–14)", jm: "Transition to secondary, national training agencies / TVET (CVQ), work", app: "Step 8: transition" },
    { c: "Team, consent and participation", us: "Parents, regular & special ed teachers, LEA rep, evaluator, student when appropriate; informed consent; prior written notice", uk: "Co-production with families; SENCO", jm: "Principal, teacher, guidance counsellor, parent, specialists; consent under national data law", app: "Step 2: team & consent" },
    { c: "Review", us: "At least annually", uk: "SEN Support: at least termly (3 times a year) recommended; EHCP annually", jm: "At least termly recommended", app: "Step 8: review dates" }
  ];

  T.PLAN_PRINCIPLES = [
    "Start from strengths. A plan that lists only deficits teaches everyone to see only deficits.",
    "The child's own voice appears in the child's own words.",
    "Parents and carers are partners in writing the plan, not recipients of it.",
    "Every goal is specific, measurable, achievable, relevant and time-bound (SMART).",
    "Provision is specified: who does what, how often, for how long, where.",
    "The least restrictive setting: the child learns with peers wherever possible.",
    "The plan is reviewed, and changed, on the basis of evidence of progress.",
    "Confidential information is shared on a need-to-know basis, with consent."
  ];

  T.PARTNERSHIP = {
    why: [
      "Decades of research (for example Henderson and Mapp's review, 2002) link family engagement to better attendance, behaviour, attainment and wellbeing, across income levels and backgrounds.",
      "Parents know the child across time and settings; teachers know the curriculum and the classroom. A plan needs both kinds of knowledge.",
      "Both the UK Code of Practice and US IDEA treat parents as equal members of the planning team. Caribbean education policies and the CRPD point the same way.",
      "When home and school use the same strategies and language, children learn faster and feel safer."
    ],
    epstein: [
      { t: "Parenting", d: "Help families with information about the child's needs and development." },
      { t: "Communicating", d: "Two-way, regular, in plain language and through channels families actually use." },
      { t: "Volunteering", d: "Welcome families' time and talents in school life." },
      { t: "Learning at home", d: "Share simple activities that match the plan's goals." },
      { t: "Decision-making", d: "Include parents in IEP meetings, PTA and school committees." },
      { t: "Collaborating with community", d: "Connect families to churches, clubs, NGOs and services." }
    ],
    caribbean: [
      { t: "Who is the 'parent'?", d: "Grandparents, aunts, older siblings or guardians often raise children, including when parents work overseas or in another island. Invite whoever has day-to-day care, and record who holds legal responsibility for consent." },
      { t: "Time, money and transport", d: "Shift work, bus fare and lost wages make school meetings costly. Offer early-morning, evening or phone/WhatsApp meetings; keep them short and purposeful." },
      { t: "Communication channels", d: "WhatsApp voice notes and phone calls may reach families better than letters. Agree a channel and keep confidential details out of group chats." },
      { t: "Language and literacy", d: "Use plain English; the family's Creole, Kwéyòl, Kriol or other home language is welcome in conversation. Read documents aloud with families who prefer it; never assume." },
      { t: "Stigma and fear of labels", d: "Families may fear words like 'special' or worry the child will be removed. Lead with strengths, explain that support is not punishment, and keep information confidential." },
      { t: "Faith and community", d: "Churches and community groups are often trusted. With the family's agreement, they can be allies in support and advocacy." },
      { t: "Fathers and male carers", d: "Invite fathers directly; many want to be involved and are rarely asked." },
      { t: "Parent support", d: "National parenting commissions, PTAs, disability associations and parent groups offer information and peer support. Keep a local list in the Services directory." }
    ],
    meeting: {
      before: ["Send the date, time, purpose and who will attend at least a week ahead", "Ask the family what they want to discuss and what is going well at home", "Share draft goals so the family is not surprised", "Offer a sign language or other interpreter if needed", "Prepare a short 'All about me' with the child"],
      during: ["Introduce everyone and their role", "Start with the child's strengths and progress", "Use plain language; explain any acronym", "Ask, then listen: 'What do you see at home?'", "Agree two or three priorities, not twenty", "Agree who will do what, by when, and how you will keep in touch"],
      after: ["Send a summary within one week, in plain language", "Give the family a copy of the plan", "Follow up on every action you agreed", "Check in after 2–3 weeks: is it working at home?"]
    },
    rights: [
      "To be consulted and to take part in decisions about the child's education",
      "To see and receive a copy of the plan and the information the school holds about the child (under national data-protection law where it applies)",
      "To give or refuse consent for assessments and for sharing information with other agencies, except where the law requires sharing to protect a child",
      "To bring a support person or advocate to meetings",
      "To ask for a review if they think the plan is not working",
      "To freedom from discrimination on the basis of the child's disability (national disability or equal-opportunity law, and the CRPD)"
    ],
    templates: {
      invite: "Dear [Parent/Carer name],\n\nWe would like to meet with you to plan together how we can best support [Child's name] at school. You know [Child's name] better than anyone, and your ideas are important.\n\nDate: [date]   Time: [time]   Place: [place / phone / WhatsApp video]\n\nIf this time is difficult, please tell us and we will find another time or talk by phone. You are welcome to bring a family member or friend.\n\nBefore we meet, you may like to think about:\n- What is [Child's name] good at, and what do they enjoy?\n- What is going well, and what is hard, at home?\n- What would you most like [Child's name] to achieve this year?\n\nWith thanks,\n[Teacher name], [School]\n[Contact number]",
      allabout: "ALL ABOUT ME (complete with the child, in their words)\n\nMy name is ...\nPeople who are important to me ...\nI am good at ...\nI like ...\nI don't like ...\nI learn best when ...\nIt is hard for me when ...\nThings that help me ...\nWhen I grow up I want to ...",
      parentinput: "PARENT / CARER VIEWS\n\nWhat are your child's strengths and interests?\nWhat is your child like at home?\nWhat worries you most about school?\nWhat has helped in the past?\nWhat are your hopes for your child this year? In five years?\nIs there anything about health, sleep, diet or family circumstances that would help us support your child? (share only what you are comfortable sharing)\nHow would you like us to keep in touch? (phone / WhatsApp / home-school book / meeting)",
      commbook: "HOME–SCHOOL COMMUNICATION BOOK\n\nDate:\nFrom school: one thing that went well today ...\nFrom school: one thing we are working on ...\nFrom home: how was the evening / morning? ...\nFrom home: anything school should know today? ..."
    }
  };

  T.BARRIERS = [
    { type: "Attitudinal", eg: "Low expectations, pity, fear, labels ('dunce', 'special pickney'), belief that disabled children belong elsewhere", fix: ["Whole-staff disability-awareness and inclusion training", "Share success stories of disabled Caribbean people", "Challenge negative language consistently", "Involve disabled people and parents in school life"] },
    { type: "Physical and environmental", eg: "Steps, narrow doors, no accessible toilet, glare, heat, noise", fix: ["Accessibility audit and dated plan", "Timetable classes on accessible floors", "Ramps, rails, shade, fans, quiet room", "Request support from the Ministry and national disability council"] },
    { type: "Communication", eg: "No sign language, no braille, information only in print, complex language", fix: ["Basic sign language for staff and students", "Materials in large print, braille, audio and easy-read", "Visual signage and alarms"] },
    { type: "Curriculum and pedagogy", eg: "One pace, one text, one way to show learning", fix: ["Universal Design for Learning", "Differentiation by support, task and outcome", "Co-teaching with a resource teacher"] },
    { type: "Assessment", eg: "Only timed written tests; no access arrangements", fix: ["Varied ways to show learning", "Plan exam access arrangements early", "Assess progress against the child's own baseline"] },
    { type: "Policy and organisational", eg: "Admission refusals, rigid attendance and behaviour policies, no SEN coordinator", fix: ["Inclusive admissions in line with disability law and the CRPD", "Name a SEN coordinator", "Reasonable adjustments to policies"] },
    { type: "Economic", eg: "Cost of assessment, therapy, transport, devices, lunch", fix: ["Signpost social protection, disability councils and NGO support", "Lend devices and materials", "Reduce costs of trips and uniforms"] },
    { type: "Digital", eg: "No device, no data, inaccessible platforms", fix: ["Offline and low-bandwidth materials", "Accessible platforms (captions, screen-reader friendly)", "Printed packs as an alternative"] },
    { type: "Social and relational", eg: "Bullying, isolation, no friendships", fix: ["Peer buddy schemes", "Structured, inclusive break-time activities", "Anti-bullying policy that names disability"] }
  ];

  T.UDL = [
    { p: "Engagement (the 'why' of learning)", pts: ["Offer choice and autonomy", "Make learning relevant to the child's life and community", "Minimise threats and distractions", "Foster collaboration and belonging", "Support self-regulation and reflection"] },
    { p: "Representation (the 'what' of learning)", pts: ["Offer information in more than one format: text, audio, image, demonstration", "Clarify vocabulary and symbols; support Creole–English bridges", "Activate background knowledge", "Highlight patterns and big ideas"] },
    { p: "Action and expression (the 'how' of learning)", pts: ["Let learners show what they know in different ways: speak, draw, build, type, perform", "Provide assistive tools and technology", "Scaffold planning and goal-setting", "Give feedback that helps the next step"] }
  ];

  /* School inclusion self-review, based on the three dimensions of the Index for Inclusion (Booth and Ainscow). */
  T.AUDIT = [
    { dim: "Inclusive cultures", q: "Every child is welcomed and known by name by at least one adult." },
    { dim: "Inclusive cultures", q: "Staff hold high expectations for disabled learners." },
    { dim: "Inclusive cultures", q: "Bullying and disability-related name-calling are challenged consistently." },
    { dim: "Inclusive cultures", q: "Families of children with SEN feel welcome and listened to." },
    { dim: "Inclusive cultures", q: "Diversity, including home languages, Creoles and sign language, is valued." },
    { dim: "Inclusive policies", q: "The school has a named person who coordinates SEN provision." },
    { dim: "Inclusive policies", q: "Admissions do not turn away children because of disability." },
    { dim: "Inclusive policies", q: "There is a written accessibility plan with dates." },
    { dim: "Inclusive policies", q: "Behaviour and attendance policies make reasonable adjustments." },
    { dim: "Inclusive policies", q: "Student records are kept securely, in line with national data-protection law." },
    { dim: "Inclusive practices", q: "Lessons are planned with UDL so most children can access them without separate work." },
    { dim: "Inclusive practices", q: "Children with plans are taught by their class teacher, not only by aides." },
    { dim: "Inclusive practices", q: "Progress on plan goals is measured and reviewed at least termly." },
    { dim: "Inclusive practices", q: "Exam access arrangements are planned in good time." },
    { dim: "Inclusive practices", q: "Staff have had training in SEN in the last two years." }
  ];

  T.SERVICES_DIR_JM = [
    { name: "Special Education Unit, Ministry of Education", type: "Education", what: "Policy, supervision of special schools and units, braille and large print, guidance for inclusion" },
    { name: "Regional Education Office", type: "Education", what: "Regional support, school placement questions, education officers" },
    { name: "Mico University College CARE Centre", type: "Assessment and intervention", what: "Psycho-educational assessment, remedial and therapy services, parent workshops; several locations" },
    { name: "Early Stimulation Programme (Ministry of Labour and Social Security)", type: "Early intervention", what: "Assessment and early intervention for children 0–6 with developmental disabilities" },
    { name: "Jamaica Council for Persons with Disabilities (JCPD)", type: "Rights and registration", what: "Registration as a person with a disability, Disabilities Act advice, some grants and assistive aids" },
    { name: "Child Protection and Family Services Agency / National Children's Registry", type: "Child protection", what: "Report suspected abuse or neglect: 211 (free, 24 hours)" },
    { name: "Child Guidance Clinics (Ministry of Health and Wellness)", type: "Mental health", what: "Assessment and treatment for children's emotional, behavioural and developmental concerns" },
    { name: "Programme of Advancement Through Health and Education (PATH)", type: "Social protection", what: "Cash transfer programme that includes persons with disabilities; supports attendance" },
    { name: "Jamaica Association for the Deaf", type: "Sensory", what: "Deaf education support, audiology, JSL interpretation and training" },
    { name: "Jamaica Society for the Blind", type: "Sensory", what: "Services for blind and visually impaired persons" },
    { name: "Jamaica Autism Support Association", type: "Advocacy", what: "Information, advocacy and parent support for autistic children and families" },
    { name: "Community Based Rehabilitation Jamaica", type: "Community", what: "Home and community-based support for children with disabilities, especially rural families" },
    { name: "Abilities Foundation", type: "Vocational", what: "Vocational training for persons with disabilities" },
    { name: "Office of the Children's Advocate", type: "Rights", what: "Protects and enforces the rights of children; investigates complaints" },
    { name: "National Parenting Support Commission", type: "Family", what: "Parenting education and support" },
    { name: "Office of the Information Commissioner", type: "Data protection", what: "Guidance and complaints under the Data Protection Act 2020" }
  ];

  /* Phrases in teacher notes that must trigger a safeguarding prompt, never an automatic conclusion. */
  T.SAFEGUARDING = ["beaten", "beats him", "beats her", "bruise", "bruises", "burn marks", "touched", "inappropriate touching", "abuse", "abused", "hungry every day", "no food", "left alone", "home alone", "afraid to go home", "scared to go home", "self-harm", "cutting", "suicide", "suicidal", "wants to die", "kill myself", "runaway", "ran away", "sexual"];
})(globalThis.Tallawah = globalThis.Tallawah || {});
