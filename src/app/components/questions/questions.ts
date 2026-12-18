
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SectionService } from '../../services/section.service';
import { CreateQuestionRequest, Question, UpdateQuestionRequest } from '../../services/resource.model';
import { QuestionService } from '../../services/question.service';
import { ResourceService } from '../../services/resource.service';

@Component({
  selector: 'app-resource-questions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './questions.html',
  styleUrl: './questions.css'
})
export class QuestionsComponent implements OnInit {

  private sectionService = inject(SectionService);
  private questionService = inject(QuestionService);
  private resourceService = inject(ResourceService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Section ID passed by the parent component
  sectionId = signal<number>(0);
  
  // Resource and section names for breadcrumb
  resourceName = signal<string>('');
  sectionName = signal<string>('');

  // Resource ID for navigation
  resourceId = signal<number>(0);

  questions = signal<Question[]>([]);

  loading = signal(false);
  saving = signal(false);

  error = signal<string | null>(null);

  modalOpen = signal(false);
  editingQuestion = signal<Question | null>(null);

  form = this.fb.group({
    text: ['', Validators.required],
    answer: ['', Validators.required],
    location: ['', Validators.required]
  });

  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    const sectionId = Number(
      this.route.snapshot.paramMap.get('sectionId')
    );

    if (!Number.isInteger(sectionId) || sectionId <= 0) {
      this.error.set('Invalid section ID.');
      return;
    }

    this.sectionId.set(sectionId);
    
    // Load resource and section names for breadcrumb
    this.loadBreadcrumbs(sectionId);
    this.loadQuestions();
  }

  loadQuestions(): void {
    this.loading.set(true);
    this.error.set(null);

    this.sectionService.getQuestions(this.sectionId()).subscribe({
      next: questions => {
        this.questions.set(questions);
        this.loading.set(false);
      },
      error: err => {
        console.error(err);
        this.error.set('Unable to load questions.');
        this.loading.set(false);
      }
    });
  }

  loadBreadcrumbs(sectionId: number): void {
    // Get section details to populate breadcrumb
    this.sectionService.getById(sectionId).subscribe({
      next: section => {
        this.sectionName.set(section.name);
        this.resourceId.set(section.resourceId);
        this.resourceName.set(section.resourceName);
      },
      error: err => {
        console.error('Error loading section:', err);
      }
    });
  }

  openCreateModal(): void {
    this.editingQuestion.set(null);

    this.form.reset({
      text: '',
      answer: '',
      location: ''
    });

    this.modalOpen.set(true);
  }

  openEditModal(question: Question): void {
    this.editingQuestion.set(question);

    this.form.reset({
      text: question.text,
      answer: question.answer,
      location: question.location
    });

    this.modalOpen.set(true);
  }

  closeModal(): void {
    if (this.saving()) return;

    this.modalOpen.set(false);
    this.editingQuestion.set(null);
  }

  saveQuestion(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const question = this.editingQuestion();

    const text = this.form.controls.text.value!;
    const answer = this.form.controls.answer.value!;
    const location = this.form.controls.location.value!;

    this.saving.set(true);
    this.error.set(null);

    if (question) {
      var updateReq : UpdateQuestionRequest = {
        text: text,
        answer: answer,
        location: location
      };
      // Update existing question
      this.questionService.update(question.id, updateReq).subscribe({
        next: () => this.saveSuccess(),
        error: err => this.saveError(err)
      });

    } else {
      var createReq : CreateQuestionRequest = {
        sectionId: this.sectionId(),
        text: text,
        answer: answer,
        location: location
      };
      // Create new question
      this.questionService.create(createReq).subscribe({
        next: () => this.saveSuccess(),
        error: err => this.saveError(err)
      });

    }
  }

  private saveSuccess(): void {
    this.saving.set(false);
    this.modalOpen.set(false);
    this.editingQuestion.set(null);
    this.loadQuestions();
  }

  private saveError(err: any): void {
    console.error(err);

    this.error.set(
      err.error?.title ||
      err.error ||
      'Unable to save the question. Please try again.'
    );

    this.saving.set(false);
  }

}
