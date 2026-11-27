import { MemoryEntry, ProjectContext, MemoryCategory } from './MemoryTypes';

const OFFLINE_MEMORIES_KEY = 'advis.offline.memories.v1';
const OFFLINE_PROJECTS_KEY = 'advis.offline.projects.v1';

function readLocal<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, items: T[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items.slice(0, 200)));
  } catch {
    // Ignore quota failures.
  }
}

class MemoryService {
  private baseUrl = '/api/memory';

  async getMemories(projectId?: string): Promise<MemoryEntry[]> {
    try {
      const url = projectId ? `${this.baseUrl}?projectId=${encodeURIComponent(projectId)}` : this.baseUrl;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch memories');
      const items: MemoryEntry[] = await res.json();
      if (!projectId) writeLocal(OFFLINE_MEMORIES_KEY, items);
      return items;
    } catch {
      const local = readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, []);
      return projectId ? local.filter((m) => m.projectId === projectId) : local;
    }
  }

  async createMemory(data: Partial<MemoryEntry>): Promise<MemoryEntry> {
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create memory');
      const created: MemoryEntry = await res.json();
      const local = readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, []);
      writeLocal(OFFLINE_MEMORIES_KEY, [created, ...local.filter((m) => m.id !== created.id)]);
      return created;
    } catch {
      const created: MemoryEntry = {
        id: `offline_mem_${Date.now()}`,
        category: data.category || 'PERSONAL',
        content: String(data.content || ''),
        source: data.source || 'USER',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        importance: data.importance ?? 5,
        tags: Array.isArray(data.tags) ? data.tags : [],
        projectId: data.projectId ?? null,
        pinned: Boolean(data.pinned),
        metadata: data.metadata || {}
      };
      writeLocal(OFFLINE_MEMORIES_KEY, [created, ...readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, [])]);
      return created;
    }
  }

  async updateMemory(id: string, data: Partial<MemoryEntry>): Promise<MemoryEntry> {
    try {
      const res = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update memory');
      const updated: MemoryEntry = await res.json();
      const local = readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, []);
      writeLocal(OFFLINE_MEMORIES_KEY, local.map((m) => (m.id === id ? updated : m)));
      return updated;
    } catch {
      const local = readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, []);
      const idx = local.findIndex((m) => m.id === id);
      if (idx === -1) throw new Error('Memory not found offline');
      const updated: MemoryEntry = { ...local[idx], ...data, id, updatedAt: Date.now() };
      local[idx] = updated;
      writeLocal(OFFLINE_MEMORIES_KEY, local);
      return updated;
    }
  }

  async deleteMemory(id: string): Promise<void> {
    try {
      const res = await fetch(`${this.baseUrl}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete memory');
    } catch {
      // Fall through to local removal when offline.
    }
    writeLocal(OFFLINE_MEMORIES_KEY, readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, []).filter((m) => m.id !== id));
  }

  async searchMemories(query: string, projectId?: string): Promise<MemoryEntry[]> {
    try {
      let url = `${this.baseUrl}/search?q=${encodeURIComponent(query)}`;
      if (projectId) url += `&projectId=${encodeURIComponent(projectId)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to search memories');
      return res.json();
    } catch {
      const q = query.toLowerCase();
      return readLocal<MemoryEntry>(OFFLINE_MEMORIES_KEY, []).filter((m) => {
        if (projectId && m.projectId !== projectId) return false;
        const textMatch = String(m.content || '').toLowerCase().includes(q);
        const tagMatch = Array.isArray(m.tags) && m.tags.some((t) => String(t || '').toLowerCase().includes(q));
        return textMatch || tagMatch;
      });
    }
  }

  async pinMemory(id: string): Promise<MemoryEntry> {
    return this.updateMemory(id, { pinned: true });
  }

  async unpinMemory(id: string): Promise<MemoryEntry> {
    return this.updateMemory(id, { pinned: false });
  }

  // Projects
  async getProjects(): Promise<ProjectContext[]> {
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to fetch projects');
      const items: ProjectContext[] = await res.json();
      writeLocal(OFFLINE_PROJECTS_KEY, items);
      return items;
    } catch {
      return readLocal<ProjectContext>(OFFLINE_PROJECTS_KEY, []);
    }
  }

  async createProject(data: Partial<ProjectContext>): Promise<ProjectContext> {
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create project');
      const created: ProjectContext = await res.json();
      const local = readLocal<ProjectContext>(OFFLINE_PROJECTS_KEY, []);
      writeLocal(OFFLINE_PROJECTS_KEY, [created, ...local.filter((p) => p.id !== created.id)]);
      return created;
    } catch {
      const created: ProjectContext = {
        id: `offline_proj_${Date.now()}`,
        name: String(data.name || 'Offline Project'),
        description: String(data.description || ''),
        status: data.status || 'ACTIVE',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: Array.isArray(data.tags) ? data.tags : [],
        associatedMemories: []
      };
      writeLocal(OFFLINE_PROJECTS_KEY, [created, ...readLocal<ProjectContext>(OFFLINE_PROJECTS_KEY, [])]);
      return created;
    }
  }

  async updateProject(id: string, data: Partial<ProjectContext>): Promise<ProjectContext> {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update project');
      const updated: ProjectContext = await res.json();
      const local = readLocal<ProjectContext>(OFFLINE_PROJECTS_KEY, []);
      writeLocal(OFFLINE_PROJECTS_KEY, local.map((p) => (p.id === id ? updated : p)));
      return updated;
    } catch {
      const local = readLocal<ProjectContext>(OFFLINE_PROJECTS_KEY, []);
      const idx = local.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error('Project not found offline');
      const updated: ProjectContext = { ...local[idx], ...data, id, updatedAt: Date.now() };
      local[idx] = updated;
      writeLocal(OFFLINE_PROJECTS_KEY, local);
      return updated;
    }
  }

  async deleteProject(id: string): Promise<void> {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete project');
    } catch {
      // Fall through to local removal when offline.
    }
    writeLocal(OFFLINE_PROJECTS_KEY, readLocal<ProjectContext>(OFFLINE_PROJECTS_KEY, []).filter((p) => p.id !== id));
  }
}

export const memoryService = new MemoryService();
