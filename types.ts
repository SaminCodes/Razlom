
export interface Connection {
  id: string;
  name: string;
  role: string;
  color?: string;
}

export interface Character {
  id: string;
  name: string;
  age: number | string;
  imageUrl: string;
  additionalInfo: string;
  tags?: string[];
  connections?: Connection[];
  // Настройки основного фото
  imageScale?: number;
  imageX?: number;
  imageY?: number;
  // Настройки мини-аватара (кружка)
  miniImageScale?: number;
  miniImageX?: number;
  miniImageY?: number;
}

export interface WorldItem {
  id: string;
  name: string;
  type: 'Локация' | 'Фракция' | 'Артефакт' | 'Событие';
  description: string;
  imageUrl?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface RPData {
  characters: Character[];
  worlds: WorldItem[];
  notes: Note[];
  availableTags: string[];
}

export type Tab = 'characters' | 'connections' | 'worlds' | 'notes' | 'admin';
