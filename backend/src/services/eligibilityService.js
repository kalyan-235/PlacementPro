export function isEligible(student, drive) {
  const branches = drive.branches || [];
  const includesAllBranches = branches.some(
    branch => String(branch).trim().toLowerCase() === 'all branches',
  );
  const studentSkills = new Set(
    (student.skills || []).map(skill => String(skill).trim().toLowerCase()).filter(Boolean),
  );
  const requiredSkills = (drive.skills || [])
    .map(skill => String(skill).trim().toLowerCase())
    .filter(Boolean);

  return (includesAllBranches || !branches.length || branches.includes(student.branch))
    && (student.cgpa || 0) >= (drive.minCGPA || 0)
    && (student.activeBacklogs || 0) <= (drive.maxBacklogs ?? 0)
    && (!drive.graduationYear || drive.graduationYear === student.graduationYear)
    && requiredSkills.every(skill => studentSkills.has(skill));
}
