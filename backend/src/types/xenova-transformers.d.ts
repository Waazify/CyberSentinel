declare module '@xenova/transformers' {
  export function pipeline(task: string, model: string, options?: any): Promise<(input: string, options?: any) => Promise<{ data: Float32Array }>>;
}
