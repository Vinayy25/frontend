export type Likert = 1 | 2 | 3 | 4 | 5;

export type Question =
  | {
      id: string;
      text: string;
      kind?: "likert";
    }
  | {
      id: string;
      text: string;
      kind: "mcq";
      options: [string, string, string, string];
    };

// 25-item subset inspired by OCEAN traits
export const QUESTIONS: Question[] = [
  { id: "q1", text: "I have a rich vocabulary." },
  { id: "q2", text: "I have a vivid imagination." },
  { id: "q3", text: "I have excellent ideas." },
  { id: "q4", text: "I am quick to understand things." },
  { id: "q5", text: "I am curious about many different things." },
  { id: "q6", text: "I enjoy thinking about abstract, theoretical concepts." },
  {
    id: "q7",
    text: "I prefer variety and new experiences over a predictable routine.",
  },
  { id: "q8", text: "I am drawn to art, music, or literature." },
  { id: "q9", text: "I am always prepared." },
  { id: "q10", text: "I pay close attention to details." },
  { id: "q11", text: "I like order and enjoy having a set schedule." },
  { id: "q12", text: "I am exacting in my work." },
  { id: "q13", text: "I finish important tasks right away." },
  { id: "q14", text: "I am good at creating and sticking to a plan." },
  { id: "q15", text: "People would describe me as reliable and disciplined." },
  {
    id: "q16",
    text: "I can easily resist temptations when I am focused on a goal.",
  },
  { id: "q17", text: "I am the life of the party." },
  { id: "q18", text: "I don't mind being the center of attention." },
  { id: "q19", text: "I feel comfortable around people." },
  { id: "q20", text: "I start conversations with new people." },
  { id: "q21", text: "I am talkative and outgoing." },
  {
    id: "q22",
    text: "I feel energized after spending time in large social gatherings.",
  },
  {
    id: "q23",
    text: "I prefer working in collaborative teams rather than by myself.",
  },
  {
    id: "q24",
    text: "I have a wide social circle of friends and acquaintances.",
  },
  // Example MCQ to demonstrate UI; you can replace text/options later
  {
    id: "q25",
    kind: "mcq",
    text: "When starting a new project, which sounds most like you?",
    options: [
      "I explore creative angles before committing",
      "I plan tasks and timelines in detail",
      "I gather people and align everyone",
      "I jump in quickly and iterate on the go",
    ],
  },
];
