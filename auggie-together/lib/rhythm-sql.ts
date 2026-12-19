// The revision includes soft-deleted rows. Any concurrent insert, edit or deletion
// between reading the journal and the single conditional upsert invalidates it.
export const revisionQuery="SELECT coalesce(sum(version),0) AS revision FROM care_events WHERE kind IN ('wake','sleep','tummy','exercise')";
export const writeRhythm=`INSERT INTO care_events
  (id,kind,subtype,started_at,ended_at,actor,creator_id,updated_by,created_at,updated_at,version,deleted)
  SELECT value->>'id', value->>'kind', value->>'subtype', value->>'startedAt', value->>'endedAt',
    value->>'actor', value->>'creatorId', value->>'updatedBy', value->>'createdAt', value->>'updatedAt',
    value->>'version', value->>'deleted'
  FROM json_each(?) WHERE (${revisionQuery})=?
  ORDER BY value->>'endedAt' IS NULL
  ON CONFLICT(id) DO UPDATE SET subtype=excluded.subtype,started_at=excluded.started_at,
    ended_at=excluded.ended_at,updated_by=excluded.updated_by,updated_at=excluded.updated_at,
    version=excluded.version,deleted=excluded.deleted`;
