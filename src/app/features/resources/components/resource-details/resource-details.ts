import {
  Component,
  OnInit,
  inject,
  signal,
  computed
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { forkJoin } from 'rxjs';

import { SectionService } from '../../services/section.service';
import { ResourceService } from '../../services/resource.service';

import { Resource, Section } from '../../models/resource.model';

import { EnrollmentService } from '../../services/enrollment.service';
import { EnrollSectionRequest } from '../../models/resource.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-resource-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './resource-details.html',
  styleUrl: './resource-details.css'
})
export class ResourceDetailsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  private sectionService = inject(SectionService);
  private resourceService = inject(ResourceService);

  resourceId = 0;

  resource = signal<Resource | null>(null);
  sections = signal<Section[]>([]);

  loading = signal(false);
  saving = signal(false);
  error = signal('');

  modalOpen = signal(false);
  editingSection = signal<Section | null>(null);

  private enrollmentService = inject(EnrollmentService);

  username = signal('centos');

  enrollingSections = signal<Set<number>>(new Set());

  enrollmentMessage = signal('');
  enrollmentError = signal('');

  enrolledSections = signal<Set<number>>(new Set());

  totalQuestions = computed(() =>
    this.sections().reduce(
      (total, section) => total + section.questionsCount,
      0
    )
  );

  form = this.fb.nonNullable.group({
    name: ['', Validators.required]
  });

  ngOnInit(): void {
    this.username.set(
      localStorage.getItem('breinapp.username') ?? ''
    );

    this.resourceId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.resourceId) || this.resourceId <= 0) {
      this.error.set('Invalid resource ID.');
      return;
    }

    this.loadResource();
    this.loadSections();
  }

  loadResource(): void {
    this.resourceService.getAll().subscribe({
      next: resources => {
        const found = resources.find(
          r => r.id === this.resourceId
        );

        if (!found) {
          this.error.set('Resource not found.');
          return;
        }

        this.resource.set(found);
      },
      error: () => {
        this.error.set('Unable to load resource.');
      }
    });
  }

  loadSections(): void {
    this.loading.set(true);
    this.error.set('');

    this.sectionService.getAll(this.resourceId).subscribe({
      next: sections => {
        this.sections.set(sections);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load chapters.');
        this.loading.set(false);
      }
    });
  }

  openCreateModal(): void {
    this.editingSection.set(null);

    this.form.reset({
      name: ''
    });

    this.modalOpen.set(true);
  }

  openEditModal(section: Section): void {
    this.editingSection.set(section);

    this.form.reset({
      name: section.name
    });

    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.editingSection.set(null);
  }

  saveSection(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const name = this.form.controls.name.value.trim();

    if (!name) {
      this.form.controls.name.setErrors({ required: true });
      return;
    }

    this.saving.set(true);

    const editing = this.editingSection();

    if (editing) {
      this.sectionService.update(editing.id, {
        name,
        order: editing.order
      }).subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadSections();
        },
        error: () => {
          this.error.set('Unable to update chapter.');
          this.saving.set(false);
        }
      });

      return;
    }

    const request = {
      name,
      order: this.sections().length + 1
    };

    this.sectionService.create(
      this.resourceId,
      request
    ).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadSections();
      },
      error: () => {
        this.error.set('Unable to create chapter.');
        this.saving.set(false);
      }
    });
  }

  moveSection(section: Section, direction: -1 | 1): void {
    const current = this.sections();
    const index = current.findIndex(s => s.id === section.id);
    const targetIndex = index + direction;

    if (index < 0 || targetIndex < 0 || targetIndex >= current.length) {
      return;
    }

    const target = current[targetIndex];

    this.saving.set(true);

    forkJoin([
      this.sectionService.update(section.id, {
        name: section.name,
        order: target.order
      }),
      this.sectionService.update(target.id, {
        name: target.name,
        order: section.order
      })
    ]).subscribe({
      next: () => {
        this.saving.set(false);
        this.loadSections();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Unable to reorder chapters.');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/resources']);
  }

  setUsername(value: string): void {
  this.username.set(value);

  localStorage.setItem(
    'breinapp.username',
    value
  );

  this.enrollmentMessage.set('');
  this.enrollmentError.set('');
}

isEnrolling(sectionId: number): boolean {
  return this.enrollingSections().has(sectionId);
}

isEnrolled(sectionId: number): boolean {
  return this.enrolledSections().has(sectionId);
}

enroll(section: Section): void {
  const user = this.username().trim();

  if (!user) {
    this.enrollmentError.set('Please enter your username first.');
    this.enrollmentMessage.set('');
    return;
  }

  if (this.isEnrolled(section.id) || this.isEnrolling(section.id)) {
    return;
  }

  this.enrollmentError.set('');
  this.enrollmentMessage.set('');

  this.enrollingSections.update(current => {
    const updated = new Set(current);
    updated.add(section.id);
    return updated;
  });

  const request: EnrollSectionRequest = {
    user,
    sectionId: section.id
  };

  this.enrollmentService.enroll(request).subscribe({
    next: result => {
      this.enrollingSections.update(current => {
        const updated = new Set(current);
        updated.delete(section.id);
        return updated;
      });

      this.enrolledSections.update(current => {
        const updated = new Set(current);
        updated.add(section.id);
        return updated;
      });

      this.enrollmentMessage.set(
        `Successfully enrolled in "${result.section.name}". ${result.questionsEnrolled} questions added to your learning queue.`
      );
    },

    error: (error: HttpErrorResponse) => {
      this.enrollingSections.update(current => {
        const updated = new Set(current);
        updated.delete(section.id);
        return updated;
      });

      if (error.status === 409) {
        this.enrolledSections.update(current => {
          const updated = new Set(current);
          updated.add(section.id);
          return updated;
        });

        this.enrollmentMessage.set(
          `You are already enrolled in "${section.name}".`
        );
        return;
      }

      if (error.status === 404) {
        this.enrollmentError.set(
          'This chapter could not be found.'
        );
        return;
      }

      this.enrollmentError.set(
        'Unable to enroll. Please try again.'
      );
    }
  });
}
}