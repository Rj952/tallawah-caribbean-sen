/* Tallawah — Goal bank
   Each domain lists observable skills with a default measure and criterion.
   The IEP builder composes SMART goals from these parts (no AI).
   Content written with AI assistance. */
(function (T) {
  "use strict";
  T.GOAL_DOMAINS = {
    decoding: { name: "Reading: word reading and phonics", skills: [
      { s: "say the most common sound for each of the 26 letters", m: "letter-sound probe", c: "24 out of 26 letters correct" },
      { s: "blend and read consonant–vowel–consonant (CVC) words such as 'cat' and 'pen'", m: "word reading probe", c: "9 out of 10 words correct" },
      { s: "read words with consonant blends and digraphs (sh, ch, th, -ng)", m: "word reading probe", c: "90% accuracy" },
      { s: "read the next 50 high-frequency words on the school list", m: "flashcard check", c: "45 out of 50 words" },
      { s: "read multisyllable words by breaking them into syllables", m: "word list probe", c: "8 out of 10 words" }
    ]},
    fluency: { name: "Reading: fluency", skills: [
      { s: "read an unseen passage at the target grade level aloud", m: "oral reading fluency check (words correct per minute)", c: "an increase of at least 20 words correct per minute from baseline" },
      { s: "read a familiar passage with expression, pausing at full stops", m: "fluency rubric", c: "a score of 3 out of 4" }
    ]},
    comprehension: { name: "Reading: comprehension", skills: [
      { s: "answer literal who/what/where questions about a short text", m: "comprehension questions", c: "4 out of 5 correct" },
      { s: "retell a story in order using beginning, middle and end", m: "retell checklist", c: "all 3 parts with 2 details each" },
      { s: "make an inference about a character's feelings and give evidence from the text", m: "teacher questioning record", c: "3 out of 4 opportunities" },
      { s: "identify the main idea of a non-fiction paragraph", m: "worksheet or oral check", c: "4 out of 5 paragraphs" }
    ]},
    spelling: { name: "Spelling", skills: [
      { s: "spell words that follow taught phonics patterns", m: "dictation of patterned words", c: "8 out of 10 words" },
      { s: "spell the high-frequency words on the current list in independent writing", m: "writing sample review", c: "90% accuracy" }
    ]},
    writing: { name: "Written expression", skills: [
      { s: "write a complete sentence with a capital letter, full stop and subject–verb agreement", m: "writing sample", c: "4 out of 5 sentences" },
      { s: "write a paragraph of at least 5 sentences with a topic sentence and supporting details", m: "writing rubric", c: "a score of 3 out of 4" },
      { s: "use a graphic organiser to plan a piece of writing before drafting", m: "planning checklist", c: "4 out of 5 tasks" },
      { s: "write in Standard English when the task requires it, identifying Creole forms to change", m: "editing checklist", c: "80% of identified forms changed" }
    ]},
    handwriting: { name: "Handwriting and fine motor", skills: [
      { s: "form lower-case letters correctly, starting at the right point", m: "handwriting sample", c: "22 out of 26 letters" },
      { s: "copy a short sentence legibly within the lines", m: "copying task", c: "legible to an unfamiliar reader on 4 out of 5 attempts" },
      { s: "type text using a keyboard", m: "timed typing check", c: "15 words per minute with 90% accuracy" }
    ]},
    numbersense: { name: "Mathematics: number sense", skills: [
      { s: "count objects to 20 with one-to-one correspondence", m: "counting task", c: "4 out of 5 trials" },
      { s: "compare two numbers up to 100 and say which is larger", m: "number probe", c: "9 out of 10 items" },
      { s: "show a two-digit number with base-ten blocks and explain tens and ones", m: "concrete task", c: "4 out of 5 numbers" },
      { s: "place numbers on a 0–100 number line", m: "number line task", c: "within 10 of the correct position on 8 out of 10 items" }
    ]},
    calculation: { name: "Mathematics: calculation", skills: [
      { s: "recall addition facts to 10", m: "1-minute fact probe", c: "20 correct facts per minute" },
      { s: "add and subtract two-digit numbers with regrouping", m: "worksheet", c: "8 out of 10 correct" },
      { s: "recall multiplication facts for 2, 5 and 10", m: "fact probe", c: "90% accuracy" },
      { s: "calculate change in local currency in a role-play shop", m: "practical task", c: "4 out of 5 transactions correct" }
    ]},
    problemsolving: { name: "Mathematics: problem solving and reasoning", skills: [
      { s: "solve one-step word problems by choosing the correct operation", m: "problem set", c: "4 out of 5 problems" },
      { s: "explain the steps used to solve a problem, aloud or in writing", m: "reasoning rubric", c: "a score of 3 out of 4" }
    ]},
    expressive: { name: "Speaking and expressive communication", skills: [
      { s: "use sentences of 5 or more words to describe a picture or event", m: "language sample", c: "4 out of 5 opportunities" },
      { s: "request help or a break using words, signs, pictures or a device", m: "observation record", c: "4 out of 5 opportunities across 3 settings" },
      { s: "tell a personal story with a clear sequence of events", m: "narrative checklist", c: "3 out of 4 elements" }
    ]},
    receptive: { name: "Listening and understanding", skills: [
      { s: "follow two-step classroom instructions", m: "observation record", c: "4 out of 5 opportunities" },
      { s: "point to or name pictures of key topic vocabulary", m: "vocabulary probe", c: "8 out of 10 words" },
      { s: "answer questions about a short spoken passage", m: "listening check", c: "4 out of 5 questions" }
    ]},
    socialcomm: { name: "Social communication and interaction", skills: [
      { s: "take turns in a structured game with a peer", m: "observation record", c: "4 out of 5 turns without adult prompt" },
      { s: "start a conversation with a peer during break time", m: "observation record", c: "at least 3 times a week" },
      { s: "work in a group of three to complete a shared task", m: "group-work checklist", c: "3 out of 4 sessions" }
    ]},
    executive: { name: "Attention, organisation and executive function", skills: [
      { s: "stay on task for 10 minutes during independent work", m: "time-sampling observation", c: "80% of intervals" },
      { s: "use a checklist to complete multi-step tasks", m: "checklist record", c: "4 out of 5 tasks" },
      { s: "record homework in a planner and bring required materials", m: "planner check", c: "4 out of 5 school days" }
    ]},
    behaviour: { name: "Behaviour and self-regulation", skills: [
      { s: "use an agreed calming strategy (breathing, break card, calm corner) when upset", m: "behaviour log", c: "4 out of 5 occasions" },
      { s: "follow class routines at transitions", m: "daily report card", c: "80% of transitions over 2 weeks" },
      { s: "reduce incidents of physical aggression", m: "incident log", c: "from the baseline rate to no more than 1 per week" }
    ]},
    socialemotional: { name: "Social and emotional wellbeing", skills: [
      { s: "name their feelings using a feelings chart", m: "check-in record", c: "4 out of 5 daily check-ins" },
      { s: "identify a trusted adult and seek them out when worried", m: "mentor record", c: "on every occasion recorded over a term" },
      { s: "take part in a class activity alongside peers", m: "observation record", c: "4 out of 5 sessions" }
    ]},
    independence: { name: "Independence and daily living", skills: [
      { s: "follow a visual timetable to move between activities", m: "observation record", c: "4 out of 5 transitions without adult prompt" },
      { s: "manage personal care tasks (toileting, washing hands, dressing for PE)", m: "task-analysis checklist", c: "all steps independently on 4 out of 5 days" },
      { s: "pack their school bag using a picture checklist", m: "checklist record", c: "4 out of 5 days" }
    ]},
    mobility: { name: "Mobility and physical access", skills: [
      { s: "move safely between classroom, toilet and canteen", m: "orientation and mobility record", c: "independently on 4 out of 5 trials" },
      { s: "complete daily physiotherapy exercises in school", m: "exercise log", c: "on 4 out of 5 days" }
    ]},
    access: { name: "Sensory access and assistive technology", skills: [
      { s: "use their hearing aid / assistive listening device and report when it is not working", m: "daily check", c: "on every school day" },
      { s: "read grade-level contracted braille", m: "braille reading probe", c: "an increase of 15 words per minute" },
      { s: "use screen-reader or magnification software to access class texts", m: "task observation", c: "independently on 4 out of 5 tasks" },
      { s: "use national sign language vocabulary for the current topic", m: "signed vocabulary check", c: "15 out of 20 signs" }
    ]},
    selfadvocacy: { name: "Self-advocacy", skills: [
      { s: "explain their learning needs and the accommodations that help them", m: "student conference", c: "names at least 2 needs and 2 supports" },
      { s: "ask for an agreed accommodation in class without adult prompting", m: "teacher record", c: "4 out of 5 opportunities" }
    ]},
    attendance: { name: "Attendance and engagement", skills: [
      { s: "attend school regularly", m: "attendance register", c: "at least 90% attendance each term" },
      { s: "arrive on time and settle to the first task", m: "register and observation", c: "4 out of 5 days" }
    ]},
    health: { name: "Health self-management", skills: [
      { s: "tell an adult when feeling unwell, in pain or needing medication", m: "health care log", c: "on every occasion" },
      { s: "follow their health care plan (water, rest, toilet breaks)", m: "health care log", c: "daily" }
    ]},
    transition: { name: "Transition to secondary, work and adult life", skills: [
      { s: "identify 3 career interests and the subjects or training needed for them", m: "transition portfolio", c: "all 3 with pathways listed" },
      { s: "complete a work-experience placement", m: "employer feedback form", c: "satisfactory rating" },
      { s: "use public transport for a familiar route", m: "travel training record", c: "independently on 3 consecutive trials" },
      { s: "manage a simple weekly budget in local currency", m: "budget task", c: "with 90% accuracy" }
    ]}
  };

  /* Verbs that cannot be observed or measured. The plan checker flags them. */
  T.VAGUE_VERBS = ["understand", "know", "appreciate", "learn", "be aware", "improve", "become familiar", "grasp", "realise", "realize", "believe", "enjoy", "try", "work on", "get better"];
})(globalThis.Tallawah = globalThis.Tallawah || {});
