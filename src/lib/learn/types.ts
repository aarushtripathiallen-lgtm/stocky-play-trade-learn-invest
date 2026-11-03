export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type QuizLevel = "novice" | "investor" | "pro";

export type LessonSection = { heading: string; body: string };
export type FactRow = { label: string; value: string };

export type Lesson = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  minutes: number;
  intro: string;
  sections: LessonSection[];
  facts?: FactRow[];
  example?: { title: string; body: string };
  takeaways: string[];
};

export type LearningModule = {
  id: number;
  title: string;
  blurb: string;
  difficulty: Difficulty;
  /** The quiz tier that best tests this module's material. */
  quizLevel: QuizLevel;
  lessons: Lesson[];
};
