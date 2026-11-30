export interface ICreateLoanDTO {
  roomId: string;
  instructorId: string;
  guardaId: string;
  numeroPc: number;
}
export type CreateLoanBody = Omit<ICreateLoanDTO, 'guardaId'>;