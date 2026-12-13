export interface Quiz {
  id: number;
  user: string;
  sectionId: number;
  sectionName: string;
  resourceId: number;
  resourceName: string;
  questionId: number;
  text: string;
  answer: string;
  level: number;
  nextReviewAt: string;
}

export interface QuizGradeResponse {
  id: number;
  questionId: number;
  level: number;
  intervalDays: number;
  lastResponse: string;
  nextReviewAt: string;
}