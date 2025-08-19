// Formatting utilities
import { format, formatDistance, parseISO } from 'date-fns';

export function formatDateTime(dateString: string): string {
  return format(parseISO(dateString), 'MMM dd, HH:mm');
}

export function formatTime(dateString: string): string {
  return format(parseISO(dateString), 'HH:mm');
}

export function formatDate(dateString: string): string {
  return format(parseISO(dateString), 'MMM dd, yyyy');
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) {
    return `${mins}min`;
  }
  
  if (mins === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${mins}min`;
}

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatRelativeTime(dateString: string): string {
  return formatDistance(parseISO(dateString), new Date(), { addSuffix: true });
}
