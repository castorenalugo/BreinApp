export interface Resource {
  id: number;
  name: string;
  createdAt: string;
  sectionsCount: number;
}

export interface ResourceSection {
  id: number;
  name: string;
  order: number;
}

export interface CreateSectionRequest {
  name: string;
  order: number;
}

export interface CreateResourceRequest {
  name: string;
  sections: CreateSectionRequest[];
}

export interface UpdateResourceRequest {
  name: string;
}

export interface CreatedResource {
  id: number;
  name: string;
  createdAt: string;
  sections: ResourceSection[];
}


export interface Section {
  id: number;
  name: string;
  order: number;
  resourceId: number;
  questionsCount: number;
  isEnrolled: boolean;
}

export interface SectionByIdResponse {
  id: number;
  name: string;
  order: number;
  resourceId: number;
  resourceName: string;
}


export interface CreateSectionRequest {
  name: string;
  order: number;
}

export interface UpdateSectionRequest {
  name: string;
  order: number;
}

export interface EnrollSectionRequest {
  user: string;
  sectionId: number;
}

export interface EnrollmentResult {
  id: number;
  user: string;
  section: {
    id: number;
    name: string;
    order: number;
    resourceId: number;
  };
  questionsEnrolled: number;
}


export interface Question {
  id: number;
  text: string;
  answer: string;
  location: string;
}


export interface CreateQuestionRequest {
  sectionId: number;
  text: string;
  answer: string;
  location: string;
}

export interface UpdateQuestionRequest {
  text: string;
  answer: string;
  location: string;
}