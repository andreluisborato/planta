export enum Season {
  Primavera = 'Primavera',
  Verao = 'Verão',
  Outono = 'Outono',
  Inverno = 'Inverno',
}

export const MONTHS_BY_SEASON: Record<Season, string[]> = {
  [Season.Primavera]: ['Setembro', 'Outubro', 'Novembro'],
  [Season.Verao]: ['Dezembro', 'Janeiro', 'Fevereiro'],
  [Season.Outono]: ['Março', 'Abril', 'Maio'],
  [Season.Inverno]: ['Junho', 'Julho', 'Agosto'],
};

export type PlantType = 'Fruta' | 'Verdura' | 'Legume' | 'Erva';

export const PLANT_TYPES: PlantType[] = ['Fruta', 'Verdura', 'Legume', 'Erva'];

export interface PlantSuggestion {
  nome: string;
  tipo: PlantType;
  descricao: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface User {
  username: string;
  password: string; // Em um aplicativo real, isso seria um hash
}

export interface ScheduledPlant {
  id: string;
  plantName: string;
  plantType: PlantType;
  plantingDate: string;
  harvestDate: string;
}