declare module 'react-native-zeroconf' {
  import { EventEmitter } from 'events';

  export interface ZeroconfService {
    name: string;
    host: string;
    port: number;
    txt: Record<string, string>;
  }

  export default class Zeroconf extends EventEmitter {
    scan(type: string, protocol?: string, domain?: string): void;
    stop(): void;
    publishService(
      type: string,
      protocol: string,
      domain: string,
      name: string,
      port: number,
      txt?: Record<string, string>,
    ): void;
    unpublishService(name: string): void;
    on(event: 'resolved', listener: (service: ZeroconfService) => void): this;
    on(event: 'remove', listener: (name: string) => void): this;
    on(event: string, listener: (...args: any[]) => void): this;
  }
}
