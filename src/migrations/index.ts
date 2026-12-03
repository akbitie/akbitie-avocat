import * as migration_20261203_153251_initial from './20261203_153251_initial';
import * as migration_20261203_182732_seconde_adresse from './20261203_182732_seconde_adresse';

export const migrations = [
  {
    up: migration_20261203_153251_initial.up,
    down: migration_20261203_153251_initial.down,
    name: '20261203_153251_initial',
  },
  {
    up: migration_20261203_182732_seconde_adresse.up,
    down: migration_20261203_182732_seconde_adresse.down,
    name: '20261203_182732_seconde_adresse'
  },
];
