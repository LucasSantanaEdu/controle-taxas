export interface WorkSession {
  id?: string;
  entryDate: string;
  exitDate: string;
  hoursWorked: number;
  totalEarned: number;
}

export interface Payment {
  id?: string;
  date: string; // Data em que você recebeu
  amount: number; // Valor que você recebeu
}