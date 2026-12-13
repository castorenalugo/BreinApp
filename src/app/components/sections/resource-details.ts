import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { SectionService } from '../../services/section.service';
import { ResourceService } from '../../services/resource.service';

import { Resource, Section } from '../../services/resource.model';

import { EnrollmentService } from '../../services/enrollment.service';
import { EnrollSectionRequest } from '../../services/resource.model';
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

  enrollmentError = signal('');

  form = this.fb.nonNullable.group({
    name: ['', Validators.required]
  });

  ngOnInit(): void {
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

  goBack(): void {
    this.router.navigate(['/resources']);
  }


  enroll(section: Section): void {
    const request: EnrollSectionRequest = {
      user: "centos2",
      sectionId: section.id
    };

    this.enrollmentService.enroll(request).subscribe({
      next: result => {
        this.sections.update(sections =>
          sections.map(s =>
            s.id === section.id
              ? { ...s, isEnrolled: true }
              : s
          )
        );
      },

      error: (error: HttpErrorResponse) => {
        this.enrollmentError.set(
          'Unable to enroll. Please try again.'
        );
      }
    });
  }

  openQuestions(sectionId: number): void {
  this.router.navigate(['/sections', sectionId, 'questions']);
}
}