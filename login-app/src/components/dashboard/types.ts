export interface Algorithm {
  id: string;
  title: string;
  sub: string;
  icon: string;
  topics: string[];
}

export interface CalendarCell {
  date: Date;
  level: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  duration: number;
}
