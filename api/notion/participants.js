import { listDirectoryNicknames } from '../../server/notion.js';
import { assertMethod, safeError } from '../../server/protect.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    assertMethod(req.method, 'GET');
    const participants = await listDirectoryNicknames();
    return res.status(200).json({ participants });
  } catch (error) {
    const { status, message } = safeError(error);
    return res.status(status).json({
      error: message === 'Unable to save the response right now.' ? 'Unable to load the directory right now.' : message,
    });
  }
}
