/// <reference types="astro/client" />
import type { User } from './db/schema';

declare namespace App {
  interface Locals {
    user: User | null;
    unreadMessagesCount: number;
  }
}