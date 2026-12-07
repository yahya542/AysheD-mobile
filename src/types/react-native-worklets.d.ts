declare module 'react-native-worklets' {
  export function scheduleOnRN<T extends (...args: any[]) => any>(fn: T, ...args: Parameters<T>): void;
}
