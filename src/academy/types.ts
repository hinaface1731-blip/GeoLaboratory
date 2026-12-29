export type T = (ru: string, en: string) => string;
export type Prompt = {
  question: string;
  choices: string[]; // 2–4 answers
  correct: number; // zero based
  hint: string;
};
export type Lesson = {
  id: string; // unique slug
  title: string; // short for course map
  concept: string; // concept learned
  question: string; // opening question
  intro: string; // simple explanation, plain text
  instruction: string; // what to do with slider after prediction
  predict: Prompt;
  stops: string[]; // slider 0..length-1, default 0
  scene: (i: number) => string; // SVG (viewBox, role=img aria-label), photo or HTML fragment
  observe: (i: number) => string; // plain text, changes when moving slider
  why: string; // revealed after movement
  check: Prompt;
  apply: string; // real application and limitations
  takeaway: string; // summary
  link: [string, string]; // #route and descriptive label
  source: [string, string]; // https URL and short label
};
