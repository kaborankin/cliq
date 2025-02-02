// types/custom.d.ts
declare module 'p-throttle' {
    interface Options {
      limit: number;
      interval: number;
      concurrency?: number;
    }
    
    function pThrottle<T extends (...args: any[]) => any>(
      options: Options
    ): (fn: T) => (...args: Parameters<T>) => Promise<ReturnType<T>>;
    
    export default pThrottle;
  }