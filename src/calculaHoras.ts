import type { Payment } from "./types";

export const HOURLY_RATE = 18;

export function calculateHours(entry: string, exit: string): number {
  const start = new Date(entry).getTime();
  const end = new Date(exit).getTime();
  const diffMs = end - start;
  return Math.max(0, diffMs / (1000 * 60 * 60));
}

export function calculateEarnings(hours: number): number {
  return hours * HOURLY_RATE;
}

// NOVA FUNÇÃO: Quebra a data "YYYY-MM-DD" e monta ignorando o fuso horário (UTC)
export function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  // O mês no JS começa em 0 (Janeiro = 0, Fevereiro = 1...), por isso o "- 1"
  return new Date(year, month - 1, day); 
}

export function getReceivedThisMonth(payments: Payment[]): number {
  const now = new Date();
  return payments
    .filter(p => {
      const paymentDate = parseLocalDate(p.date); // <-- Usando a nova função
      return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear();
    })
    .reduce((acc, curr) => acc + curr.amount, 0);
}

export function getReceivedLastMonth(payments: Payment[]): number {
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return payments
    .filter(p => {
      const paymentDate = parseLocalDate(p.date); // <-- Usando a nova função
      return paymentDate.getMonth() === lastMonth.getMonth() && paymentDate.getFullYear() === lastMonth.getFullYear();
    })
    .reduce((acc, curr) => acc + curr.amount, 0);
}