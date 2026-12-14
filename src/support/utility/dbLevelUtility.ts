export class InMemoryDatabase<T extends { id: string }> {
  private readonly records = new Map<string, T>();

  async findById(id: string): Promise<T | undefined> {
    return this.records.get(id);
  }

  async find(predicate: (record: T) => boolean): Promise<T[]> {
    return [...this.records.values()].filter(predicate);
  }

  async insert(record: T): Promise<T> {
    if (this.records.has(record.id)) throw new Error(`Record already exists: ${record.id}`);
    this.records.set(record.id, structuredClone(record));
    return structuredClone(record);
  }

  async upsert(record: T): Promise<T> {
    this.records.set(record.id, structuredClone(record));
    return structuredClone(record);
  }

  async delete(id: string): Promise<boolean> {
    return this.records.delete(id);
  }

  async clear(): Promise<void> {
    this.records.clear();
  }

  async count(): Promise<number> {
    return this.records.size;
  }
}
