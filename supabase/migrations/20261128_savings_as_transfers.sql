-- El ahorro es dinero que cambia de lugar, no un gasto ni un ingreso: los movimientos de ahorro se marcan
-- como transferencia (siguen moviendo el saldo de la cuenta pero no suman a ingresos ni gastos) y cada
-- fondo acumula sus intereses aparte; solo al retirarlos se registran como ingreso.
alter table public.transactions
  add column if not exists is_transfer boolean not null default false;

alter table public.saving_goals
  add column if not exists yield_earned numeric not null default 0 check (yield_earned >= 0);

-- Movimientos de ahorro que ya existían (los títulos los generaba la propia app)
update public.transactions set is_transfer = true
 where (type = 'expense' and (title like 'Ahorro: %' or title like 'Ahorro Inicial: %'))
    or (type = 'income' and title like 'Retiro de Ahorro: %');
