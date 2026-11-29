/// <reference types="astro/client" />

declare module 'to-ico' {
  export default function toIco(buffers: Buffer[]): Promise<Buffer>;
}

declare namespace App {
  interface Locals {
    user: import('./db/schema').User | null;
    unreadMessagesCount: number;
  }
}
