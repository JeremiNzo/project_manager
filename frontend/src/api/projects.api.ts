import apiClient from './client';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectDTO {
  name: string;
  description?: string;
}

export interface UpdateProjectDTO {
  name?: string;
  description?: string;
}

export interface Collaborator {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const projectsApi = {
  getAll: async (page = 1, limit = 10): Promise<PaginatedResponse<Project>> => {
    const response = await apiClient.get<PaginatedResponse<Project>>('/projects', {
      params: { page, limit },
    });
    return response.data;
  },

  getById: async (id: string): Promise<Project> => {
    const response = await apiClient.get<Project>(`/projects/${id}`);
    return response.data;
  },

  create: async (data: CreateProjectDTO): Promise<Project> => {
    const response = await apiClient.post<Project>('/projects', data);
    return response.data;
  },

  update: async (id: string, data: UpdateProjectDTO): Promise<Project> => {
    const response = await apiClient.put<Project>(`/projects/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/projects/${id}`);
  },

  search: async (query: string, page = 1, limit = 10): Promise<PaginatedResponse<Project>> => {
    const response = await apiClient.get<PaginatedResponse<Project>>('/projects/search', {
      params: { q: query, page, limit },
    });
    return response.data;
  },

  getCollaborators: async (id: string, withDetails = false): Promise<{ collaborators: string[] | Collaborator[] }> => {
    const response = await apiClient.get<{ collaborators: string[] | Collaborator[] }>(`/projects/${id}/collaborators`, {
      params: withDetails ? { details: 'true' } : {},
    });
    return response.data;
  },

  addCollaborator: async (id: string, email: string): Promise<void> => {
    await apiClient.post(`/projects/${id}/collaborators`, { email });
  },

  addCollaboratorById: async (id: string, userId: string): Promise<void> => {
    await apiClient.post(`/projects/${id}/collaborators`, { userId });
  },

  removeCollaborator: async (id: string, userId: string): Promise<void> => {
    await apiClient.delete(`/projects/${id}/collaborators`, { data: { userId } });
  },

  getAvailableCollaborators: async (id: string): Promise<{ users: Collaborator[] }> => {
    const response = await apiClient.get<{ users: Collaborator[] }>(`/projects/${id}/collaborators/available`);
    return response.data;
  },
};

