export type TicketStyle = 'cinema' | 'train' | 'concert' | 'boarding' | 'polaroid';

export interface Memory {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  date: string;
  note: string;
  imageUri: string | null;
  ticketStyle: TicketStyle;
  createdAt: string;
  isFavorite: boolean;
  fromCode?: string;
  toCode?: string;
  gate?: string;
  seat?: string;
}
