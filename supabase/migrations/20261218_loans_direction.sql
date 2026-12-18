-- Préstamos "Me deben": dinero que le prestaste a alguien.
-- direction = 'borrowed' (tú debes, lo de siempre) o 'lent' (te deben). Los préstamos existentes quedan como 'borrowed'.
alter table public.loans
  add column if not exists direction text not null default 'borrowed'
  check (direction in ('borrowed', 'lent'));
