export type ScheduleEvent = {
  id: string;
  title: string;
  time: string;
  description?: string;
  participants?: string;
};

export type DaySchedule = {
  id: string;
  day: string;
  initial: string;
  description: string;
  events: ScheduleEvent[];
};

export const SCHEDULE: DaySchedule[] = [
  {
    id: 'mon',
    day: 'Segunda-Feira',
    initial: 'S',
    description: 'Reunião: Sala Beta-2 das 8:00h às 10:00h',
    events: [
      {
        id: 'mon-1',
        title: 'Sala Beta-2',
        time: '08:00h - 10:00h',
        participants: 'Vitor Spinola, Gustavo do Carmo, Giovane Lira, Stefany Rigonat',
      },
      {
        id: 'mon-2',
        title: 'Lembrete: Pausa Sugerida',
        time: '10:30h - 11:00h',
        description: 'Faça uma pausa para se alongar e hidratar-se após a reunião.',
      },
      {
        id: 'mon-3',
        title: 'Almoço',
        time: '12:00h - 13:00h',
      },
      {
        id: 'mon-4',
        title: 'Lembrete: Se prepare para a meeting',
        time: '14:30h - 14:50h',
        description: 'Revise as anotações e organize a sala antes de começar.',
      },
      {
        id: 'mon-5',
        title: 'Online Meeting',
        time: '15:00h - 16:00h',
        participants: 'Thomas Almeida, Pedro Horemans, Giovane Lira, Lucas Neiva',
      },
    ],
  },
  {
    id: 'tue',
    day: 'Terça-Feira',
    initial: 'T',
    description: 'Online: 1:1 com Vitor Spinola das 15:00 às 15:30',
    events: [
      {
        id: 'tue-1',
        title: '1:1 com Vitor Spinola',
        time: '15:00h - 15:30h',
        description: 'Revisar metas do trimestre e próximos passos do projeto.',
      },
    ],
  },
  {
    id: 'wed',
    day: 'Quarta-Feira',
    initial: 'Q',
    description: 'Sem atividade',
    events: [],
  },
  {
    id: 'thu',
    day: 'Quinta-Feira',
    initial: 'Q',
    description: 'Online: LATAM Monthly Meeting das 8:00h às 9:00h',
    events: [
      {
        id: 'thu-1',
        title: 'LATAM Monthly Meeting',
        time: '08:00h - 09:00h',
        participants: 'Equipe LATAM',
      },
    ],
  },
  {
    id: 'fri',
    day: 'Sexta-Feira',
    initial: 'S',
    description: 'Confraternização Final de Ano das 16:00h às 20:00h',
    events: [
      {
        id: 'fri-1',
        title: 'Confraternização Final de Ano',
        time: '16:00h - 20:00h',
        description: 'Celebração com toda a equipe, coffee break e atividades.',
      },
    ],
  },
];
