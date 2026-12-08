import { notFound, redirect } from 'next/navigation';
import SongEditorForm from '../../../components/SongEditorForm';
import { authFetch } from '../../../lib/authFetch.server';
import { ApiError } from '../../../lib/apiError';

export default async function EditSongPage({
  params,
}: {
  params: { id: string };
}) {
  let response;
  try {
    response = await authFetch('/api/my/songs');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect('/login');
    }
    throw error;
  }

  const songs = Array.isArray(response?.data) ? response.data : [];
  const song = songs.find(
    (item: { id?: number | string; attributes?: { id?: number | string } }) =>
      String(item.id ?? item.attributes?.id) === String(params.id)
  );

  if (!song) notFound();

  return <SongEditorForm mode="edit" song={song} />;
}
