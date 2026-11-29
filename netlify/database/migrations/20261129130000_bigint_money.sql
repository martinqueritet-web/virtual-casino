-- Mises sans plafond : les montants de crédits passent en BIGINT (au-delà de 2,1 milliards)
ALTER TABLE wallets ALTER COLUMN balance TYPE BIGINT;
ALTER TABLE wallet_tx ALTER COLUMN amount TYPE BIGINT, ALTER COLUMN balance_after TYPE BIGINT;
ALTER TABLE game_history ALTER COLUMN net TYPE BIGINT;
ALTER TABLE game_stats
  ALTER COLUMN poker_biggest_pot TYPE BIGINT,
  ALTER COLUMN poker_net TYPE BIGINT,
  ALTER COLUMN bj_net TYPE BIGINT,
  ALTER COLUMN slots_net TYPE BIGINT,
  ALTER COLUMN slots_biggest_win TYPE BIGINT,
  ALTER COLUMN mines_net TYPE BIGINT,
  ALTER COLUMN roulette_net TYPE BIGINT,
  ALTER COLUMN plinko_net TYPE BIGINT,
  ALTER COLUMN baccarat_net TYPE BIGINT,
  ALTER COLUMN vp_net TYPE BIGINT,
  ALTER COLUMN keno_net TYPE BIGINT,
  ALTER COLUMN wheel_net TYPE BIGINT;
