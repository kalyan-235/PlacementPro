import { Result } from '../models.js';

const resultOutcomes = new Set(['selected', 'rejected', 'on_hold']);

export async function syncApplicationResult(application) {
  const filter = { application: application._id };
  if (resultOutcomes.has(application.status)) {
    await Result.findOneAndUpdate(
      filter,
      { $set: { application: application._id, outcome: application.status } },
      { upsert: true, new: true, runValidators: true },
    );
    return;
  }
  await Result.deleteOne(filter);
}

export async function ensureApplicationResults(applications) {
  const finalApplications = applications.filter(application => resultOutcomes.has(application.status));
  if (!finalApplications.length) return;

  const applicationIds = finalApplications.map(application => application._id);
  const existingIds = new Set(
    (await Result.find({ application: { $in: applicationIds } }).distinct('application')).map(String),
  );
  const missingApplications = finalApplications.filter(application => !existingIds.has(String(application._id)));
  if (!missingApplications.length) return;

  await Result.bulkWrite(missingApplications.map(application => ({
    updateOne: {
      filter: { application: application._id },
      update: {
        $setOnInsert: {
          application: application._id,
          outcome: application.status,
        },
      },
      upsert: true,
    },
  })), { ordered: false });
}
