import { Link, useParams } from 'react-router-dom';
import { useGame, isLessonUnlocked, isMissionUnlocked } from '../hooks/useGame';
import { EmptyState } from '../components/ui';
import { getLesson, getMission } from '../data/content';
import { WORLD_MAP } from '../data/worlds';
import { LessonPlayer } from '../features/lesson/LessonPlayer';
import { MissionPlayer } from '../features/mission/MissionPlayer';

export function LessonPage() {
  const { id } = useParams();
  const { state } = useGame();
  const lesson = id ? getLesson(id) : undefined;
  if (!lesson) return <EmptyState icon="BookOpen" title="Lesson not found" body="The link may be wrong." action={<Link to="/worlds" className="text-cyan-300 underline">Go to Worlds</Link>} />;
  if (!isLessonUnlocked(state, lesson))
    return (
      <EmptyState
        icon="Lock"
        title="This lesson is still locked"
        body="Finish the earlier lessons first. Lessons go in order so your foundation is complete."
        action={<Link to={`/world/${lesson.worldId}`} className="text-cyan-300 underline">Back to {WORLD_MAP[lesson.worldId].name}</Link>}
      />
    );
  return <LessonPlayer lesson={lesson} />;
}

export function MissionPage() {
  const { id } = useParams();
  const { state } = useGame();
  const mission = id ? getMission(id) : undefined;
  if (!mission) return <EmptyState icon="Swords" title="Mission not found" body="The link may be wrong." action={<Link to="/worlds" className="text-cyan-300 underline">Go to Worlds</Link>} />;
  if (!isMissionUnlocked(state, mission))
    return (
      <EmptyState
        icon="Lock"
        title="This mission is still locked"
        body={`Finish all the lessons in ${WORLD_MAP[mission.worldId].name} before taking on the mission.`}
        action={<Link to={`/world/${mission.worldId}`} className="text-cyan-300 underline">Back to {WORLD_MAP[mission.worldId].name}</Link>}
      />
    );
  return <MissionPlayer mission={mission} />;
}
