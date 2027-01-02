/* Muscle groups painted on the 3D fighter (baked by scripts/fighter/bake.py). */
export type MuscleId = 'chest' | 'front_delts' | 'side_delts' | 'rear_delts' | 'lats' | 'mid_back' | 'traps' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'obliques' | 'glutes' | 'quads' | 'hamstrings' | 'adductors' | 'calves' | 'shins' | 'hip_flexors' | 'neck';
export const FIGHT_MUSCLE: Record<MuscleId, string> = {
  chest: 'Chest', front_delts: 'Front shoulder', side_delts: 'Side shoulder', rear_delts: 'Rear shoulder', lats: 'Lats', mid_back: 'Mid back', traps: 'Traps', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
  abs: 'Abs', obliques: 'Obliques', glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', adductors: 'Inner thigh', calves: 'Calves', shins: 'Shins', hip_flexors: 'Hip flexors', neck: 'Neck',
};
