interface ObApiResult {
  ok: boolean;
  data: Record<string, unknown>;
  message: string;
}

declare global {
  interface Window {
    showToast?: (message: string) => void;
    obApiResult: (res: Response) => Promise<ObApiResult>;
    obConfirm?: (
      title: string,
      body: string,
      opts?: { danger?: boolean; okLabel?: string },
    ) => Promise<boolean>;
  }
}

export {};
