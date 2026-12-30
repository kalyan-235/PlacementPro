export function recruiterDriveFilter(user) {
  return { company: user.company, createdBy: user._id };
}

export function ownsRecruiterDrive(user, drive) {
  const companyId = drive?.company?._id || drive?.company;
  const ownerId = drive?.createdBy?._id || drive?.createdBy;
  return String(companyId) === String(user.company)
    && String(ownerId) === String(user._id);
}
