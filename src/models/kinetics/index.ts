/**
 * Kinetics Model Registry
 */

import { ModelDefinition } from '@/models/types';
import { pfo } from './pfo';
import { pso } from './pso';
import { elovich } from './elovich';
import { weberMorris } from './weberMorris';

export const kineticsModels: ModelDefinition[] = [pfo, pso, elovich, weberMorris];

export const kineticsModelMap: Record<string, ModelDefinition> = Object.fromEntries(
  kineticsModels.map((m) => [m.id, m])
);

export { pfo, pso, elovich, weberMorris };
