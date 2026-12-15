declare module "bun:sqlite" {
  export class Database {
    constructor(path: string);
    run(sql: string): void;
    transaction(work: () => void): () => void;
    close(): void;
  }
}
