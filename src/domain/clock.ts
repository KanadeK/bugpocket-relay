export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date()
};

export function fixedClock(isoDate: string): Clock {
  const date = new Date(isoDate);
  return {
    now: () => new Date(date)
  };
}
