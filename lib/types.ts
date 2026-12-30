export interface Project {
  id: string;
  githubRepoId: number | null;
  githubRepoName: string | null;
  githubRepoUrl: string | null;
  isPrivateRepo: boolean;
  showGithubLink: boolean;
  title: string;
  summary: string;
  results: string;
  liveUrl: string;
  imageUrl: string | null;
  icon: string;
  stackTags: string[];
  category: string | null;
  featured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicProject {
  id: string;
  title: string;
  summary: string;
  results: string;
  liveUrl: string;
  githubRepoUrl: string | null;
  imageUrl: string | null;
  icon: string;
  stackTags: string[];
  category: string | null;
  featured: boolean;
  displayOrder: number;
}

export interface ProjectPayload {
  githubRepoId?: number | null;
  githubRepoName?: string | null;
  githubRepoUrl?: string | null;
  isPrivateRepo?: boolean;
  showGithubLink?: boolean;
  title: string;
  summary: string;
  results: string;
  liveUrl: string;
  imageUrl?: string | null;
  icon?: string;
  stackTags?: string[];
  category?: string | null;
  featured?: boolean;
  isPublished?: boolean;
  displayOrder?: number;
}

export interface GitHubRepoItem {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  homepage: string | null;
  htmlUrl: string;
  isPrivate: boolean;
  language: string | null;
  topics: string[];
  updatedAt: string;
  stargazersCount: number;
  alreadyImported: boolean;
  importedProjectId: string | null;
}
