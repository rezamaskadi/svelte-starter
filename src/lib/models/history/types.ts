export interface TransferHistory {
  participantContextId: string;
  transferId: string;
  requestId: string;
  transferProcessId: string;
  url: string;
  method: string;
  statusCode: number;
  responseTimeMs: number;
  errorMessage: string;
  createdAt: string;
  bytesDownloaded: number;
}
