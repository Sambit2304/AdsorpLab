/**
 * Isotherm Model Registry
 * New model = new file + one line here.
 */

import { ModelDefinition } from '@/models/types';
import { langmuir } from './langmuir';
import { freundlich } from './freundlich';
import { temkin } from './temkin';
import { dubinin } from './dubinin';

export const isothermModels: ModelDefinition[] = [langmuir, freundlich, temkin, dubinin];

export const isothermModelMap: Record<string, ModelDefinition> = Object.fromEntries(
  isothermModels.map((m) => [m.id, m])
);

export { langmuir, freundlich, temkin, dubinin };
