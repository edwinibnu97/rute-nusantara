import { reddit } from '@devvit/web/server';
import { todayDateString } from '../../shared/puzzle';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: `🗺️ Rute Nusantara — ${todayDateString()}: susun rute terpendek hari ini!`,
  });
};
