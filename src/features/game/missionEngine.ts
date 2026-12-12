import { MissionDefinition } from '../../types'

export function isMissionUnlocked(
  mission: MissionDefinition,
  completedMissions: string[],
): boolean {
  if (!mission.unlockAfterMissionId) return true
  return completedMissions.includes(mission.unlockAfterMissionId)
}
