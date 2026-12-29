import type { AiHelperPose } from '../AiHelper/AiHelper'

export type AiStatusValue =
  | 'waiting'
  | 'thinking'
  | 'writing'
  | 'taking-longer'
  | 'ready'
  | 'stopped'
  | 'error'

/** The pose of Ally for each status. */
export const aiStatusPoses: Record<AiStatusValue, AiHelperPose> = {
  waiting: 'listening',
  thinking: 'thinking',
  writing: 'writing',
  'taking-longer': 'thinking',
  ready: 'ready',
  stopped: 'ready',
  error: 'error',
}
