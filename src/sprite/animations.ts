import { Face, Expression } from './head';
import { FrontPose, frontPose, Arm } from './front';
import type { SidePose } from './side';

export type AnimName = 'parado' | 'costas' | 'perfil' | 'caminhada' | 'corrida' | 'pulo' | 'comemoracao' | 'subidaNivel' | 'forca'
  | 'agachamento' | 'supino' | 'terra' | 'flexao' | 'abdominal' | 'rosca' | 'desenvolvimento';

export const ANIM_LABELS: Record<AnimName, string> = {
  parado: 'Parado', costas: 'De costas', perfil: 'De lado', caminhada: 'Caminhada', corrida: 'Corrida', pulo: 'Pulo',
  comemoracao: 'Comemoração', subidaNivel: 'Subida de nível', forca: 'Pose de força', agachamento: 'Agachamento',
  supino: 'Supino', terra: 'Levantamento terra', flexao: 'Flexão', abdominal: 'Abdominal', rosca: 'Rosca direta', desenvolvimento: 'Desenvolvimento',
};

export const ANIM_INFO: Record<AnimName, { frames: number; fps: number }> = {
  parado: { frames: 16, fps: 4 }, costas: { frames: 16, fps: 4 }, perfil: { frames: 8, fps: 3 }, caminhada: { frames: 8, fps: 8 }, corrida: { frames: 8, fps: 12 },
  pulo: { frames: 8, fps: 10 }, comemoracao: { frames: 8, fps: 8 }, subidaNivel: { frames: 16, fps: 8 }, forca: { frames: 8, fps: 5 },
  agachamento: { frames: 10, fps: 8 }, supino: { frames: 10, fps: 8 }, terra: { frames: 10, fps: 8 }, flexao: { frames: 10, fps: 8 },
  abdominal: { frames: 10, fps: 8 }, rosca: { frames: 10, fps: 8 }, desenvolvimento: { frames: 10, fps: 8 },
};

export type AnyPose = { view: 'front'; pose: FrontPose } | { view: 'side'; pose: SidePose };

const face = (expr: Expression = 'normal', blink = false, look = 0): Face => ({ expr, blink, look });
const front = (p: Partial<FrontPose>): AnyPose => ({ view: 'front', pose: frontPose(p) });
const side = (pose: SidePose): AnyPose => ({ view: 'side', pose });
const both = (elbow: [number, number], hand: [number, number]): { armL: Arm; armR: Arm } => ({ armL: { elbow, hand }, armR: { elbow, hand } });
const L = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function poseFor(anim: AnimName, frame: number): AnyPose {
  const { frames } = ANIM_INFO[anim];
  const i = ((frame % frames) + frames) % frames;
  const ph = i / frames, w = Math.sin(ph * Math.PI * 2);
  const k = (1 - Math.cos(ph * Math.PI * 2)) / 2; // 0 → 1 → 0 suave

  switch (anim) {
    case 'parado': case 'costas': {
      const breath = k > 0.75 ? 1 : k > 0.3 ? 0.5 : 0;
      return front({ breath, back: anim === 'costas', face: face('normal', i === 13) });
    }
    case 'forca': {
      const t = k > 0.5 ? 1 : 0;
      return front({ breath: t, ...both([9, -1], [6 - t * 2, -9 - t]), face: face('confiante'), spread: 1 });
    }
    case 'comemoracao': {
      const up = [0, 0, 3, 6, 7, 6, 3, 0][i];
      const arms = i === 0 || i === 7 ? both([3, 8], [1, 0]) : both([6, -4], [8, -14 + (i % 2)]);
      return front({ lift: up, crouch: i === 0 || i === 7 ? 2 : 0, spread: up > 2 ? 1 : 0, ...arms, face: face('feliz') });
    }
    case 'subidaNivel': {
      if (i < 4) return front({ crouch: i, ...both([4, 8], [1, 1]), face: face('determinado'), sparkle: i });
      if (i < 8) return front({ lift: [3, 7, 7, 3][i - 4], ...both([7, -5], [7, -15]), face: face('feliz'), sparkle: i });
      return front({ breath: i % 4 < 2 ? 1 : 0, ...both([9, -1], [5, -10]), spread: 1, face: face('confiante'), sparkle: i });
    }
    case 'pulo': {
      const lift = [0, 0, 4, 8, 9, 7, 3, 0][i], crouch = [1, 4, 0, 0, 0, 0, 0, 3][i];
      return front({ lift, crouch, ...(lift > 3 ? both([6, 2], [8, -6]) : {}), face: face(lift > 3 ? 'feliz' : 'focado') });
    }
    case 'agachamento': {
      const d = k * 9;
      return front({ crouch: d, spread: 2.5, lean: k * 2, ...both(L([3, 9], [3, 7], k), L([4, 17], [-3, 5], Math.min(1, k * 2))), face: face(k > 0.6 ? 'determinado' : 'focado'), breath: 1 - k });
    }
    case 'supino': {
      const chest: [number, number] = [37, 71], hip: [number, number] = [53, 73];
      const leg = { knee: [65, 72] as [number, number], ankle: [70, 85] as [number, number] };
      const arm = { elbow: L([43, 78], [38, 60], k), hand: L([39, 62], [37, 48], k) };
      return side({ face: face(k > 0.5 ? 'determinado' : 'focado'), head: [23, 70], headRot: 1, chest, hip, legs: [leg, leg], arms: [arm, arm], bench: true });
    }
    case 'terra':
      return front({ prop: k < 0.95 ? (k > 0.45 ? 'barraChao' : 'barraMaos') : 'barraChao', crouch: k * 8, lean: k * 6, spread: 2, headDy: k * 2, ...both(L([2, 10], [1, 9], k), L([2, 19], [0, 17], k)), face: face(k > 0.3 ? 'determinado' : 'confiante') });
    case 'rosca':
      return front({ prop: 'halteres', ...both(L([2, 10], [2, 9], k), L([4, 19], [2, 1], k)), face: face(k > 0.6 ? 'determinado' : 'focado'), breath: k > 0.5 ? 1 : 0 });
    case 'desenvolvimento':
      return front({ prop: 'halteres', ...both(L([9, 3], [9, -7], k), L([9, -6], [7, -19], k)), face: face(k > 0.5 ? 'determinado' : 'focado'), breath: k > 0.5 ? 1 : 0 });
    case 'perfil': case 'caminhada': case 'corrida': {
      const run = anim === 'corrida', still = anim === 'perfil';
      const t = ph * Math.PI * 2, amp = still ? 0 : run ? 1 : 0.55;
      const bob = still ? 0 : Math.abs(Math.cos(t)) * (run ? -3 : -1.5);
      const hip: [number, number] = [45, 68 + bob], chest: [number, number] = [45 + (run ? 5 : 1), 52 + bob - (still && k > 0.5 ? 1 : 0)];
      const leg = (o: number) => {
        const s = Math.sin(t + o), c = Math.cos(t + o);
        const lift = Math.max(0, c) * amp;
        const knee: [number, number] = [hip[0] + s * 8 * amp + (run ? 2 : 0), 78 + bob - lift * (run ? 5 : 2)];
        const ankle: [number, number] = [knee[0] + s * 4 * amp - lift * (run ? 9 : 3), 86 - lift * (run ? 10 : 4)];
        return { knee, ankle };
      };
      const arm = (o: number) => {
        const s = Math.sin(t + o) * amp;
        const elbow: [number, number] = [chest[0] - s * 8, chest[1] + 9 - (run ? 2 : 0)];
        const hand: [number, number] = run ? [elbow[0] + 7 - s * 2, elbow[1] - 3 - s * 3] : [elbow[0] + 1 - s * 4, elbow[1] + 8];
        return { elbow, hand };
      };
      return side({ face: face(run ? 'focado' : 'normal'), head: [chest[0] + (run ? 4 : 1), chest[1] - 14], headRot: 0, chest, hip, legs: [leg(0), leg(Math.PI)], arms: [arm(Math.PI), arm(0)] });
    }
    case 'flexao': {
      const dy = k * 9;
      const ankle: [number, number] = [15, 84];
      const chest: [number, number] = [56, 68 + dy], hip: [number, number] = [38, 75 + dy * 0.65];
      const hand: [number, number] = [58, 89];
      const elbow: [number, number] = [hand[0] - 2 - k * 9, (chest[1] + hand[1]) / 2 - k * 2];
      const leg = { knee: [(hip[0] + ankle[0]) / 2, (hip[1] + ankle[1]) / 2] as [number, number], ankle };
      return side({ face: face(k > 0.5 ? 'determinado' : 'focado'), head: [chest[0] + 14, chest[1] - 6], headRot: 0, chest, hip, legs: [leg, leg], arms: [{ elbow, hand }, { elbow: [elbow[0] + 2, elbow[1]], hand: [hand[0] + 3, hand[1]] }], mat: true, flat: true });
    }
    case 'abdominal': {
      const ang = 0.04 + k * 1.05;
      const hip: [number, number] = [52, 80];
      const chest: [number, number] = [hip[0] - Math.cos(ang) * 18, hip[1] - Math.sin(ang) * 18];
      const head: [number, number] = [chest[0] - Math.cos(ang + 0.15) * 13, chest[1] - Math.sin(ang + 0.15) * 13];
      const leg = { knee: [63, 71] as [number, number], ankle: [72, 85] as [number, number] };
      const hand: [number, number] = [head[0] + 2, head[1] + 3];
      const elbow: [number, number] = [chest[0] + 7, chest[1] - 7];
      return side({ face: face(k > 0.5 ? 'determinado' : 'focado'), head, headRot: k > 0.6 ? 0 : 1, chest, hip, legs: [leg, leg], arms: [{ elbow, hand }, { elbow, hand }], mat: true });
    }
  }
}
