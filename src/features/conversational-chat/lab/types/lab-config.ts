/** Full RAG pipeline configuration, driven by the backend catalog. */
export interface LabConfig {
    query: string,
    strategy: Array<'simple' | 'sentence' | 'recursive'>,
    chunk_size: Array<256 | 1024 | 2048>,
    chunk_overlap: Array<0 | 100 | 200>,
    top_k: number,
}

/** Props for the StrategyField component. */
export interface StrategyFieldProps {
    /** HTML name attribute shared by all radios in the group. */
    name: string,
    /** Strategy options to render as selectable cards. */
    strategies: LabConfig["strategy"],
    /** Optional human-readable description keyed by strategy name. */
    strategy_description?: Record<string, string>,
}

/** Props for the ChunkingParameters component. */
export interface ChunkingParamProps {
    /** HTML name attribute shared by all radios in the group. */
    name: string,
    /** Numeric values to display as selectable pill buttons. */
    values: LabConfig["chunk_size"] | LabConfig["chunk_overlap"],
}

/** Props for the ConfigPanel component. */
export interface ConfigPanelProps {
    /** Current RAG configuration whose options are rendered for selection. */
    config: LabConfig,
}
