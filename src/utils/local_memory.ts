import type { MemoryItem, MemorySearchItem } from '../types/memory';

const LOCAL_STORAGE_KEY = 'local_memories';

export const LocalMemory = {
    async getAll(): Promise<MemoryItem[]> {
        return new Promise((resolve) => {
            chrome.storage.local.get([LOCAL_STORAGE_KEY], (result) => {
                resolve(result[LOCAL_STORAGE_KEY] || []);
            });
        });
    },

    async add(text: string, categories: string[] = []): Promise<MemoryItem> {
        const memories = await this.getAll();
        const newMemory: MemoryItem = {
            id: Date.now().toString(),
            text: text,
            memory: text, // Keep both for compatibility
            categories: categories,
            created_at: new Date().toISOString(),
        };
        memories.push(newMemory);
        await new Promise<void>((resolve) => {
            chrome.storage.local.set({ [LOCAL_STORAGE_KEY]: memories }, () => resolve());
        });
        return newMemory;
    },

    async search(query: string): Promise<MemorySearchItem[]> {
        const memories = await this.getAll();
        const lowerQuery = query.toLowerCase();

        // Simple keyword search
        const results = memories.filter(m =>
            (m.text && m.text.toLowerCase().includes(lowerQuery)) ||
            (m.memory && m.memory.toLowerCase().includes(lowerQuery))
        );

        return results.map(m => ({
            id: m.id || '',
            memory: m.text || m.memory || '',
            categories: m.categories
        }));
    },

    async remove(id: string): Promise<void> {
        const memories = await this.getAll();
        const filtered = memories.filter(m => m.id !== id);
        await new Promise<void>((resolve) => {
            chrome.storage.local.set({ [LOCAL_STORAGE_KEY]: filtered }, () => resolve());
        });
    }
};
