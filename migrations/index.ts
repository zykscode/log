import * as migration_20261116_081440_initial from './20261116_081440_initial';
import * as migration_20261117_134754_seo_pwa_writing from './20261117_134754_seo_pwa_writing';
import * as migration_20261122_215150_media_storage_fields from './20261122_215150_media_storage_fields';
import * as migration_20261206_163602_learning_section from './20261206_163602_learning_section';

export const migrations = [
  {
    up: migration_20261116_081440_initial.up,
    down: migration_20261116_081440_initial.down,
    name: '20261116_081440_initial',
  },
  {
    up: migration_20261117_134754_seo_pwa_writing.up,
    down: migration_20261117_134754_seo_pwa_writing.down,
    name: '20261117_134754_seo_pwa_writing',
  },
  {
    up: migration_20261122_215150_media_storage_fields.up,
    down: migration_20261122_215150_media_storage_fields.down,
    name: '20261122_215150_media_storage_fields',
  },
  {
    up: migration_20261206_163602_learning_section.up,
    down: migration_20261206_163602_learning_section.down,
    name: '20261206_163602_learning_section'
  },
];
