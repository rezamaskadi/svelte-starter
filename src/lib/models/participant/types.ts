export interface Participant {
  participantId: string;
  connectorId: string;
  dspAddress: string;
  participantName: string;
  participantCode: string;
  components: Record<string, string>[];
  componentStatus: Record<string, string>[];
}
