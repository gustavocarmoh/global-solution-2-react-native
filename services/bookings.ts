import { DaySchedule, ScheduleEvent } from '../constants/schedule';

import { apiClient, getApiErrorMessage } from './api-client';

export type BookingPayload = {
  room: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  description?: string;
};

export type Booking = {
  id: string;
  room: string;
  meetingDate: string;
  startTimestamp: string;
  endTimestamp: string;
  status?: string;
  description?: string;
};

let cachedSchedule: DaySchedule[] | null = null;

const formatTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 5);
  }
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const WEEK_DAY_LABELS = [
  'Domingo',
  'Segunda',
  'Terca',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sabado',
];

const toDayLocale = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { label: date, initial: date.charAt(0).toUpperCase() };
  }
  const dayIndex = parsed.getDay();
  const label = WEEK_DAY_LABELS[dayIndex] ?? 'Dia';
  return {
    label,
    initial: label.charAt(0).toUpperCase(),
  };
};

const bookingToEvent = (booking: Booking): ScheduleEvent => ({
  id: booking.id,
  title: `Sala ${booking.room}`,
  time: `${formatTime(booking.startTimestamp)} - ${formatTime(booking.endTimestamp)}`,
  description: booking.description,
  participants: booking.status ? `Status: ${booking.status}` : undefined,
});

const getDayDescription = (booking: Booking) =>
  `${booking.room} ${formatTime(booking.startTimestamp)} - ${formatTime(
    booking.endTimestamp,
  )}`;

const mapBookingsToSchedule = (bookings: Booking[]): DaySchedule[] => {
  const grouped = bookings.reduce<Record<string, Booking[]>>((acc, booking) => {
    const key = booking.meetingDate ?? booking.startTimestamp.slice(0, 10);
    if (!key) return acc;
    acc[key] = acc[key] ?? [];
    acc[key].push(booking);
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([date, list]) => {
      const sorted = [...list].sort(
        (a, b) =>
          new Date(a.startTimestamp).getTime() - new Date(b.startTimestamp).getTime(),
      );
      const dayInfo = toDayLocale(date);
      return {
        id: date,
        day: `${dayInfo.label} (${date})`,
        initial: dayInfo.initial,
        description: getDayDescription(sorted[0]),
        events: sorted.map(bookingToEvent),
      };
    })
    .sort((a, b) => (a.id > b.id ? 1 : -1));
};

const fetchBookings = async (): Promise<Booking[]> => {
  try {
    const { data } = await apiClient.get<Booking[]>('/bookings');
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel carregar os agendamentos.'));
  }
};

export const getSchedule = async (force = false) => {
  if (!force && cachedSchedule) {
    return cachedSchedule;
  }
  const bookings = await fetchBookings();
  const schedule = mapBookingsToSchedule(bookings);
  cachedSchedule = schedule;
  return schedule;
};

export const createBooking = async (payload: BookingPayload) => {
  try {
    const { data } = await apiClient.post<Booking>('/bookings', payload);
    cachedSchedule = null;
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel criar o agendamento.'));
  }
};

export const updateBooking = async (
  bookingId: string,
  payload: Partial<BookingPayload>,
) => {
  try {
    const { data } = await apiClient.patch<Booking>(`/bookings/${bookingId}`, payload);
    cachedSchedule = null;
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel atualizar o agendamento.'));
  }
};

export const cancelBooking = async (bookingId: string) => {
  try {
    const { data } = await apiClient.patch<{ message: string }>(
      `/bookings/${bookingId}/cancel`,
    );
    cachedSchedule = null;
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel cancelar o agendamento.'));
  }
};

export const invalidateSchedule = () => {
  cachedSchedule = null;
};
