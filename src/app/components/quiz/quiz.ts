
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { QuizService } from '../../services/quiz.service';

interface DueQuiz {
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

interface GradeResult {
  id: number;
  questionId: number;
  level: number;
  intervalDays: number;
  lastResponse: string;
  nextReviewAt: string;
}

@Component({
  selector: 'app-quiz-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quiz.html',
  styleUrl: './quiz.css'
})
export class QuizComponent implements OnInit {

  private service = inject(QuizService);


  currentQuiz = signal<DueQuiz | null>(null);

  loading = signal(true);
  grading = signal(false);
  showAnswer = signal(false);

  error = signal<string | null>(null);
  completed = signal(false);

  ngOnInit(): void {
    this.loadDueQuiz();
  }

  loadDueQuiz(): void {
    this.loading.set(true);
    this.error.set(null);
    this.showAnswer.set(false);
    this.completed.set(false);

  
    this.service.getDue("centos2").subscribe({
      next: quizzes => {
        this.currentQuiz.set(quizzes.length > 0 ? quizzes[0] : null);
        this.completed.set(quizzes.length === 0);
        this.loading.set(false);
      },
      error: err => {
        console.error(err);
        this.error.set('Unable to load your questions. Please try again.');
        this.loading.set(false);
      }
    });
  }

  showCorrectAnswer(): void {
    this.showAnswer.set(true);
  }

  gradeQuiz(isCorrect: boolean): void {
    const quiz = this.currentQuiz();

    if (!quiz || this.grading()) {
      return;
    }

    this.grading.set(true);
    this.error.set(null);

    this.service.grade(quiz.id, isCorrect).subscribe({
      next: result => {
        this.grading.set(false);

        // Load the next due question
        this.loadDueQuiz();
      },
      error: err => {
        console.error(err);
        this.error.set('Unable to save your answer. Please try again.');
        this.grading.set(false);
      }
    });
  }
}
