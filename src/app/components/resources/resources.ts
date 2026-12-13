import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormGroup
} from '@angular/forms';

import { ResourceService } from '../../services/resource.service';
import {
  Resource,
  CreateResourceRequest
} from '../../services/resource.model';

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './resources.html',
  styleUrl: './resources.css'
})
export class ResourcesComponent implements OnInit {
  private resourceService = inject(ResourceService);
  private fb = inject(FormBuilder);

  resources = signal<Resource[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal('');

  modalOpen = signal(false);
  editingResource = signal<Resource | null>(null);

  private router = inject(Router);

  openResource(resource: Resource): void {
    this.router.navigate(['/resources', resource.id]);
  }

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    sections: this.fb.array([
      this.createSection()
    ])
  });

  get sections(): FormArray {
    return this.form.controls.sections;
  }

  ngOnInit(): void {
    this.loadResources();
  }

  loadResources(): void {
    this.loading.set(true);
    this.error.set('');

    this.resourceService.getAll().subscribe({
      next: resources => {
        this.resources.set(resources);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load resources. Please try again.');
        this.loading.set(false);
      }
    });
  }

  createSection() {
    return this.fb.nonNullable.group({
      name: ['', Validators.required],
      order: [1, [Validators.required, Validators.min(1)]]
    });
  }

  addSection(): void {
    this.sections.push(
      this.fb.nonNullable.group({
        name: ['', Validators.required],
        order: [this.sections.length + 1, [
          Validators.required,
          Validators.min(1)
        ]]
      })
    );
  }

  getSectionGroup(index: number): FormGroup {
    return this.sections.at(index) as FormGroup;
  }

  removeSection(index: number): void {
    this.sections.removeAt(index);

    this.sections.controls.forEach((_, i) => {
      this.getSectionGroup(i).get('order')?.setValue(i + 1);
    });
  }

  openCreateModal(): void {
    this.editingResource.set(null);
    this.form.reset({
      name: '',
      sections: []
    });

    this.sections.clear();
    this.sections.push(this.createSection());

    this.modalOpen.set(true);
  }

  openEditModal(resource: Resource): void {
    this.editingResource.set(resource);

    this.form.controls.name.setValue(resource.name);
    this.sections.clear();

    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.editingResource.set(null);
  }

  saveResource(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    const name = this.form.controls.name.value.trim();
    const editing = this.editingResource();

    if (editing) {
      this.resourceService.update(editing.id, { name }).subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadResources();
        },
        error: () => {
          this.error.set('Unable to update resource.');
          this.saving.set(false);
        }
      });

      return;
    }

    const request: CreateResourceRequest = {
      name,
      sections: this.sections.controls.map((_, index) => ({
        name: this.getSectionGroup(index).get('name')?.value.trim(),
        order: this.getSectionGroup(index).get('order')?.value
      }))
    };

    this.resourceService.create(request).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadResources();
      },
      error: () => {
        this.error.set('Unable to create resource.');
        this.saving.set(false);
      }
    });
  }



  trackById(_: number, resource: Resource): number {
    return resource.id;
  }
}