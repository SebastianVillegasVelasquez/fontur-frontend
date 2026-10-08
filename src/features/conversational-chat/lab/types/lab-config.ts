export interface LabConfig {
    query: string,
    strategy: 'simple' | 'sentence' | 'recursive',
    chunk_size: number,
    chunk_overlap: number,
    top_k: number
}